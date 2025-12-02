// Shared socket instance for the whole frontend.
// This makes it easier to reuse the connection across components.

import { io } from "socket.io-client";

export const socket = io("http://localhost:3001", {
  autoConnect: true
});
