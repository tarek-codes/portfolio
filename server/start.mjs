// Production server: serves the built site (dist/) and the API from one Node process. `npm run build && npm start`
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {nodeHandler} from './adapter.mjs';

const dist = path.resolve('dist');
const port = Number(process.env.PORT || 3000);
const types = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2'};

http.createServer((req, res) => {
  if (req.url.startsWith('/api/')) return nodeHandler(req, res);
  let clean = '/';
  try { clean = path.normalize(decodeURIComponent(req.url.split('?')[0])); } catch { /* a malformed %-escape: serve the app instead of crashing */ }
  let file = path.join(dist, clean);
  const missing = !file.startsWith(dist + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory();
  if (missing && path.extname(clean)) { res.statusCode = 404; return void res.end('Not found'); } // a missing file, not a page
  if (missing) file = path.join(dist, 'index.html'); // SPA routes
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self'; frame-src https:; frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'");
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
  if (file.includes(`${path.sep}assets${path.sep}`)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  fs.createReadStream(file).pipe(res);
}).listen(port, () => console.log(`Portfolio on http://localhost:${port}`));
