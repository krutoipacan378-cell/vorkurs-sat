// Раздаёт dist из подпапки, как GitHub Pages: node scripts/serve.mjs [порт]
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist'), BASE = '/vorkurs-sat/';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf' };
export const serve = (port = 5192) => new Promise((ok) => {
  const s = createServer(async (q, r) => {
    const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    try {
      if (!p.startsWith(BASE)) throw 0;
      const f = join(DIST, normalize(p.slice(BASE.length) || 'index.html'));
      if (!f.startsWith(DIST)) throw 0;
      const body = await readFile(f);
      r.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream' }).end(body);
    } catch { r.writeHead(404).end('404'); }
  }).listen(port, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${port}${BASE}`, close: () => s.close() }));
});
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log((await serve(Number(process.argv[2]) || 5192)).url);
