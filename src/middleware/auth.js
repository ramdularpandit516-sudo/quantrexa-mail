const config = require('../config');

module.exports = (req, res, next) => {
  if (!config.apiKey) return next(); // dev mode: no key required
  const key = req.get('X-API-KEY');
  if (key !== config.apiKey) return res.status(401).json({ error: 'invalid API key' });
  next();
};
