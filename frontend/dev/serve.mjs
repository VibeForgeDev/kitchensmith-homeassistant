// The dev harness's server: the built bundle with a fake Home Assistant (fake-hass.js), on 127.0.0.1 only.
//   npm run build && npm run dev    then open http://127.0.0.1:5180/frontend/dev/
// Port 5180 by default (KS_DEV_PORT to change); never 5000, 5001, 5055 or 5065, which KitchenSmith itself uses.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const port = Number(process.env.KS_DEV_PORT || 5180);
if ([5000, 5001, 5055, 5065].includes(port)) throw new Error('That port belongs to KitchenSmith.');
const allowed = ['frontend/dev/', 'custom_components/kitchensmith/frontend/', 'frontend/node_modules/'];
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.svg': 'image/svg+xml' };

http
  .createServer((req, res) => {
    let rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '');
    if (rel.endsWith('/')) rel += 'index.html';
    const file = path.resolve(root, rel);
    const relNorm = path.relative(root, file).split(path.sep).join('/');
    if (!file.startsWith(root + path.sep) || !allowed.some((a) => relNorm.startsWith(a)) || !fs.existsSync(file)) {
      res.writeHead(404);
      res.end('not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(file).pipe(res);
  })
  .listen(port, '127.0.0.1', () => console.log('KitchenSmith dev harness: http://127.0.0.1:' + port + '/frontend/dev/'));
