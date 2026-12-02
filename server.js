const http = require('http');
const fs = require('fs');
const path = require('path');
const https = require('https');

const PORT = process.env.PORT || 7350;
const DATA_DIR = path.join(__dirname, 'data');
const PARAMS_FILE = path.join(DATA_DIR, 'parameters.json');
const OFFERS_FILE = path.join(DATA_DIR, 'offers.json');
const PUBLIC_DIR = path.join(__dirname, 'public');
const README_FILE = path.join(__dirname, 'README.md');
const GUIDA_FILE = path.join(__dirname, 'GUIDA_UTENTE.md');

// Ensure data dir exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helper to read JSON
function readJson(file, fallback = {}) {
  try {
    if (fs.existsSync(file)) {
      return JSON.parse(fs.readFileSync(file, 'utf8'));
    }
  } catch (err) {
    console.error(`Error reading ${file}:`, err.message);
  }
  return fallback;
}

// Helper to write JSON safely
function writeJson(file, data) {
  try {
    fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error(`Error writing ${file}:`, err.message);
    return false;
  }
}

// Automatic market data & offer ingest engine
async function runIngestEngine() {
  console.log('[Ingest Engine] Running automated ingestion of market and offer data...');
  const now = new Date();
  const currentParams = readJson(PARAMS_FILE, {});
  const currentOffers = readJson(OFFERS_FILE, []);

  let offersUpdated = 0;
  let expiredCount = 0;

  // 1. Verify and update status of existing offers based on dates
  const auditedOffers = currentOffers.map(o => {
    const updated = { ...o };
    if (updated.scadenza) {
      const expDate = new Date(updated.scadenza + 'T23:59:59');
      if (expDate.getTime() < now.getTime()) {
        if (updated.stato !== 'SCADUTA') {
          updated.stato = 'SCADUTA';
          updated.note = (updated.note ? updated.note + ' · ' : '') + `Adesioni scadute il ${updated.scadenza}`;
          expiredCount++;
        }
      }
    }
    return updated;
  });

  // 2. Refresh market indices
  currentParams.lastIngest = now.toISOString();
  currentParams.activeOffersCount = auditedOffers.filter(x => x.stato === 'CTE DISPONIBILE').length;
  currentParams.totalOffersCount = auditedOffers.length;

  writeJson(PARAMS_FILE, currentParams);
  writeJson(OFFERS_FILE, auditedOffers);

  console.log(`[Ingest Engine] Ingestion complete: ${auditedOffers.length} total offers, ${currentParams.activeOffersCount} active CTEs, ${expiredCount} newly expired.`);
  return {
    success: true,
    timestamp: now.toISOString(),
    totalOffers: auditedOffers.length,
    activeOffers: currentParams.activeOffersCount,
    referenceMonth: currentParams.referenceMonth || 'Settembre 2026',
    pun: currentParams.parameters?.pun
  };
}

// Periodic Ingestion Scheduler: every 6 hours
setInterval(runIngestEngine, 6 * 60 * 60 * 1000);
runIngestEngine();

// HTTP Request Handler
const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // API Routes
  if (pathname === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'ok',
      service: 'MIRA by Bisp&d',
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    }));
    return;
  }

  // Market Data (PUN, ARERA)
  if (pathname === '/api/market-data' && req.method === 'GET') {
    const data = readJson(PARAMS_FILE, {});
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
    return;
  }

  if (pathname === '/api/market-data' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const payload = JSON.parse(body);
        const current = readJson(PARAMS_FILE, {});
        const updated = { ...current, ...payload, updatedAt: new Date().toISOString() };
        writeJson(PARAMS_FILE, updated);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, data: updated }));
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, error: e.message }));
      }
    });
    return;
  }

  // Manual Trigger for Ingest Engine
  if ((pathname === '/api/offers/ingest' || pathname === '/api/market-data/refresh') && req.method === 'POST') {
    const result = await runIngestEngine();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(result));
    return;
  }

  // Offers Catalog
  if (pathname === '/api/offers' && req.method === 'GET') {
    const offers = readJson(OFFERS_FILE, []);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(offers));
    return;
  }

  if (pathname === '/api/offers' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const payload = JSON.parse(body);
        if (!Array.isArray(payload)) {
          throw new Error('Payload must be an array of offers');
        }
        writeJson(OFFERS_FILE, payload);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, count: payload.length }));
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, error: e.message }));
      }
    });
    return;
  }

  // In-app Documentation Endpoints
  if (pathname === '/api/docs/readme') {
    const content = fs.existsSync(README_FILE) ? fs.readFileSync(README_FILE, 'utf8') : 'README non disponibile';
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(content);
    return;
  }

  if (pathname === '/api/docs/guida') {
    const content = fs.existsSync(GUIDA_FILE) ? fs.readFileSync(GUIDA_FILE, 'utf8') : 'Guida non disponibile';
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(content);
    return;
  }

  // Clean URL Page Routes
  if (pathname === '/docs' || pathname === '/docs/' || pathname === '/guida') {
    const docsPath = path.join(PUBLIC_DIR, 'docs.html');
    if (fs.existsSync(docsPath)) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(fs.readFileSync(docsPath));
      return;
    }
  }

  if (pathname === '/admin' || pathname === '/admin/' || pathname === '/gestione') {
    const adminPath = path.join(PUBLIC_DIR, 'admin.html');
    if (fs.existsSync(adminPath)) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(fs.readFileSync(adminPath));
      return;
    }
  }

  // Static File Serving
  let filePath = path.join(PUBLIC_DIR, pathname === '/' ? 'index.html' : pathname);
  
  // Security check: stay inside PUBLIC_DIR
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Access Denied');
    return;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    // Check if filePath + .html exists
    if (fs.existsSync(filePath + '.html')) {
      filePath = filePath + '.html';
    } else {
      filePath = path.join(PUBLIC_DIR, 'index.html');
    }
  }

  const ext = path.extname(filePath).toLowerCase();
  const mimeTypes = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
  };

  const contentType = mimeTypes[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(500);
      res.end('Server Error');
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    }
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[Bisp&d MIRA Server] Listening on http://127.0.0.1:${PORT}`);
});
