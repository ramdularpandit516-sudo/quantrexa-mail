const express = require('express');
const config = require('../config');
const queue = require('../queue');
const suppression = require('../suppression');
const { hit } = require('../middleware/rateLimit');

const router = express.Router();

router.post('/send', (req, res) => {
  const { type, to, data } = req.body || {};
  if (!type || !to) return res.status(400).json({ error: 'type and to are required' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return res.status(400).json({ error: 'invalid email' });
  if (suppression.isBlocked(to)) {
    return res.status(403).json({ error: 'recipient is suppressed (bounce/complaint)' });
  }

  // Anti-spam rate limits
  if (type === 'otp') {
    if (!hit('otp:' + to.toLowerCase(), config.limits.otpPerUserPerMin, 60000)) {
      return res.status(429).json({ error: 'OTP rate limit: max 1 per minute per user' });
    }
  }
  if (!hit('day:' + to.toLowerCase(), config.limits.perRecipientPerDay, 86400000)) {
    return res.status(429).json({ error: 'daily limit reached for this recipient' });
  }

  if (queue.size() >= config.limits.queueMax) {
    return res.status(503).json({ error: 'queue full, try again later' });
  }

  const job = queue.enqueue({ type, to, data: data || {} });
  res.status(202).json({ id: job.id, status: 'queued' });
});

module.exports = router;
