
import express from 'express';
import { Server } from 'socket.io';
import http from 'http';
import sqlite3 from 'sqlite3';
import cors from 'cors';
import { open } from 'sqlite';

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());

const db = await open({ filename: './bragbet.db', driver: sqlite3.Database });

await db.exec(`CREATE TABLE IF NOT EXISTS bets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT,
  description TEXT,
  creator TEXT,
  status TEXT DEFAULT 'open',
  winner TEXT
)`);

app.get('/api/bets', async (_, res) => {
  const bets = await db.all('SELECT * FROM bets');
  res.json(bets);
});

app.post('/api/bets', async (req, res) => {
  const { title, description, creator } = req.body;
  await db.run('INSERT INTO bets (title, description, creator) VALUES (?, ?, ?)', [title, description, creator]);
  io.emit('bet_updated');
  res.json({ success: true });
});

app.post('/api/settle', async (req, res) => {
  const { id, winner } = req.body;
  await db.run('UPDATE bets SET status="settled", winner=? WHERE id=?', [winner, id]);
  io.emit('bet_updated');
  res.json({ success: true });
});

io.on('connection', socket => {
  console.log('User connected:', socket.id);
});

server.listen(4000, () => console.log('Server running on http://localhost:4000'));
