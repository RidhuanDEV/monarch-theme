/* global console, process, URL */
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve } from 'node:path';

const distDir = resolve(import.meta.dirname, 'dist');
const indexHtmlPath = join(distDir, 'index.html');
const port = Number.parseInt(process.env.PORT ?? '8080', 10) || 8080;

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

async function isFile(filePath) {
  try {
    const info = await stat(filePath);
    return info.isFile() ? info : null;
  } catch {
    return null;
  }
}

function sendFile(res, filePath, info, method, cacheControl) {
  const ext = extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] ?? 'application/octet-stream';
  res.writeHead(200, {
    'Content-Type': contentType,
    'Content-Length': info.size,
    'Cache-Control': cacheControl,
  });
  if (method === 'HEAD') {
    res.end();
    return;
  }
  createReadStream(filePath).pipe(res);
}

const server = createServer(async (req, res) => {
  const method = req.method ?? 'GET';
  if (method !== 'GET' && method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method Not Allowed');
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  const relativePath = pathname.replace(/^\/+/, '');
  const candidate = relativePath ? resolve(distDir, relativePath) : indexHtmlPath;

  if (candidate !== distDir && !candidate.startsWith(`${distDir}/`)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  const fileInfo = await isFile(candidate);
  if (fileInfo) {
    const cacheControl =
      pathname.startsWith('/assets/')
        ? 'public, max-age=31536000, immutable'
        : pathname === '/' || pathname === '/index.html'
          ? 'no-cache'
          : 'public, max-age=300';
    sendFile(res, candidate, fileInfo, method, cacheControl);
    return;
  }

  if (pathname.startsWith('/assets/') || pathname.startsWith('/r/') || extname(pathname)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }

  const indexInfo = await isFile(indexHtmlPath);
  if (!indexInfo) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Missing dist/index.html');
    return;
  }
  sendFile(res, indexHtmlPath, indexInfo, method, 'no-cache');
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Monarch docs server listening on http://0.0.0.0:${port}`);
});
