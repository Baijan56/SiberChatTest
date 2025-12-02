import React, { useState } from "react";

/**
 * Channel list component.
 * Displays existing channels and allows user to create new one.
 */
export default function ChannelList({
  channels,
  currentChannel,
  onCreateChannel,
  onSelectChannel
}) {
  const [newChannelName, setNewChannelName] = useState("");

  const handleCreate = (event) => {
    event.preventDefault();
    const trimmed = newChannelName.trim();
    if (!trimmed) return;
    onCreateChannel(trimmed);
    setNewChannelName("");
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Channels</h2>
      </div>

      <div className="panel-body channels-list">
        {channels.length === 0 && (
          <p className="muted">No channels yet. Create the first one.</p>
        )}
        {channels.map((ch) => (
          <button
            key={ch}
            className={
              "channel-item" + (ch === currentChannel ? " active" : "")
            }
            onClick={() => onSelectChannel(ch)}
          >
            #{ch}
          </button>
        ))}
      </div>

      <form className="panel-footer" onSubmit={handleCreate}>
        <input
          type="text"
          placeholder="New channel name"
          value={newChannelName}
          onChange={(e) => setNewChannelName(e.target.value)}
        />
        <button type="submit">Create</button>
      </form>
    </div>
  );
}
