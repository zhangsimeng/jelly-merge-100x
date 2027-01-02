const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

// Text assets shrink 3-5x with gzip; cache compressed bodies per file and rebuild on mtime change.
const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.json', '.svg']);
const gzipCache = new Map();

function gzipped(filePath, mtimeMs, data) {
  const hit = gzipCache.get(filePath);
  if (hit && hit.mtimeMs === mtimeMs) return hit.body;
  try {
    const body = zlib.gzipSync(data, { level: 9 });
    gzipCache.set(filePath, { mtimeMs, body });
    return body;
  } catch {
    return null;
  }
}

function acceptsGzip(header) {
  if (!header) return false;
  for (const part of String(header).split(',')) {
    const [encRaw, ...params] = part.split(';');
    if (encRaw.trim().toLowerCase() !== 'gzip') continue;
    let q = 1;
    for (const p of params) {
      const [k, v] = p.split('=');
      if (k && k.trim().toLowerCase() === 'q') {
        const parsed = Number((v || '').trim());
        q = Number.isFinite(parsed) ? parsed : 0;
      }
    }
    if (q > 0) return true;
  }
  return false;
}

function sendText(res, status, text, isHead, extraHeaders = {}) {
  const body = Buffer.from(text, 'utf8');
  res.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': body.length,
    ...extraHeaders
  });
  if (isHead) res.end();
  else res.end(body);
}

const publicDir = path.join(__dirname, 'public');
const port = Number(process.env.PORT) || 8080;
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

const MIME = {
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

const STATIC_EXTS = new Set([
  '.js', '.mjs', '.css', '.woff', '.woff2', '.ttf', '.otf',
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.avif', '.svg',
  '.json', '.ico', '.map', '.txt', '.wasm'
]);

const server = http.createServer((req, res) => {
  const method = (req.method || 'GET').toUpperCase();
  const isHead = method === 'HEAD';
  if (method !== 'GET' && !isHead) {
    sendText(res, 405, 'Method Not Allowed', false, { Allow: 'GET, HEAD' });
    return;
  }

  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath === '/healthz') {
    sendText(res, 200, 'ok', isHead);
    return;
  }

  let decodedPath;
  try {
    decodedPath = decodeURIComponent(urlPath);
  } catch {
    sendText(res, 400, 'Bad Request', isHead);
    return;
  }

  if (decodedPath.includes('\0')) {
    sendText(res, 400, 'Bad Request', isHead);
    return;
  }

  const relPath = decodedPath === '/' ? 'index.html' : decodedPath.replace(/^\/+/, '');
  let filePath = path.resolve(publicDir, relPath);

  if (filePath !== publicDir && !filePath.startsWith(publicDir + path.sep)) {
    sendText(res, 403, 'Forbidden', isHead);
    return;
  }

  function serveFile(targetPath, mtimeMs) {
    const ext = path.extname(targetPath).toLowerCase();
    fs.readFile(targetPath, (readErr, data) => {
      if (readErr) {
        sendText(res, 404, 'Not Found', isHead);
        return;
      }
      const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream' };
      let payload = data;
      if (COMPRESSIBLE.has(ext)) {
        headers.Vary = 'Accept-Encoding';
        if (acceptsGzip(req.headers['accept-encoding'])) {
          const compressed = gzipped(targetPath, mtimeMs, data);
          if (compressed) {
            headers['Content-Encoding'] = 'gzip';
            payload = compressed;
          }
        }
      }
      headers['Content-Length'] = payload.length;
      res.writeHead(200, headers);
      if (isHead) res.end();
      else res.end(payload);
    });
  }

  fs.stat(filePath, (statErr, stat) => {
    if (!statErr && stat.isFile()) {
      serveFile(filePath, stat.mtimeMs);
      return;
    }
    const reqExt = path.extname(decodedPath).toLowerCase();
    if (reqExt !== '' || STATIC_EXTS.has(reqExt)) {
      sendText(res, 404, 'Not Found', isHead);
      return;
    }
    const fallbackIndex = path.join(publicDir, 'index.html');
    fs.stat(fallbackIndex, (fbErr, fbStat) => {
      if (fbErr || !fbStat.isFile()) {
        sendText(res, 404, 'Not Found', isHead);
        return;
      }
      serveFile(fallbackIndex, fbStat.mtimeMs);
    });
  });
});

server.listen(port, host, () => {
  console.log(`Server running at http://localhost:${port}`);
});
