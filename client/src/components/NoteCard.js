import React from 'react';
import './NoteCard.css';

const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const NoteCard = ({ note, onEdit, onDelete, onTogglePin }) => {
  return (
    <div className="note-card" style={{ '--note-color': note.color || '#ffffff' }}>
      <div className="note-fold" aria-hidden="true" />

      <div className="note-card-header">
        <h3 className="note-title">{note.title}</h3>
        <button
          className={`pin-btn ${note.pinned ? 'pinned' : ''}`}
          onClick={() => onTogglePin(note)}
          title={note.pinned ? 'Unpin note' : 'Pin note'}
          aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
        >
          ✦
        </button>
      </div>

      <p className="note-content">{note.content || 'No additional notes.'}</p>

      {note.tags && note.tags.length > 0 && (
        <div className="note-tags">
          {note.tags.map((tag, i) => (
            <span key={i} className="note-tag">{tag}</span>
          ))}
        </div>
      )}

      <div className="note-footer">
        <span className="note-date">{formatDate(note.updatedAt)}</span>
        <div className="note-actions">
          <button className="note-action-btn" onClick={() => onEdit(note)}>Edit</button>
          <button className="note-action-btn danger" onClick={() => onDelete(note)}>Delete</button>
        </div>
      </div>
    </div>
  );
};

export default NoteCard;
