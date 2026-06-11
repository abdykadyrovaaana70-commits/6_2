const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

const root = __dirname;
const htmlPath = path.join(root, 'simple-auto-crm.html');
const dataPath = path.join(root, 'simple-crm-data.json');
const port = 8080;
const password = process.env.CRM_PASSWORD || 'redteam2026';
const token = crypto.randomBytes(32).toString('hex');

function isAuthed(req) {
  return (req.headers.cookie || '').includes(`crm_token=${token}`);
}

function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}

function readData() {
  try {
    return JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  } catch {
    return { orders: [], expenses: [], catalog: [], moneyRows: [] };
  }
}

function writeData(data) {
  const safe = {
    orders: Array.isArray(data.orders) ? data.orders : [],
    expenses: Array.isArray(data.expenses) ? data.expenses : [],
    catalog: Array.isArray(data.catalog) ? data.catalog : [],
    moneyRows: Array.isArray(data.moneyRows) ? data.moneyRows : [],
  };
  fs.writeFileSync(dataPath, JSON.stringify(safe, null, 2), 'utf8');
}

const server = http.createServer((req, res) => {
  if (req.url === '/api/me' && req.method === 'GET') {
    json(res, isAuthed(req) ? 200 : 401, { ok: isAuthed(req) });
    return;
  }
  if (req.url === '/api/login' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        const data = JSON.parse(body || '{}');
        if (data.password !== password) return json(res, 401, { ok: false });
        res.writeHead(200, {
          'Content-Type': 'application/json; charset=utf-8',
          'Set-Cookie': `crm_token=${token}; Path=/; SameSite=Lax; HttpOnly`,
          'Cache-Control': 'no-store',
        });
        res.end(JSON.stringify({ ok: true }));
      } catch {
        json(res, 400, { ok: false });
      }
    });
    return;
  }
  if (req.url === '/api/logout' && req.method === 'POST') {
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Set-Cookie': 'crm_token=; Path=/; Max-Age=0; SameSite=Lax; HttpOnly',
    });
    res.end(JSON.stringify({ ok: true }));
    return;
  }
  if (req.url === '/api/data' && req.method === 'GET') {
    if (!isAuthed(req)) return json(res, 401, { ok: false });
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(readData()));
    return;
  }
  if (req.url === '/api/data' && req.method === 'POST') {
    if (!isAuthed(req)) return json(res, 401, { ok: false });
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        writeData(JSON.parse(body || '{}'));
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: true }));
      } catch {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: false }));
      }
    });
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(fs.readFileSync(htmlPath));
});

server.listen(port, '0.0.0.0', () => {
  const ips = Object.values(os.networkInterfaces()).flat()
    .filter(x => x && x.family === 'IPv4' && !x.internal)
    .map(x => x.address);
  console.log(`CRM открыта на этом компьютере: http://localhost:${port}`);
  for (const ip of ips) console.log(`Для телефона в этой Wi-Fi сети: http://${ip}:${port}`);
  console.log(`Пароль: ${password}`);
});
