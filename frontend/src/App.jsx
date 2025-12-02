import React, { useEffect, useState } from "react";
import { socket } from "./socket";
import LoginScreen from "./components/LoginScreen.jsx";
import ChannelList from "./components/ChannelList.jsx";
import ChatWindow from "./components/ChatWindow.jsx";
import Participants from "./components/Participants.jsx";
import UserSearch from "./components/UserSearch.jsx";

/**
 * Main application component.
 * It manages high-level state: current user, channels, current channel,
 * participants, messages and socket-related info.
 */
export default function App() {
  const [username, setUsername] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [socketId, setSocketId] = useState(null);

  const [channels, setChannels] = useState([]);
  const [currentChannel, setCurrentChannel] = useState(null);

  const [messages, setMessages] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [channelOwnerId, setChannelOwnerId] = useState(null);

  useEffect(() => {
    // Listen to socket events once when the app mounts
    socket.on("connect", () => {
      setSocketId(socket.id);
    });

    socket.on("channels_list", (list) => {
      setChannels(list);
    });

    socket.on("channel_joined", (data) => {
      setCurrentChannel(data.channelName);
      setMessages(data.messages || []);
      setParticipants(data.users || []);
      setChannelOwnerId(data.ownerId || null);
    });

    socket.on("users_update", (users) => {
      setParticipants(users || []);
    });

    socket.on("new_message", (message) => {
      setMessages((prev) => [...prev, message]);
    });

    socket.on("kicked", ({ channelName }) => {
      if (currentChannel === channelName) {
        alert("You were removed from the channel by its owner.");
        setCurrentChannel(null);
        setMessages([]);
        setParticipants([]);
        setChannelOwnerId(null);
      }
    });

    return () => {
      // Clean up all listeners when component unmounts
      socket.off("connect");
      socket.off("channels_list");
      socket.off("channel_joined");
      socket.off("users_update");
      socket.off("new_message");
      socket.off("kicked");
    };
  }, [currentChannel]);

  // Handle user login
  const handleLogin = (name) => {
    setUsername(name);
    setIsLoggedIn(true);
    socket.emit("get_channels");
  };

  // Create new channel
  const handleCreateChannel = (name) => {
    socket.emit("create_channel", { name });
  };

  // Join another channel (leave previous one if needed)
  const handleSelectChannel = (channelName) => {
    if (currentChannel && currentChannel !== channelName) {
      socket.emit("leave_channel", { channelName: currentChannel });
    }
    socket.emit("join_channel", { channelName, username });
  };

  // Send a message in the current channel
  const handleSendMessage = (text) => {
    if (!currentChannel) return;
    socket.emit("send_message", {
      channelName: currentChannel,
      username,
      text
    });
  };

  // Remove user from channel (only for owner)
  const handleRemoveUser = (userId) => {
    if (!currentChannel) return;
    socket.emit("remove_user", {
      channelName: currentChannel,
      userId
    });
  };

  const isChannelOwner = socketId && channelOwnerId === socketId;

  if (!isLoggedIn) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <div>
          <h1>Real-time Chat</h1>
          <p className="subtitle">Frontend Developer Test — Sibers</p>
        </div>
        <div className="user-info">
          <span className="user-name">User: {username}</span>
          <span className="user-id">Socket: {socketId}</span>
        </div>
      </header>

      <main className="layout">
        {/* Left sidebar: channels */}
        <aside className="sidebar">
          <ChannelList
            channels={channels}
            currentChannel={currentChannel}
            onCreateChannel={handleCreateChannel}
            onSelectChannel={handleSelectChannel}
          />
        </aside>

        {/* Center: chat window */}
        <section className="chat-section">
          {currentChannel ? (
            <ChatWindow
              channelName={currentChannel}
              messages={messages}
              onSendMessage={handleSendMessage}
            />
          ) : (
            <div className="empty-state">
              <h2>Select a channel</h2>
              <p>Create or join a channel to start chatting.</p>
            </div>
          )}
        </section>

        {/* Right sidebar: participants + search */}
        <aside className="sidebar">
          <UserSearch participants={participants} />
          <Participants
            participants={participants}
            isOwner={isChannelOwner}
            onRemoveUser={handleRemoveUser}
            ownerId={channelOwnerId}
          />
        </aside>
      </main>
    </div>
  );
}
