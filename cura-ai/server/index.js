require('dotenv').config();
const express   = require('express');
const cors      = require('cors');
const helmet    = require('helmet');
const rateLimit = require('express-rate-limit');
const path      = require('path');

const app  = express();
const PORT = process.env.PORT || 3001;
const isProd = process.env.NODE_ENV === 'production';

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json({ limit: '25mb' }));
app.use('/api/', rateLimit({ windowMs: 60000, max: 60, message: { error: 'Too many requests.' } }));

app.use('/api/analyze',      require('./routes/analyze'));
app.use('/api/chat',         require('./routes/chat'));
app.use('/api/prices',       require('./routes/prices'));
app.use('/api/interactions', require('./routes/interactions'));
app.use('/api/share',        require('./routes/share'));

app.get('/api/health', (_, res) => res.json({ ok: true, app: 'Cura AI', env: process.env.NODE_ENV }));

// ── Serve built React app in production ──────────────
if (isProd) {
  const clientDist = path.join(__dirname, '../client/dist');
  app.use(express.static(clientDist));
  app.get('*', (req, res) => {
    // Don't intercept API routes
    if (req.path.startsWith('/api')) return res.status(404).json({ error: 'Not found' });
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// ── Global error handler ─────────────────────────────
app.use((err, req, res, next) => {
  console.error('[error]', err.message);
  res.status(500).json({ error: err.message || 'Server error. Please try again.' });
});

process.on('unhandledRejection', (reason) => {
  console.error('[unhandledRejection]', reason);
});

app.listen(PORT, '0.0.0.0', () => {
  if (!isProd) {
    const { networkInterfaces } = require('os');
    const nets = networkInterfaces();
    let localIP = 'localhost';
    for (const name of Object.keys(nets)) {
      for (const net of nets[name]) {
        if (net.family === 'IPv4' && !net.internal) { localIP = net.address; break; }
      }
    }
    console.log('\n  ╔══════════════════════════════════╗');
    console.log('  ║   🩺  Cura AI  —  Dev Server     ║');
    console.log('  ╚══════════════════════════════════╝');
    console.log(`\n  PC:    http://localhost:${PORT}`);
    console.log(`  Phone: http://${localIP}:${PORT}`);
    console.log(`\n  Groq:  ${process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== 'your_groq_api_key_here' ? '✅ Ready' : '❌ Missing — add to .env'}\n`);
  } else {
    console.log(`🩺 Cura AI running on port ${PORT}`);
    console.log(`Groq: ${process.env.GROQ_API_KEY ? '✅' : '❌ missing'}`);
  }
});
