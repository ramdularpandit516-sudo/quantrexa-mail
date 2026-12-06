require('dotenv').config();

const config = {
  port: parseInt(process.env.PORT || '10000', 10),
  apiKey: process.env.API_KEY || '',
  // brevo = production (SMTP relay), log = local test (mails go to data/outbox.log)
  provider: process.env.MAIL_PROVIDER || 'brevo',
  fromEmail: process.env.FROM_EMAIL || 'noreply@quantrexa.oneapp.dev',
  from: process.env.FROM_NAME
    ? `${process.env.FROM_NAME} <${process.env.FROM_EMAIL || 'noreply@quantrexa.oneapp.dev'}>`
    : process.env.FROM_EMAIL || 'Quantrexa <noreply@quantrexa.oneapp.dev>',
  brevo: {
    host: process.env.BREVO_SMTP_HOST || 'smtp-relay.brevo.com',
    port: parseInt(process.env.BREVO_SMTP_PORT || '587', 10),
    user: process.env.BREVO_SMTP_USER || '',
    pass: process.env.BREVO_SMTP_PASS || ''
  },
  limits: {
    otpPerUserPerMin: parseInt(process.env.OTP_PER_USER_PER_MIN || '1', 10),
    perRecipientPerDay: parseInt(process.env.PER_RECIPIENT_PER_DAY || '10', 10),
    concurrency: parseInt(process.env.CONCURRENCY || '5', 10),
    queueMax: parseInt(process.env.QUEUE_MAX || '500', 10),
    retryMax: 3,
    retryBaseMs: 2000
  },
  dataDir: process.env.DATA_DIR || './data'
};

module.exports = config;
