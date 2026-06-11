/**
 * GovAI Suite — Production Server
 * ─────────────────────────────────
 * Run: node server.js
 * URL: http://localhost:3001
 */

const http  = require('http');
const https = require('https');
const fs    = require('fs');
const path  = require('path');

const PORT    = process.env.PORT || 3001;
const API_KEY = process.env.ANTHROPIC_API_KEY || '';

// ── Rate limiting ──────────────────────────────────────────────────────────
// Per IP: max 5 queries per 24 hours across all tools combined
// This keeps costs predictable: worst case ~100 IPs * 5 queries * $0.05 = $25/day
const RATE_LIMIT   = 5;          // max requests per window
const RATE_WINDOW  = 24 * 60 * 60 * 1000; // 24 hours in ms
const MAX_BODY     = 64 * 1024;  // 64KB max request body
const rateLimitMap = new Map();

function getClientIP(req) {
  return (req.headers['x-forwarded-for'] || '').split(',')[0].trim()
      || req.socket.remoteAddress
      || 'unknown';
}

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  
  if (!entry || now - entry.windowStart > RATE_WINDOW) {
    rateLimitMap.set(ip, { count: 1, windowStart: now });
    return { allowed: true, remaining: RATE_LIMIT - 1 };
  }
  
  if (entry.count >= RATE_LIMIT) {
    const resetIn = Math.ceil((entry.windowStart + RATE_WINDOW - now) / 3600000);
    return { allowed: false, remaining: 0, resetIn };
  }
  
  entry.count++;
  return { allowed: true, remaining: RATE_LIMIT - entry.count };
}

// Clean up stale entries every hour
setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of rateLimitMap.entries()) {
    if (now - entry.windowStart > RATE_WINDOW) rateLimitMap.delete(ip);
  }
}, 3600000);

// ── Helpers ────────────────────────────────────────────────────────────────
function setCORS(res, origin) {
  const allowed = [
    `http://localhost:${PORT}`,
    `http://127.0.0.1:${PORT}`,
    'https://govai-suite.onrender.com',
    process.env.ALLOWED_ORIGIN || ''
  ].filter(Boolean);
  const isAllowed = allowed.includes(origin) || !origin;
  res.setHeader('Access-Control-Allow-Origin', isAllowed ? (origin || '*') : '');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('Content-Security-Policy',
    "default-src 'self'; " +
    "script-src 'self' 'unsafe-inline'; " +
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
    "font-src 'self' https://fonts.gstatic.com; " +
    "img-src 'self' data:; " +
    "connect-src 'self'; " +
    "frame-ancestors 'none';"
  );
}

function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

// Whitelist of allowed filenames — ONLY these can ever be served
const ALLOWED_FILES = new Set([
  'index.html', 'studio.html', 'navigator.html',
  'script.js', 'styles.css', 'background.js'
]);

function serveFile(res, filePath, contentType) {
  // Security: ensure path is within __dirname and filename is whitelisted
  const resolved = path.resolve(filePath);
  const base = path.resolve(__dirname);
  const filename = path.basename(resolved);
  
  if (!resolved.startsWith(base) || !ALLOWED_FILES.has(filename)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('403 Forbidden');
    return;
  }
  
  try {
    const content = fs.readFileSync(resolved);
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('404 Not Found');
  }
}

// ── Anthropic proxy ────────────────────────────────────────────────────────
function callAnthropic(body, cb) {
  // Validate it's a legitimate messages request
  if (!body.messages || !Array.isArray(body.messages) || !body.model) {
    return cb(new Error('Invalid request structure'), null);
  }
  // Enforce safe max_tokens
  body.max_tokens = Math.min(body.max_tokens || 1500, 4000);
  
  const postData = JSON.stringify(body);
  const req = https.request({
    hostname: 'api.anthropic.com',
    path: '/v1/messages',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData),
      'x-api-key': API_KEY,
      'anthropic-version': '2023-06-01',
    }
  }, (res) => {
    let data = '';
    res.on('data', c => { data += c; });
    res.on('end', () => {
      try {
        const parsed = JSON.parse(data);
        if (res.statusCode !== 200) {
          cb(new Error(`Anthropic ${res.statusCode}: ${parsed.error?.message || 'API error'}`), null);
        } else {
          cb(null, parsed);
        }
      } catch(e) {
        cb(new Error('Response parse error'), null);
      }
    });
  });
  req.on('error', cb);
  req.setTimeout(90000, () => { req.destroy(); cb(new Error('Request timed out')); });
  req.write(postData);
  req.end();
}

