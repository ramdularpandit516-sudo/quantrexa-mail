const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

module.exports = {
  subject: d => `Invoice ${d.invoiceNumber || ''} from ${d.company || 'Quantrexa'}`,
  text: d =>
    `Hi ${d.name || 'there'},\n\nYour invoice ${d.invoiceNumber || ''} for ${d.amount || ''} is available here: ${d.url || ''}\n\nThank you for your business.\n\n— ${d.company || 'Quantrexa'}`,
  html: d => `
<!doctype html>
<html>
<body style="margin:0;padding:0;background:#f4f5f7;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f5f7;padding:32px 0;">
    <tr><td align="center">
      <table role="presentation" width="440" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;">
        <tr><td style="background:#111827;padding:20px 32px;">
          <span style="color:#ffffff;font-size:18px;font-weight:bold;">${esc(d.company || 'Quantrexa')}</span>
        </td></tr>
        <tr><td style="padding:32px;">
          <h1 style="margin:0 0 8px;font-size:20px;color:#111827;">Invoice ${esc(d.invoiceNumber || '')}</h1>
          <p style="margin:0 0 16px;color:#4b5563;font-size:14px;">Hi ${esc(d.name || 'there')}, your invoice for <strong>${esc(d.amount || '')}</strong> is ready.</p>
          ${d.url ? `<table role="presentation" cellpadding="0" cellspacing="0" width="100%"><tr><td align="center"><a href="${esc(d.url)}" style="display:inline-block;background:#111827;color:#ffffff;text-decoration:none;font-size:14px;font-weight:bold;padding:14px 32px;border-radius:8px;">View Invoice</a></td></tr></table>` : ''}
          <p style="margin:24px 0 0;color:#6b7280;font-size:12px;">Thank you for your business.<br>— ${esc(d.company || 'Quantrexa')}</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`
};
