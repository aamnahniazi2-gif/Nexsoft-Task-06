import React, { useState, useEffect, useRef } from 'react';
import './NoteEditor.css';

const COLOR_OPTIONS = [
  { value: '#ffffff', label: 'Plain' },
  { value: '#F2EDF6', label: 'Lavender' },
  { value: '#FDF0E4', label: 'Terracotta' },
  { value: '#EBF3EC', label: 'Sage' },
  { value: '#FDF6E3', label: 'Cream' },
];

const NoteEditor = ({ note, onSave, onClose }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [color, setColor] = useState('#ffffff');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const titleRef = useRef(null);

  const isEditMode = Boolean(note && note._id);

  useEffect(() => {
    if (note) {
      setTitle(note.title || '');
      setContent(note.content || '');
      setTagsInput((note.tags || []).join(', '));
      setColor(note.color || '#ffffff');
    }
    titleRef.current?.focus();
  }, [note]);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Give your note a title before saving.');
      return;
    }
    setError('');
    setSaving(true);

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      await onSave({
        title: title.trim(),
        content: content.trim(),
        tags,
        color,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save the note. Try again.');
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="note-editor-modal" role="dialog" aria-modal="true" aria-label={isEditMode ? 'Edit note' : 'New note'}>
        <div className="editor-header">
          <span className="eyebrow">{isEditMode ? 'editing note' : 'new note'}</span>
          <button className="editor-close" onClick={onClose} aria-label="Close editor">✕</button>
        </div>

        {error && <div className="editor-error" role="alert">{error}</div>}

        <form onSubmit={handleSubmit} className="editor-form">
          <input
            ref={titleRef}
            className="editor-title-input"
            type="text"
            placeholder="Note title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={150}
          />

          <textarea
            className="editor-content-input"
            placeholder="Start writing…"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={8}
          />

          <input
            className="editor-tags-input"
            type="text"
            placeholder="Tags, separated by commas (e.g. work, ideas)"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
          />

          <div className="editor-colors">
            <span className="eyebrow">color</span>
            <div className="color-swatches">
              {COLOR_OPTIONS.map((opt) => (
                <button
                  type="button"
                  key={opt.value}
                  className={`color-swatch ${color === opt.value ? 'active' : ''}`}
                  style={{ background: opt.value }}
                  title={opt.label}
                  aria-label={`Set color to ${opt.label}`}
                  onClick={() => setColor(opt.value)}
                />
              ))}
            </div>
          </div>

          <div className="editor-actions">
            <button type="button" className="editor-btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="editor-btn-primary" disabled={saving}>
              {saving ? 'Saving…' : isEditMode ? 'Save changes' : 'Add note'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NoteEditor;