// ── Read body with size limit ──────────────────────────────────────────────
function readBody(req, cb) {
  let body = '';
  let size = 0;
  req.on('data', chunk => {
    size += chunk.length;
    if (size > MAX_BODY) {
      req.destroy();
      cb(new Error('Request too large'), null);
      return;
    }
    body += chunk;
  });
  req.on('end', () => {
    try { cb(null, JSON.parse(body)); }
    catch(e) { cb(new Error('Invalid JSON'), null); }
  });
}

// ── API endpoint handler ───────────────────────────────────────────────────
function handleAPIRequest(req, res, toolName) {
  if (!API_KEY || API_KEY.length < 20) {
    return json(res, 401, { error: 'API key not configured. Add ANTHROPIC_API_KEY to your environment variables.' });
  }

  const ip = getClientIP(req);
  const limit = checkRateLimit(ip);
  
  if (!limit.allowed) {
    res.setHeader('Retry-After', String(limit.resetIn * 3600));
    return json(res, 429, { 
      error: `You've used your ${RATE_LIMIT} free queries for today. This limit keeps the platform free to use. Your quota resets in ${limit.resetIn} hour${limit.resetIn !== 1 ? 's' : ''} — come back then to continue exploring.`,
      resetIn: limit.resetIn,
      limitReached: true
    });
  }

  readBody(req, (err, body) => {
    if (err) return json(res, 400, { error: err.message });
    
    console.log(`[${new Date().toLocaleTimeString()}] ${toolName} query from ${ip} (${limit.remaining} remaining today)`);
    
    callAnthropic(body, (err, result) => {
      if (err) {
        console.error(`[${new Date().toLocaleTimeString()}] API error: ${err.message}`);
        return json(res, 500, { error: err.message });
      }
      json(res, 200, { text: result?.content?.[0]?.text || '' });
    });
  });
}

// ── Request router ─────────────────────────────────────────────────────────
const server = http.createServer((req, res) => {
  const origin = req.headers.origin || '';
  setCORS(res, origin);
  
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  const url = req.url.split('?')[0];

  // Static files
  const staticRoutes = {
    '/':               ['index.html',     'text/html; charset=utf-8'],
    '/index.html':     ['index.html',     'text/html; charset=utf-8'],
    '/studio':         ['studio.html',    'text/html; charset=utf-8'],
    '/studio.html':    ['studio.html',    'text/html; charset=utf-8'],
    '/navigator':      ['navigator.html', 'text/html; charset=utf-8'],
    '/navigator.html': ['navigator.html', 'text/html; charset=utf-8'],
    '/script.js':      ['script.js',      'application/javascript'],
    '/styles.css':     ['styles.css',     'text/css'],
    '/background.js':  ['background.js',  'application/javascript'],
  };

  if (req.method === 'GET' && staticRoutes[url]) {
    const [file, type] = staticRoutes[url];
    return serveFile(res, path.join(__dirname, file), type);
  }

  // Health check
  if (req.method === 'GET' && url === '/health') {
    return json(res, 200, {
      status: 'ok',
      rateLimit: `${RATE_LIMIT} queries per IP per 24h`,
      apiConfigured: API_KEY.length > 20,
      activeIPs: rateLimitMap.size,
    });
  }

  // API endpoints
  if (req.method === 'POST' && url === '/api/navigate') {
    return handleAPIRequest(req, res, 'Navigator');
  }
  if (req.method === 'POST' && url === '/api/studio') {
    return handleAPIRequest(req, res, 'Studio');
  }

  // 404 — do not fall through to index.html for unknown paths
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end('<html><body style="font-family:sans-serif;background:#060d0b;color:#f2ece6;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;"><div style="text-align:center"><h1 style="color:#c4a976;font-size:3rem;margin:0">404</h1><p>Page not found. <a href="/" style="color:#c4a976">Return home</a></p></div></body></html>');
});

server.listen(PORT, () => {
  console.log('');
  console.log('  ╔══════════════════════════════════════════════════╗');
  console.log('  ║         GovAI Suite — Production Server          ║');
  console.log('  ╚══════════════════════════════════════════════════╝');
  console.log('');
  console.log(`  URL:      http://localhost:${PORT}`);
  console.log(`  Studio:   http://localhost:${PORT}/studio`);
  console.log(`  Navigator: http://localhost:${PORT}/navigator`);
  console.log(`  Health:   http://localhost:${PORT}/health`);
  console.log('');
  console.log(`  Rate limit: ${RATE_LIMIT} queries per IP per 24 hours`);
  if (!API_KEY || API_KEY.length < 20) {
    console.log('  ⚠  Set ANTHROPIC_API_KEY environment variable');
  } else {
    console.log('  ✓  API key configured');
  }
  console.log('  Press Ctrl+C to stop');
  console.log('');
});

server.on('error', err => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n  Port ${PORT} in use. Stop the existing server first.\n`);
  } else {
    console.error('\n  Server error:', err.message, '\n');
  }
  process.exit(1);
});
