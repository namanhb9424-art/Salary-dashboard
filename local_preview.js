// Run:  node local_preview.js
// Opens the dashboard on this PC AND on your phone (same Wi-Fi).
// Uses the SAME api/data.js as Vercel.
//
// Use your own access code (recommended once real salary data is published):
//   PowerShell:  $env:DASHBOARD_PASSCODE="my-secret"; node local_preview.js
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const usingDefaultCode = !process.env.DASHBOARD_PASSCODE;
process.env.DASHBOARD_PASSCODE = process.env.DASHBOARD_PASSCODE || 'demo123';
const api = require('./api/data.js');

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  const slip = url.match(/^\/s\/([^/]+)(\/pdf)?$/);          // private slip link, same as on Vercel
  if (slip) {
    req.query = { t: slip[1], file: slip[2] ? '1' : '' };
    res.status = (c) => { res.statusCode = c; return res; };
    res.send = (b) => res.end(b);
    return require('./api/slip.js')(req, res);
  }
  if (url === '/api/data') {
    res.status = (c) => { res.statusCode = c; return res; };
    res.json = (o) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(o)); };
    res.send = (b) => res.end(b);
    return api(req, res);
  }
  const root = path.join(__dirname, 'public');
  const file = path.join(root, url === '/' ? 'index.html' : url);
  if (!file.startsWith(root)) { res.statusCode = 403; return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.statusCode = 404; return res.end('Not found'); }
    res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
    res.end(data);
  });
});

server.on('error', (e) => {
  console.error(e.code === 'EADDRINUSE'
    ? '\nPort ' + PORT + ' is already in use. Close the other window running this, or run with a different port:\n  $env:PORT=3001; node local_preview.js\n'
    : e);
  process.exit(1);
});

// 0.0.0.0 = reachable from other devices on your network (your phone)
server.listen(PORT, '0.0.0.0', () => {
  const ips = [];
  Object.values(os.networkInterfaces()).forEach((list) =>
    (list || []).forEach((i) => { if (i.family === 'IPv4' && !i.internal) ips.push(i.address); }));

  console.log('\n  Dashboard preview is running\n');
  console.log('  On this PC :  http://localhost:' + PORT);
  if (ips.length) {
    console.log('  On your phone (same Wi-Fi), try:');
    ips.forEach((ip) => console.log('                http://' + ip + ':' + PORT));
  } else {
    console.log('  No network address found - connect this PC to Wi-Fi/LAN.');
  }
  console.log('\n  Access code:  ' + process.env.DASHBOARD_PASSCODE);
  if (usingDefaultCode) {
    console.log('  NOTE: this is the public test code. Anyone on your Wi-Fi who knows it can see the');
    console.log('        published salary data. Set your own code before testing with real data.');
  }
  console.log('\n  Phone cannot open it?  Right-click open_firewall.bat -> Run as administrator.\n');
});
