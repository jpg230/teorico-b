// Servidor estático mínimo para abrir la app en local. Uso: node tools/servir.mjs [puerto=8080] [carpeta=.]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };
export function servir(raiz, puerto) {
  const base = path.resolve(raiz);
  const s = http.createServer((q, r) => {
    let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(base, p);
    if (!f.startsWith(base)) { r.writeHead(403); return r.end(); }
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end('No encontrado'); } r.writeHead(200, { 'Content-Type': (T[path.extname(f)] || 'application/octet-stream') + '; charset=utf-8', 'Cache-Control': 'no-cache' }); r.end(d); });
  });
  return new Promise((ok) => s.listen(puerto, '127.0.0.1', () => ok(s)));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) { const p = Number(process.argv[2] || 8080); await servir(process.argv[3] || '.', p); console.log(`Teórico B en http://127.0.0.1:${p}/`); }
