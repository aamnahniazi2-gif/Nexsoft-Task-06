import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { getNotes, createNote, updateNote, deleteNote } from '../services/notesService';
import NoteCard from '../components/NoteCard';
import NoteEditor from '../components/NoteEditor';
import ConfirmDialog from '../components/ConfirmDialog';
import './Dashboard.css';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState('');
  const [sort, setSort] = useState('newest');

  const [editingNote, setEditingNote] = useState(null);
  const [showEditor, setShowEditor] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState(null);

  const fetchNotes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (activeTag) params.tag = activeTag;
      if (sort) params.sort = sort;
      const res = await getNotes(params);
      setNotes(res.data);
    } catch (err) {
      setError('Could not load your notes. Please try refreshing.');
    } finally {
      setLoading(false);
    }
  }, [search, activeTag, sort]);

  // Debounce search input
  useEffect(() => {
    const handle = setTimeout(() => {
      fetchNotes();
    }, 300);
    return () => clearTimeout(handle);
  }, [fetchNotes]);

  const allTags = useMemo(() => {
    const tagSet = new Set();
    notes.forEach((n) => (n.tags || []).forEach((t) => tagSet.add(t)));
    return Array.from(tagSet).sort();
  }, [notes]);

  const handleOpenNew = () => {
    setEditingNote({});
    setShowEditor(true);
  };

  const handleEdit = (note) => {
    setEditingNote(note);
    setShowEditor(true);
  };

  const handleCloseEditor = () => {
    setShowEditor(false);
    setEditingNote(null);
  };

  const handleSave = async (data) => {
    if (editingNote && editingNote._id) {
      const res = await updateNote(editingNote._id, data);
      setNotes((prev) => prev.map((n) => (n._id === res.data._id ? res.data : n)));
    } else {
      const res = await createNote(data);
      setNotes((prev) => [res.data, ...prev]);
    }
    handleCloseEditor();
  };

  const handleTogglePin = async (note) => {
    try {
      const res = await updateNote(note._id, { pinned: !note.pinned });
      setNotes((prev) => prev.map((n) => (n._id === res.data._id ? res.data : n)));
    } catch (err) {
      // silent fail is acceptable for a toggle; could add a toast here
    }
  };

  const handleDeleteRequest = (note) => setNoteToDelete(note);

  const handleConfirmDelete = async () => {
    try {
      await deleteNote(noteToDelete._id);
      setNotes((prev) => prev.filter((n) => n._id !== noteToDelete._id));
    } catch (err) {
      setError('Could not delete the note. Please try again.');
    } finally {
      setNoteToDelete(null);
    }
  };

  const pinnedCount = notes.filter((n) => n.pinned).length;

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="auth-mark">✦</span>
          <span className="eyebrow">notespace</span>
        </div>

        <button className="new-note-btn" onClick={handleOpenNew}>
          + New note
        </button>

        <div className="sidebar-section">
          <span className="eyebrow">filter by tag</span>
          <div className="tag-list">
            <button
              className={`tag-filter ${activeTag === '' ? 'active' : ''}`}
              onClick={() => setActiveTag('')}
            >
              All notes
            </button>
            {allTags.map((tag) => (
              <button
                key={tag}
                className={`tag-filter ${activeTag === tag ? 'active' : ''}`}
                onClick={() => setActiveTag(activeTag === tag ? '' : tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="user-avatar">{user?.name?.[0]?.toUpperCase() || '?'}</div>
            <div className="user-info">
              <span className="user-name">{user?.name}</span>
              <span className="user-email">{user?.email}</span>
            </div>
          </div>
          <button className="logout-btn" onClick={logout}>Sign out</button>
        </div>
      </aside>

      <main className="main-content">
        <header className="content-header">
          <div>
            <h1>Your notes</h1>
            <p className="content-subtitle">
              {notes.length} {notes.length === 1 ? 'note' : 'notes'}
              {pinnedCount > 0 && ` · ${pinnedCount} pinned`}
            </p>
          </div>

          <div className="header-controls">
            <div className="search-box">
              <span className="search-icon" aria-hidden="true">⌕</span>
              <input
                type="text"
                placeholder="Search notes…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search notes"
              />
            </div>

            <select
              className="sort-select"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort notes"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="title">By title</option>
            </select>
          </div>
        </header>

        {error && <div className="dashboard-error">{error}</div>}

        {loading ? (
          <div className="notes-loading">Loading notes…</div>
        ) : notes.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">✎</span>
            <h2>{search || activeTag ? 'No matching notes' : 'Nothing here yet'}</h2>
            <p>
              {search || activeTag
                ? 'Try a different search term or clear your filters.'
                : 'Start your first note — capture an idea, a list, or a thought worth keeping.'}
            </p>
            {!search && !activeTag && (
              <button className="new-note-btn" onClick={handleOpenNew}>+ New note</button>
            )}
          </div>
        ) : (
          <div className="notes-grid">
            {notes.map((note) => (
              <NoteCard
                key={note._id}
                note={note}
                onEdit={handleEdit}
                onDelete={handleDeleteRequest}
                onTogglePin={handleTogglePin}
              />
            ))}
          </div>
        )}
      </main>

      {showEditor && (
        <NoteEditor note={editingNote} onSave={handleSave} onClose={handleCloseEditor} />
      )}

      {noteToDelete && (
        <ConfirmDialog
          title="Delete this note?"
          message={`"${noteToDelete.title}" will be permanently removed. This can't be undone.`}
          onConfirm={handleConfirmDelete}
          onCancel={() => setNoteToDelete(null)}
        />
      )}
    </div>
  );
};

export default Dashboard;
