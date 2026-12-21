import { createServer } from 'node:http';
import { readFile, stat, access } from 'node:fs/promises';
import { watch } from 'node:fs';
import { resolve, join, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
function option(name, fallback) {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
}
const project = fileURLToPath(new URL('../', import.meta.url));
const directory = option('--root', 'src');
if (!['src', 'dist'].includes(directory)) throw new Error('Server root must be src or dist');
const root = resolve(project, directory);
const port = Number(option('--port', '5173'));
const host = '127.0.0.1';
const liveReload = args.includes('--watch');
const clients = new Set();
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8', '.mjs': 'application/javascript; charset=utf-8',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8'
};

try { await access(join(root, 'index.html')); }
catch { console.error(directory + '/index.html is missing. Run npm run build before preview.'); process.exit(1); }

const server = createServer(async (req, res) => {
  if (!['GET','HEAD'].includes(req.method)) {
    res.writeHead(405, { Allow: 'GET, HEAD' }); return res.end();
  }
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (liveReload && path === '/_dev_reload' && req.method === 'GET') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive'
      });
      res.write(': connected\n\n'); clients.add(res);
      req.on('close', () => clients.delete(res)); return;
    }
    let file = resolve(root, '.' + path);
    if (file !== root && !file.startsWith(root + sep)) {
      res.writeHead(403); return res.end('Forbidden');
    }
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    let body = await readFile(file);
    const ext = extname(file).toLowerCase();
    if (liveReload && ext === '.html') {
      body = Buffer.from(body.toString('utf8').replace('</body>', '<script>new EventSource("/_dev_reload").onmessage=()=>location.reload();</script></body>'));
    }
    res.writeHead(200, {
      'Content-Type': types[ext] || 'application/octet-stream',
      'Content-Length': body.length,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    });
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  }
});
let watcher;
if (liveReload) {
  let timer;
  const changed = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      for (const res of clients) res.write('data: reload\n\n');
      console.log('Source changed — reloading browser.');
    }, 100);
  };
  try { watcher = watch(root, { recursive: true }, changed); }
  catch { watcher = watch(root, changed); }
}
server.listen(port, host, () => {
  console.log('Kivi Media V4 — http://' + host + ':' + port);
  if (liveReload) console.log('Live reload enabled. Edit files in src/.');
  console.log('Press Ctrl+C to stop.');
});
server.on('error', err => {
  console.error(err.message);
  watcher?.close(); process.exit(1);
});
for (const signal of ['SIGINT','SIGTERM']) process.on(signal, () => {
  watcher?.close();
  for (const res of clients) res.end();
  server.close(() => process.exit(0));
});
