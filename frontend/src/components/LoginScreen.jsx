import React, { useState } from "react";

/**
 * Simple login screen: ask user for a display name.
 */
export default function LoginScreen({ onLogin }) {
  const [name, setName] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onLogin(trimmed);
  };

  return (
    <div className="login-screen">
      <div className="login-card">
        <h1>Welcome to Real-time Chat</h1>
        <p>Please enter your display name to continue.</p>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button type="submit">Enter</button>
        </form>
      </div>
    </div>
  );
}
