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

  let decodedPath;
  try {
    decodedPath = decodeURIComponent(urlPath);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  if (decodedPath.includes('\0')) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  const relPath = decodedPath === '/' ? 'index.html' : decodedPath.replace(/^\/+/, '');
  let filePath = path.resolve(publicDir, relPath);

  if (filePath !== publicDir && !filePath.startsWith(publicDir + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  function serveFile(targetPath, mtimeMs) {
    const ext = path.extname(targetPath).toLowerCase();
    fs.readFile(targetPath, (readErr, data) => {
      if (readErr) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }
      const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream' };
      if (COMPRESSIBLE.has(ext)) {
        headers.Vary = 'Accept-Encoding';
        if (/\bgzip\b/i.test(req.headers['accept-encoding'] || '')) {
          headers['Content-Encoding'] = 'gzip';
          data = gzipped(targetPath, mtimeMs, data);
        }
      }
      res.writeHead(200, headers);
      res.end(data);
    });
  }

  fs.stat(filePath, (statErr, stat) => {
    if (!statErr && stat.isFile()) {
      serveFile(filePath, stat.mtimeMs);
      return;
    }
    const fallbackIndex = path.join(publicDir, 'index.html');
    fs.stat(fallbackIndex, (fbErr, fbStat) => {
      if (fbErr || !fbStat.isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }
      serveFile(fallbackIndex, fbStat.mtimeMs);
    });
  });
});

server.listen(port, host, () => {
  console.log(`Server running at http://localhost:${port}`);
});
