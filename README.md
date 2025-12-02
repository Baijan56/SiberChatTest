# Real-time Chat — Frontend Developer Test (Sibers)

This project is a simple real-time chat application built as a test task for the **Frontend Developer** position at **Sibers**.

It implements the requirements from the assignment:

- Real-time messaging using WebSockets (Socket.io)
- Users can create channels and join existing ones
- Participants are visible for each channel
- User search in the current channel
- Channel owner can remove users from the channel
- Pleasant UI with a clean layout
- All texts, comments and instructions are written in English

---

## Tech Stack

**Backend**

- Node.js
- Express
- Socket.io
- In-memory data storage (for channels, users, messages)

**Frontend**

- React (Vite)
- socket.io-client
- Vanilla CSS (custom design, no UI framework)

---

## How to Run

### 1. Backend

```bash
cd backend
npm install
npm start
```

The backend will start on: `http://localhost:3001`

### 2. Frontend

```bash
cd ../frontend
npm install
npm run dev
```

By default Vite runs on: `http://localhost:5173`

Open this URL in your browser.

---

## Features Overview

- **Login screen** – user enters a display name.
- **Channel list** – shows existing channels, allows creating new ones.
- **Channel join/leave** – users can switch between channels.
- **Real-time chat** – messages are broadcast to all users in the channel.
- **Participants panel** – shows all users currently in the channel.
- **User search** – local search over participants by name.
- **Owner control** – the user who created the channel becomes its owner and can remove other users from the channel.

---

## Notes

- For simplicity, all data is kept in memory on the backend (no database).
- This is enough to demonstrate understanding of:
  - React
  - WebSockets / Socket.io
  - Basic state management
  - UI layout and styling
  - Clean, readable code with comments in English
