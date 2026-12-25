// Local preview with video seeking. Usage: node tools/serve.mjs [port]
import { createServer } from 'node:http'; import { createReadStream, statSync } from 'node:fs'; import { resolve, extname, sep } from 'node:path';
const root = resolve(import.meta.dirname, '..'), port = +process.argv[2] || 4321, T = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', mp4: 'video/mp4', webm: 'video/webm', zip: 'application/zip' };
createServer((q, s) => { try {
  let f = resolve(root, '.' + decodeURIComponent(q.url.split(/[?#]/)[0])); if (f !== root && !f.startsWith(root + sep)) throw 0; if (f === root) f += sep + 'index.html';
  const st = statSync(f); if (!st.isFile()) throw 0; const h = { 'Content-Type': T[extname(f).slice(1)] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' }, m = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range || '');
  let a = 0, b = st.size - 1; if (m) { a = +m[1]; if (m[2]) b = Math.min(b, +m[2]); if (a > b) { s.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return s.end(); } h['Content-Range'] = `bytes ${a}-${b}/${st.size}`; }
  h['Content-Length'] = b - a + 1; s.writeHead(m ? 206 : 200, h); if (q.method === 'HEAD') return s.end(); const r = createReadStream(f, { start: a, end: b }); r.pipe(s); s.on('close', () => r.destroy());
} catch { s.writeHead(404, { 'Content-Type': 'text/plain' }); s.end('Not found'); } }).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}/`));
