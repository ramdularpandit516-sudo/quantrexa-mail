const express = require('express');
const config = require('./config');
const queue = require('./queue');
const suppression = require('./suppression');
const auth = require('./middleware/auth');
const sendRoutes = require('./routes/send');
const eventsRoutes = require('./routes/events');
const healthRoutes = require('./routes/health');

const app = express();
app.use(express.json({ limit: '100kb' }));

app.use(healthRoutes);

app.use('/api', auth);
app.use('/api', sendRoutes);
app.use('/api', eventsRoutes);

suppression.load();
queue.start();

const server = app.listen(config.port, () => {
  console.log(`[quantrexa-mail] listening on :${config.port} (provider: ${config.provider})`);
});

function shutdown() {
  console.log('[quantrexa-mail] shutting down, persisting queue...');
  queue.stop();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 3000).unref();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
