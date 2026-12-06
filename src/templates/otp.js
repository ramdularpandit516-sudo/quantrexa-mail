const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

module.exports = {
  subject: d => `Your ${d.company || 'Quantrexa'} verification code: ${d.code}`,
  text: d =>
    `Your verification code is: ${d.code}\n\nIt expires in 5 minutes.\nIf you did not request this, you can safely ignore this email.`,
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
          <h1 style="margin:0 0 8px;font-size:20px;color:#111827;">Verify your account</h1>
          <p style="margin:0 0 24px;color:#4b5563;font-size:14px;">Use this code to complete your verification:</p>
          <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:16px;text-align:center;">
            <span style="font-size:32px;font-weight:bold;letter-spacing:8px;color:#111827;">${esc(d.code)}</span>
          </div>
          <p style="margin:24px 0 0;color:#6b7280;font-size:12px;">This code expires in 5 minutes. If you did not request it, ignore this email.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`
};
