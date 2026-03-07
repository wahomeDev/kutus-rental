const express = require('express');
const cors = require('cors');
const { Low, JSONFile } = require('lowdb');
const { nanoid } = require('nanoid');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4000;

// middlewares
app.use(cors());
app.use(express.json());

// lowdb setup
const file = path.join(__dirname, 'db.json');
const adapter = new JSONFile(file);
const db = new Low(adapter);

// initialize database with defaults
async function initDb() {
  await db.read();
  db.data ||= { users: [], listings: [] };
  await db.write();
}
initDb();

// helpers
function findUserByPhone(phone) {
  return db.data.users.find(u => u.phone === phone);
}

// routes
// auth/create user
app.post('/users', async (req, res) => {
  const { name, phone } = req.body;
  if (!name || !phone) {
    return res.status(400).json({ error: 'name and phone required' });
  }
  const existing = findUserByPhone(phone);
  if (existing) {
    return res.status(409).json({ error: 'user already exists' });
  }
  const newUser = { id: nanoid(), name, phone };
  db.data.users.push(newUser);
  await db.write();
  res.status(201).json(newUser);
});

app.get('/users', (req, res) => {
  res.json(db.data.users);
});

// listings
app.get('/listings', (req, res) => {
  res.json(db.data.listings);
});

app.post('/listings', async (req, res) => {
  const listing = req.body;
  listing.id = nanoid();
  db.data.listings.unshift(listing);
  await db.write();
  res.status(201).json(listing);
});

app.put('/listings/:id', async (req, res) => {
  const { id } = req.params;
  const index = db.data.listings.findIndex(l => l.id === id);
  if (index === -1) return res.status(404).json({ error: 'not found' });
  db.data.listings[index] = { ...db.data.listings[index], ...req.body };
  await db.write();
  res.json(db.data.listings[index]);
});

app.delete('/listings/:id', async (req, res) => {
  const { id } = req.params;
  db.data.listings = db.data.listings.filter(l => l.id !== id);
  await db.write();
  res.status(204).send();
});

// fallback
app.use((req,res) => {
  res.status(404).json({ error: 'endpoint not found' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
