import { createReadStream, readdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createAccountMiddleware } from './accounts.ts';
import { createRoomMiddleware } from './rooms.ts';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const files = new Map(readdirSync(root, { recursive: true, withFileTypes: true }).filter(entry => entry.isFile()).map(entry => {
  const file = join(entry.parentPath, entry.name);
  return ['/' + relative(root, file).split(sep).map(encodeURIComponent).join('/'), file];
}));
const contentTypes = new Map([
  ['.html', 'text/html; charset=utf-8'], ['.js', 'text/javascript; charset=utf-8'], ['.css', 'text/css; charset=utf-8'],
  ['.json', 'application/json'], ['.svg', 'image/svg+xml'], ['.webp', 'image/webp'], ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'], ['.jpeg', 'image/jpeg'], ['.ico', 'image/x-icon'], ['.woff', 'font/woff'], ['.woff2', 'font/woff2'],
]);
const port = Number(process.env.PORT ?? 4173);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT');
const host = process.env.HOST || '0.0.0.0';
const accounts = createAccountMiddleware();
const rooms = createRoomMiddleware();
const server = createServer((req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  void rooms(req, res, () => void accounts.middleware(req, res, () => {
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405).end(); return; }
    const path = req.url?.split('?')[0];
    const file = files.get(path === '/' ? '/index.html' : path ?? '');
    if (!file) { res.writeHead(404).end(); return; }
    res.setHeader('Content-Type', contentTypes.get(extname(file)) ?? 'application/octet-stream');
    if (req.method === 'HEAD') { res.end(); return; }
    const stream = createReadStream(file);
    res.once('close', () => stream.destroy());
    stream.once('error', () => { if (res.headersSent) res.destroy(); else res.writeHead(500).end(); });
    stream.pipe(res);
  }));
});
server.once('close', accounts.close);
server.listen(port, host, () => console.log('Game server listening on port ' + port));
