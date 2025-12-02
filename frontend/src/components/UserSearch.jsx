import React, { useState } from "react";

/**
 * User search component.
 * It filters the list of participants locally by their name.
 */
export default function UserSearch({ participants }) {
  const [query, setQuery] = useState("");

  const count = participants.length;

  const filtered = participants.filter((u) =>
    u.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="panel small-panel">
      <div className="panel-header">
        <h2>Search users</h2>
      </div>
      <div className="panel-body">
        <input
          type="text"
          placeholder="Enter name to search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <p className="muted">
          {count} participant{count === 1 ? "" : "s"} in this channel
        </p>
        <ul className="list">
          {filtered.map((u) => (
            <li key={u.id}>{u.name}</li>
          ))}
          {filtered.length === 0 && (
            <li className="muted">No users match your query.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
