import React, { useState, useRef, useEffect } from "react";

/**
 * Chat window: displays messages and provides input for new message.
 */
export default function ChatWindow({ channelName, messages, onSendMessage }) {
  const [text, setText] = useState("");
  const messagesEndRef = useRef(null);

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onSendMessage(trimmed);
    setText("");
  };

  useEffect(() => {
    // Auto-scroll to the bottom when new messages arrive
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  return (
    <div className="panel chat-panel">
      <div className="panel-header">
        <h2>#{channelName}</h2>
      </div>

      <div className="panel-body messages">
        {messages.length === 0 && (
          <p className="muted">No messages yet. Start the conversation.</p>
        )}
        {messages.map((m) => (
          <div key={m.id} className="message-row">
            <div className="message-meta">
              <span className="message-author">{m.username}</span>
              <span className="message-time">
                {new Date(m.time).toLocaleTimeString()}
              </span>
            </div>
            <div className="message-text">{m.text}</div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form className="panel-footer chat-input" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Type your message and press Enter"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit">Send</button>
      </form>
    </div>
  );
}
