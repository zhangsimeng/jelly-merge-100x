const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

// Text assets shrink 3-5x with gzip (combo-vfx.js: 880 KB -> 250 KB), which matters on mobile data.
// Compressed bodies are cached per file and rebuilt when the file's mtime changes.
const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.json', '.svg']);
const gzipCache = new Map();

function gzipped(filePath, mtimeMs, data) {
  const hit = gzipCache.get(filePath);
  if (hit && hit.mtimeMs === mtimeMs) return hit.body;
  const body = zlib.gzipSync(data, { level: 9 });
  gzipCache.set(filePath, { mtimeMs, body });
  return body;
}

const publicDir = path.join(__dirname, 'public');
const port = Number(process.env.PORT) || 8080;
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

const MIME = {
  '.woff': 'font/woff',
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('ok');
    return;
  }

  const safePath = path.normalize(urlPath === '/' ? '/index.html' : urlPath).replace(/^(\.\.[/\\])+/, '');
  let filePath = path.join(publicDir, safePath);

  if (!filePath.startsWith(publicDir)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (statErr, stat) => {
    if (statErr || !stat.isFile()) {
      filePath = path.join(publicDir, 'index.html');
    }
    const ext = path.extname(filePath).toLowerCase();
    fs.readFile(filePath, (readErr, data) => {
      if (readErr) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }
      const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream' };
      if (COMPRESSIBLE.has(ext)) {
        headers.Vary = 'Accept-Encoding';
        if (/\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
          const mtimeMs = statErr || !stat.isFile() ? fs.statSync(filePath).mtimeMs : stat.mtimeMs;
          headers['Content-Encoding'] = 'gzip';
          data = gzipped(filePath, mtimeMs, data);
        }
      }
      res.writeHead(200, headers);
      res.end(data);
    });
  });
});

server.listen(port, host, () => {
  console.log(`Server running at http://localhost:${port}`);
});
