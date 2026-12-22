// Genera los PNG de los iconos a partir de los SVG con Edge sin interfaz. Uso: node tools/iconos.mjs
import { execFileSync } from 'node:child_process';
import { writeFileSync, existsSync, mkdtempSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const EDGE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const tmp = mkdtempSync(join(tmpdir(), 'iconos-'));
const esperar = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
for (const [svg, png, tam] of [['icon.svg', 'icon-192.png', 192], ['icon.svg', 'icon-512.png', 512], ['icon-maskable.svg', 'icon-maskable-512.png', 512], ['icon.svg', 'apple-touch-icon.png', 180]]) {
  const html = join(tmp, png + '.html');
  const fondo = png.startsWith('apple') ? '#14324f' : 'transparent';
  writeFileSync(html, `<!doctype html><html><body style="margin:0;background:${fondo}"><img src="${pathToFileURL(resolve('icons', svg))}" style="display:block;width:${tam}px;height:${tam}px"></body></html>`);
  const out = resolve('icons', png);
  try { execFileSync(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--default-background-color=00000000', `--user-data-dir=${join(tmp, 'perfil-' + png)}`, `--window-size=${tam},${tam}`, `--screenshot=${out}`, pathToFileURL(html).href], { stdio: 'ignore', timeout: 60000 }); } catch { /* Edge devuelve a veces código distinto de 0 */ }
  for (let i = 0; i < 40 && !existsSync(out); i++) esperar(250);
  console.log(png, existsSync(out) ? statSync(out).size : 'NO GENERADO');
}
