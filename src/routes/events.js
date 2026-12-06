const express = require('express');
const queue = require('../queue');
const suppression = require('../suppression');

const router = express.Router();

// Check status of a send
router.get('/events/:id', (req, res) => {
  const ev = queue.getEvent(req.params.id);
  if (!ev) return res.status(404).json({ error: 'not found' });
  res.json(ev);
});

// Webhook from Brevo/SES: bounce, complaint, spam, unsubscribe
router.post('/events', (req, res) => {
  const body = req.body || {};
  const email =
    body.email ||
    (body.recipient && body.recipient.email) ||
    (body.user && body.user.email) ||
    (body._type === 'inbound' ? null : null);
  const event = String(body.event || body._type || '').toLowerCase();
  const bad = ['bounce', 'hard_bounce', 'complaint', 'spam', 'unsubscribed'].some(b => event.includes(b));
  if (email && bad) {
    suppression.block(email);
    console.log(`[suppression] blocked ${email} (${event})`);
  }
  res.json({ ok: true });
});

module.exports = router;
