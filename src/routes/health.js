const express = require('express');
const queue = require('../queue');
const config = require('../config');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({
    ok: true,
    service: 'quantrexa-mail',
    provider: config.provider,
    queue: queue.size(),
    uptime_s: Math.round(process.uptime())
  });
});

module.exports = router;
