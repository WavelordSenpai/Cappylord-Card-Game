const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;

app.use(express.text({ type: '*/*' }));

// Route Netlify function locally so Wave Buddy backend works if GROQ_API_KEY is configured
app.all('/.netlify/functions/groq-chat', async (req, res) => {
  try {
    const fn = require('./netlify/functions/groq-chat');
    const result = await fn.handler({
      httpMethod: req.method,
      headers: req.headers,
      body: typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {}),
    });
    if (result.headers) {
      Object.entries(result.headers).forEach(([k, v]) => res.setHeader(k, v));
    }
    res.status(result.statusCode || 200).send(result.body || '');
  } catch (err) {
    res.status(500).json({ error: err.message || 'Function error' });
  }
});

app.post('/api/admin-verify', (req, res) => {
  const expected = process.env.ADMIN_PIN;
  if (!expected) return res.status(503).json({ ok: false, error: 'ADMIN_PIN not configured' });
  let body = {};
  try { body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}); } catch { body = {}; }
  const ok = typeof body.pin === 'string' && body.pin.length > 0 && body.pin === expected;
  return res.status(ok ? 200 : 401).json({ ok });
});

// Prevent exposing server/config internals while serving static web assets
app.use((req, res, next) => {
  const p = req.path.toLowerCase();
  if (
    p === '/server.js' ||
    p === '/package.json' ||
    p === '/package-lock.json' ||
    p === '/capacitor.config.js' ||
    p.startsWith('/netlify') ||
    p.startsWith('/overlay') ||
    p.startsWith('/node_modules')
  ) {
    return res.status(404).send('Not found');
  }
  next();
});

app.use(express.static(ROOT, { dotfiles: 'ignore' }));

app.use((req, res, next) => {
  if (req.method !== 'GET') return next();
  res.sendFile(path.join(ROOT, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`CAPPYLORD server running at http://0.0.0.0:${PORT}`);
});
