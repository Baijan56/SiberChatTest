import React from "react";

/**
 * Participants list.
 * Shows all users in the current channel and allows the channel owner
 * to remove users from the channel.
 */
export default function Participants({
  participants,
  isOwner,
  onRemoveUser,
  ownerId
}) {
  return (
    <div className="panel small-panel">
      <div className="panel-header">
        <h2>Participants</h2>
      </div>
      <div className="panel-body">
        {participants.length === 0 && (
          <p className="muted">No participants in this channel yet.</p>
        )}
        <ul className="list">
          {participants.map((u) => {
            const isOwnerUser = u.id === ownerId;
            return (
              <li key={u.id} className="participant-row">
                <span>
                  {u.name}
                  {isOwnerUser && <span className="badge">Owner</span>}
                </span>
                {isOwner && !isOwnerUser && (
                  <button
                    className="danger-button"
                    onClick={() => onRemoveUser(u.id)}
                  >
                    Remove
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
