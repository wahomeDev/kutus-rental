const express = require('express');
const { nanoid } = require('nanoid');

function createRouter(db) {
  const router = express.Router();

  // basic validation helper
  function validateListing(obj) {
    const required = ['title', 'price', 'location'];
    for (const field of required) {
      if (!obj[field]) return `${field} is required`;
    }
    return null;
  }

  router.get('/', (req, res) => {
    res.json(db.data.listings);
  });

  router.post('/', async (req, res) => {
    const listing = req.body;
    const err = validateListing(listing);
    if (err) return res.status(400).json({ error: err });
    listing.id = nanoid();
    db.data.listings.unshift(listing);
    await db.write();
    res.status(201).json(listing);
  });

  router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const index = db.data.listings.findIndex(l => l.id === id);
    if (index === -1) return res.status(404).json({ error: 'not found' });
    const updated = { ...db.data.listings[index], ...req.body };
    const err = validateListing(updated);
    if (err) return res.status(400).json({ error: err });
    db.data.listings[index] = updated;
    await db.write();
    res.json(db.data.listings[index]);
  });

  router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    db.data.listings = db.data.listings.filter(l => l.id !== id);
    await db.write();
    res.status(204).send();
  });

  return router;
}

module.exports = createRouter;
