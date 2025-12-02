import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";

const app = express();

// Basic CORS setup for local development
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

/**
 * In-memory storage for channels.
 * Key: channel name (string)
 * Value: {
 *   ownerId: string,
 *   users: Map<socketId, { id, name }>,
 *   messages: Array<{ id, username, text, time }>
 * }
 *
 * This is enough for a test task; in real projects you would use a database.
 */
const channels = new Map();

/**
 * Helper: return plain serializable channel users and messages.
 */
function serializeChannel(channel) {
  return {
    ownerId: channel.ownerId,
    users: Array.from(channel.users.values()),
    messages: channel.messages
  };
}

/**
 * Helper: remove a user from all channels when their socket disconnects.
 */
function removeUserFromAllChannels(socketId) {
  channels.forEach((channel, channelName) => {
    if (channel.users.has(socketId)) {
      channel.users.delete(socketId);
      io.to(channelName).emit(
        "users_update",
        Array.from(channel.users.values())
      );
    }
  });
}

/**
 * Helper: broadcast channel names list to all connected clients.
 */
function broadcastChannelsList() {
  const list = Array.from(channels.keys());
  io.emit("channels_list", list);
}

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  // Send current channel list on demand
  socket.on("get_channels", () => {
    broadcastChannelsList();
  });

  // Create a new channel; creator becomes the owner
  socket.on("create_channel", ({ name }) => {
    if (!name || typeof name !== "string") return;

    const trimmed = name.trim();
    if (!trimmed) return;

    if (!channels.has(trimmed)) {
      const channel = {
        ownerId: socket.id,
        users: new Map(),
        messages: []
      };
      channels.set(trimmed, channel);
      console.log(`Channel created: ${trimmed} by ${socket.id}`);
      broadcastChannelsList();
    }
  });

  // Join a channel with username
  socket.on("join_channel", ({ channelName, username }) => {
    if (!channels.has(channelName)) return;

    const channel = channels.get(channelName);
    const safeName =
      typeof username === "string" && username.trim()
        ? username.trim()
        : `User-${socket.id.slice(0, 5)}`;

    // Add user to channel users map
    channel.users.set(socket.id, { id: socket.id, name: safeName });

    // Join socket.io room
    socket.join(channelName);

    // Send full channel state to the joined user
    const data = serializeChannel(channel);
    socket.emit("channel_joined", {
      channelName,
      ownerId: data.ownerId,
      users: data.users,
      messages: data.messages
    });

    // Notify other participants about updated users list
    io.to(channelName).emit("users_update", data.users);

    console.log(`User ${safeName} joined channel ${channelName}`);
  });

  // Leave a channel
  socket.on("leave_channel", ({ channelName }) => {
    if (!channels.has(channelName)) return;
    const channel = channels.get(channelName);

    if (channel.users.has(socket.id)) {
      channel.users.delete(socket.id);
      socket.leave(channelName);
      io.to(channelName).emit(
        "users_update",
        Array.from(channel.users.values())
      );
      console.log(`User ${socket.id} left channel ${channelName}`);
    }
  });

  // Send a message in a channel
  socket.on("send_message", ({ channelName, username, text }) => {
    if (!channels.has(channelName)) return;
    if (!text || !text.trim()) return;

    const channel = channels.get(channelName);
    const safeText = text.trim();
    const safeName =
      typeof username === "string" && username.trim()
        ? username.trim()
        : "Anonymous";

    const message = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      username: safeName,
      text: safeText,
      time: new Date().toISOString()
    };

    channel.messages.push(message);

    // Broadcast message to all users in the channel
    io.to(channelName).emit("new_message", message);
  });

  /**
   * Remove a user from a channel.
   * Only the channel owner is allowed to perform this action.
   */
  socket.on("remove_user", ({ channelName, userId }) => {
    if (!channels.has(channelName)) return;
    const channel = channels.get(channelName);

    // Check owner permission
    if (socket.id !== channel.ownerId) {
      console.log(
        `Socket ${socket.id} tried to remove user from ${channelName} but is not the owner`
      );
      return;
    }

    if (!channel.users.has(userId)) return;

    const kickedUser = channel.users.get(userId);
    channel.users.delete(userId);

    // Emit updated users list to remaining participants
    io.to(channelName).emit(
      "users_update",
      Array.from(channel.users.values())
    );

    // Notify kicked user
    const userSocket = io.sockets.sockets.get(userId);
    if (userSocket) {
      userSocket.leave(channelName);
      userSocket.emit("kicked", { channelName });
    }

    console.log(
      `User ${kickedUser?.name || userId} was removed from channel ${channelName}`
    );
  });

  // Handle disconnection
  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
    removeUserFromAllChannels(socket.id);
  });
});

// Simple healthcheck endpoint
app.get("/", (_req, res) => {
  res.send("Real-time chat backend is running.");
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
