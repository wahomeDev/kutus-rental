const express = require('express');
const { nanoid } = require('nanoid');

function createRouter(db) {
  const router = express.Router();

  function findUserByPhone(phone) {
    return db.data.users.find(u => u.phone === phone);
  }

  router.post('/', async (req, res) => {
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

  router.get('/', (req, res) => {
    res.json(db.data.users);
  });

  return router;
}

module.exports = createRouter;
