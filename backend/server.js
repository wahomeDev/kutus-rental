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

// routers
const usersRouter = require('./routes/users');
const listingsRouter = require('./routes/listings');

// mount routers after db initialization
app.use('/users', usersRouter(db));
app.use('/listings', listingsRouter(db));



// fallback
app.use((req,res) => {
  res.status(404).json({ error: 'endpoint not found' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
