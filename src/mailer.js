const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
const config = require('./config');
const templates = require('./templates');

let transporter = null;

function getTransporter() {
  if (!transporter) {
    if (!config.brevo.user || !config.brevo.pass) {
      throw new Error('BREVO_SMTP_USER / BREVO_SMTP_PASS not set (or use MAIL_PROVIDER=log for local testing)');
    }
    transporter = nodemailer.createTransport({
      host: config.brevo.host,
      port: config.brevo.port,
      secure: config.brevo.port === 465,
      pool: true,
      maxConnections: config.limits.concurrency,
      auth: { user: config.brevo.user, pass: config.brevo.pass }
    });
  }
  return transporter;
}

async function send(job) {
  const tpl = templates[job.type];
  if (!tpl) throw new Error(`Unknown template: ${job.type}`);
  const d = job.data || {};
  const subject = tpl.subject(d);
  const html = tpl.html(d);
  const text = tpl.text(d);

  if (config.provider === 'log') {
    fs.mkdirSync(config.dataDir, { recursive: true });
    fs.appendFileSync(
      path.join(config.dataDir, 'outbox.log'),
      JSON.stringify({ id: job.id, to: job.to, subject, text, at: new Date().toISOString() }) + '\n'
    );
    return { id: 'log_' + job.id };
  }

  const t = getTransporter();
  const info = await t.sendMail({
    from: config.from,
    to: job.to,
    subject,
    html,
    text,
    headers: { 'X-Message-Id': job.id }
  });
  return { id: info.messageId };
}

module.exports = { send };
