// API Configuration
const API_URL = 'http://localhost:5000/api/notes';

// DOM Elements
const notesContainer = document.getElementById('notesContainer');
const noteTitle = document.getElementById('noteTitle');
const noteContent = document.getElementById('noteContent');
const noteColor = document.getElementById('noteColor');
const saveNoteBtn = document.getElementById('saveNoteBtn');
const noteCount = document.getElementById('noteCount');

// Modal Elements
const editModal = document.getElementById('editModal');
const closeModal = document.querySelector('.close');
const editTitle = document.getElementById('editTitle');
const editContent = document.getElementById('editContent');
const editColor = document.getElementById('editColor');
const updateNoteBtn = document.getElementById('updateNoteBtn');

// State
let currentEditId = null;

// Fetch all notes
async function fetchNotes() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Failed to fetch notes');
        const notes = await response.json();
        renderNotes(notes);
        updateNoteCount(notes.length);
    } catch (error) {
        console.error('Error fetching notes:', error);
        showError('Failed to load notes');
    }
}

// Render notes
function renderNotes(notes) {
    if (notes.length === 0) {
        notesContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-sticky-note"></i>
                <h3>No notes yet</h3>
                <p>Start writing your first note!</p>
            </div>
        `;
        return;
    }

    notesContainer.innerHTML = notes.map(note => `
        <div class="note-card" style="border-left-color: ${note.color || '#764ba2'}">
            <div class="note-title">${escapeHtml(note.title)}</div>
            <div class="note-content">${escapeHtml(note.content)}</div>
            <div class="note-meta">
                <span>${formatDate(note.updatedAt || note.createdAt)}</span>
                <div class="note-actions">
                    <button class="edit-btn" data-id="${note.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="delete-btn" data-id="${note.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');

    // Add event listeners to edit and delete buttons
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', () => openEditModal(btn.dataset.id));
    });

    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', () => deleteNote(btn.dataset.id));
    });
}

// Create new note
async function createNote() {
    const title = noteTitle.value.trim();
    const content = noteContent.value.trim();
    const color = noteColor.value;

    if (!title || !content) {
        showError('Please fill in both title and content');
        return;
    }

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ title, content, color })
        });

        if (!response.ok) throw new Error('Failed to create note');

        const newNote = await response.json();
        noteTitle.value = '';
        noteContent.value = '';
        noteColor.value = '#ffffff';
        
        await fetchNotes();
        showSuccess('Note created successfully!');
    } catch (error) {
        console.error('Error creating note:', error);
        showError('Failed to create note');
    }
}

// Delete note
async function deleteNote(id) {
    if (!confirm('Are you sure you want to delete this note?')) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('Failed to delete note');

        await fetchNotes();
        showSuccess('Note deleted successfully!');
    } catch (error) {
        console.error('Error deleting note:', error);
        showError('Failed to delete note');
    }
}

// Open edit modal
async function openEditModal(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        if (!response.ok) throw new Error('Failed to fetch note');
        
        const note = await response.json();
        currentEditId = id;
        editTitle.value = note.title;
        editContent.value = note.content;
        editColor.value = note.color || '#ffffff';
        editModal.style.display = 'block';
    } catch (error) {
        console.error('Error fetching note for edit:', error);
        showError('Failed to load note for editing');
    }
}

// Update note
async function updateNote() {
    const title = editTitle.value.trim();
    const content = editContent.value.trim();
    const color = editColor.value;

    if (!title || !content) {
        showError('Please fill in both title and content');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${currentEditId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ title, content, color })
        });

        if (!response.ok) throw new Error('Failed to update note');

        closeEditModal();
        await fetchNotes();
        showSuccess('Note updated successfully!');
    } catch (error) {
        console.error('Error updating note:', error);
        showError('Failed to update note');
    }
}

// Close edit modal
function closeEditModal() {
    editModal.style.display = 'none';
    currentEditId = null;
    editTitle.value = '';
    editContent.value = '';
    editColor.value = '#ffffff';
}

// Update note count
function updateNoteCount(count) {
    noteCount.textContent = `${count} note${count !== 1 ? 's' : ''}`;
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Show error message
function showError(message) {
    // You can implement a toast notification system here
    alert(`Error: ${message}`);
}

// Show success message
function showSuccess(message) {
    // You can implement a toast notification system here
    alert(`Success: ${message}`);
}

// Event Listeners
saveNoteBtn.addEventListener('click', createNote);

// Allow Enter key to save note (but not in textarea)
noteTitle.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        noteContent.focus();
    }
});

noteContent.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
        e.preventDefault();
        createNote();
    }
});

// Modal event listeners
closeModal.addEventListener('click', closeEditModal);
window.addEventListener('click', (e) => {
    if (e.target === editModal) {
        closeEditModal();
    }
});

updateNoteBtn.addEventListener('click', updateNote);

// Load notes on page load
document.addEventListener('DOMContentLoaded', fetchNotes);