const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const dataPath = path.join(__dirname, '../data/notes.json');

// Helper function to read notes from file
const readNotes = () => {
  try {
    const data = fs.readFileSync(dataPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    // If file doesn't exist, return empty array
    return [];
  }
};

// Helper function to write notes to file
const writeNotes = (notes) => {
  fs.writeFileSync(dataPath, JSON.stringify(notes, null, 2), 'utf8');
};

// GET all notes
router.get('/', (req, res) => {
  try {
    const notes = readNotes();
    res.json(notes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch notes' });
  }
});

// GET single note by ID
router.get('/:id', (req, res) => {
  try {
    const notes = readNotes();
    const note = notes.find(n => n.id === req.params.id);
    
    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }
    
    res.json(note);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch note' });
  }
});

// POST create new note
router.post('/', (req, res) => {
  try {
    const { title, content, color } = req.body;
    
    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required' });
    }
    
    const notes = readNotes();
    const newNote = {
      id: uuidv4(),
      title: title.trim(),
      content: content.trim(),
      color: color || '#ffffff',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    notes.push(newNote);
    writeNotes(notes);
    
    res.status(201).json(newNote);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create note' });
  }
});

// PUT update note
router.put('/:id', (req, res) => {
  try {
    const { title, content, color } = req.body;
    const notes = readNotes();
    const noteIndex = notes.findIndex(n => n.id === req.params.id);
    
    if (noteIndex === -1) {
      return res.status(404).json({ error: 'Note not found' });
    }
    
    notes[noteIndex] = {
      ...notes[noteIndex],
      title: title !== undefined ? title.trim() : notes[noteIndex].title,
      content: content !== undefined ? content.trim() : notes[noteIndex].content,
      color: color || notes[noteIndex].color,
      updatedAt: new Date().toISOString()
    };
    
    writeNotes(notes);
    res.json(notes[noteIndex]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update note' });
  }
});

// DELETE note
router.delete('/:id', (req, res) => {
  try {
    const notes = readNotes();
    const filteredNotes = notes.filter(n => n.id !== req.params.id);
    
    if (filteredNotes.length === notes.length) {
      return res.status(404).json({ error: 'Note not found' });
    }
    
    writeNotes(filteredNotes);
    res.json({ message: 'Note deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete note' });
  }
});

module.exports = router;