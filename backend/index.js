const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Database setup
const db = new Database(path.join(__dirname, 'todos.db'));
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS todos (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    completed INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  )
`);

// GET all todos
app.get('/api/todos', (req, res) => {
  const todos = db.prepare('SELECT * FROM todos ORDER BY created_at DESC').all();
  res.json(todos.map(t => ({ ...t, completed: !!t.completed })));
});

// GET single todo
app.get('/api/todos/:id', (req, res) => {
  const todo = db.prepare('SELECT * FROM todos WHERE id = ?').get(req.params.id);
  if (!todo) return res.status(404).json({ error: 'Todo not found' });
  res.json({ ...todo, completed: !!todo.completed });
});

// POST create todo
app.post('/api/todos', (req, res) => {
  const { title, description = '' } = req.body;
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Title is required' });
  }
  const id = uuidv4();
  db.prepare('INSERT INTO todos (id, title, description) VALUES (?, ?, ?)').run(id, title.trim(), description.trim());
  const todo = db.prepare('SELECT * FROM todos WHERE id = ?').get(id);
  res.status(201).json({ ...todo, completed: !!todo.completed });
});

// PUT update todo
app.put('/api/todos/:id', (req, res) => {
  const { title, description, completed } = req.body;
  const existing = db.prepare('SELECT * FROM todos WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Todo not found' });

  const updatedTitle = title !== undefined ? title.trim() : existing.title;
  const updatedDesc = description !== undefined ? description.trim() : existing.description;
  const updatedCompleted = completed !== undefined ? (completed ? 1 : 0) : existing.completed;

  db.prepare(`
    UPDATE todos SET title = ?, description = ?, completed = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(updatedTitle, updatedDesc, updatedCompleted, req.params.id);

  const todo = db.prepare('SELECT * FROM todos WHERE id = ?').get(req.params.id);
  res.json({ ...todo, completed: !!todo.completed });
});

// DELETE todo
app.delete('/api/todos/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM todos WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Todo not found' });
  db.prepare('DELETE FROM todos WHERE id = ?').run(req.params.id);
  res.json({ message: 'Deleted successfully' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
