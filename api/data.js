// Serves data/payroll.json only when the correct access code is sent.
// The JSON lives in /data (NOT in /public), so it cannot be downloaded without the code.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const expected = process.env.DASHBOARD_PASSCODE;
  if (!expected) {
    return res.status(500).json({ error: 'DASHBOARD_PASSCODE is not set in Vercel settings' });
  }

  const given = req.headers['x-access-code'] || '';
  if (!crypto.timingSafeEqual(sha(given), sha(expected))) {
    await new Promise((r) => setTimeout(r, 600));          // makes guessing the code slow
    return res.status(401).json({ error: 'Wrong access code' });
  }

  try {
    const file = path.join(process.cwd(), 'data', 'payroll.json');
    const body = fs.readFileSync(file, 'utf8');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.status(200).send(body);
  } catch (err) {
    return res.status(404).json({ error: 'No data published yet' });
  }
};
