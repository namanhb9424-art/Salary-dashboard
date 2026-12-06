// One employee's salary slip, opened from the private WhatsApp link.
//   /s/<token>      -> a small page with a Download button
//   /s/<token>/pdf  -> the PDF file itself (downloads)
// The token is unguessable and made by the salary software. It is not listed anywhere,
// so a link only ever opens the one slip it was made for.
const fs = require('fs');
const path = require('path');

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
  'September', 'October', 'November', 'December'];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const PAGE = (body) => `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#0f766e">
<meta property="og:title" content="Salary slip">
<meta property="og:description" content="Tap to download your salary slip.">
<title>Salary slip</title>
<style>
  :root { color-scheme: light dark; }
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 20px;
         background: #f3f6f5; color: #13201c; font: 16px/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  .card { width: 100%; max-width: 400px; background: #fff; border: 1px solid #e1e8e5; border-radius: 18px;
          box-shadow: 0 4px 16px rgba(19,32,28,.08); padding: 28px 24px; text-align: center; }
  .biz { margin: 0; color: #0f766e; font-weight: 700; letter-spacing: .01em; }
  h1 { margin: 6px 0 4px; font-size: 1.35rem; }
  .month { margin: 0 0 22px; color: #5a6b65; }
  .btn { display: block; width: 100%; padding: 15px; border-radius: 12px; background: #0f766e; color: #fff;
         font-weight: 650; text-decoration: none; }
  .btn:focus-visible { outline: 3px solid #0f766e; outline-offset: 3px; }
  .note { margin: 18px 0 0; padding: 12px 14px; border-radius: 12px; background: #fdefd3; color: #7a4a05;
          font-size: .9rem; text-align: left; }
  .small { margin: 14px 0 0; color: #5a6b65; font-size: .82rem; }
  @media (prefers-color-scheme: dark) {
    body { background: #0d1513; color: #e8f0ed; }
    .card { background: #16211e; border-color: #263632; box-shadow: none; }
    .biz { color: #2dd4bf; } .month, .small { color: #93a7a0; }
    .btn { background: #2dd4bf; color: #062622; }
    .note { background: #3a2a0c; color: #fbbf24; }
  }
</style></head><body><main class="card">${body}</main></body></html>`;

function find(token) {
  const root = path.join(process.cwd(), 'slips');
  let months = [];
  try {
    months = fs.readdirSync(root).filter((d) => /^\d{4}-\d{2}$/.test(d)).sort().reverse();
  } catch (e) { /* no slips published yet */ }
  for (const m of months) {
    const file = path.join(root, m, token + '.pdf');
    if (fs.existsSync(file)) {
      let meta = {};
      try { meta = JSON.parse(fs.readFileSync(path.join(root, m, 'meta.json'), 'utf8')); } catch (e) { /* optional */ }
      return { month: m, file, meta };
    }
  }
  return null;
}

module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');

  const token = String((req.query && req.query.t) || '');
  const wantFile = String((req.query && req.query.file) || '') === '1';
  const html = (code, body) => { res.setHeader('Content-Type', 'text/html; charset=utf-8'); return res.status(code).send(PAGE(body)); };
  const gone = () => html(404, '<h1>Link not available</h1><p class="month">This link has expired or is not valid.<br>Please ask your employer to send a new one.</p>');

  if (!/^[a-f0-9]{32}$/.test(token)) return gone();       // also blocks any path tricks like ../
  const hit = find(token);
  if (!hit) return gone();

  if (wantFile) {
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="Salary_Slip_' + hit.month + '.pdf"');
    return res.status(200).send(fs.readFileSync(hit.file));
  }

  const [y, m] = hit.month.split('-');
  const digits = Number(hit.meta.password_digits) || 0;
  const business = hit.meta.business ? '<p class="biz">' + esc(hit.meta.business) + '</p>' : '';
  const note = digits
    ? '<p class="note"><b>The PDF is password protected.</b><br>When it asks for a password, type the last ' + digits +
      ' digits of your registered mobile number.</p>'
    : '';
  return html(200, business + '<h1>Salary slip</h1><p class="month">' + esc(MONTHS[Number(m) - 1] + ' ' + y) + '</p>' +
    '<a class="btn" href="/s/' + token + '/pdf">Download salary slip (PDF)</a>' + note +
    '<p class="small">This link is private. Please do not share it.</p>');
};
