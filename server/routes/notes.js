const express = require('express');
const { body, validationResult } = require('express-validator');
const Note = require('../models/Note');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes below require authentication
router.use(protect);

// @route   GET /api/notes
// @desc    Get all notes for logged-in user, optionally filtered by search query
// @query   ?search=keyword&tag=tagname&sort=newest|oldest
router.get('/', async (req, res, next) => {
  try {
    const { search, tag, sort } = req.query;
    const query = { user: req.user._id };

    if (search && search.trim()) {
      // Use regex search for partial-match flexibility (works on small/medium datasets)
      // Falls back nicely without requiring exact text-index syntax
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ title: regex }, { content: regex }, { tags: regex }];
    }

    if (tag && tag.trim()) {
      query.tags = tag.trim();
    }

    let sortOption = { pinned: -1, createdAt: -1 }; // default: pinned first, newest first
    if (sort === 'oldest') sortOption = { pinned: -1, createdAt: 1 };
    if (sort === 'title') sortOption = { pinned: -1, title: 1 };

    const notes = await Note.find(query).sort(sortOption);
    res.json(notes);
  } catch (err) {
    next(err);
  }
});

// @route   GET /api/notes/:id
// @desc    Get single note by ID
router.get('/:id', async (req, res, next) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user._id });
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }
    res.json(note);
  } catch (err) {
    next(err);
  }
});

// @route   POST /api/notes
// @desc    Create a new note
router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('content').optional().isString(),
    body('tags').optional().isArray().withMessage('Tags must be an array'),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
      }

      const { title, content, tags, color, pinned } = req.body;

      const note = await Note.create({
        user: req.user._id,
        title,
        content: content || '',
        tags: tags || [],
        color: color || '#ffffff',
        pinned: pinned || false,
      });

      res.status(201).json(note);
    } catch (err) {
      next(err);
    }
  }
);

// @route   PUT /api/notes/:id
// @desc    Edit/update an existing note
router.put(
  '/:id',
  [
    body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
    body('tags').optional().isArray().withMessage('Tags must be an array'),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
      }

      let note = await Note.findOne({ _id: req.params.id, user: req.user._id });
      if (!note) {
        return res.status(404).json({ message: 'Note not found' });
      }

      const { title, content, tags, color, pinned } = req.body;

      if (title !== undefined) note.title = title;
      if (content !== undefined) note.content = content;
      if (tags !== undefined) note.tags = tags;
      if (color !== undefined) note.color = color;
      if (pinned !== undefined) note.pinned = pinned;

      await note.save();
      res.json(note);
    } catch (err) {
      next(err);
    }
  }
);

// @route   DELETE /api/notes/:id
// @desc    Delete a note
router.delete('/:id', async (req, res, next) => {
  try {
    const note = await Note.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }
    res.json({ message: 'Note deleted successfully', id: req.params.id });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
