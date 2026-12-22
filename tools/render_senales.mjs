// Renderiza a PNG una hoja de contacto con las señales de un fichero JSON, para comparar con las imágenes del BOE.
// Uso: node tools/render_senales.mjs <entrada.json> <salida.png> [columnas=6] [tamaño=150]
//  entrada.json: lista de señales [{id, svg, ...}] o un fichero de pictogramas {"pic-x": {viewBox, svg}}
//  Usa los pictogramas compartidos de data/senales-pictos.json si existe (y los del propio fichero si es de pictogramas).
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFileSync } from 'node:child_process';
const [, , entrada, salida, colsArg, tamArg] = process.argv;
if (!entrada || !salida) { console.error('Uso: node tools/render_senales.mjs <entrada.json> <salida.png> [columnas] [tamaño]'); process.exit(1); }
const cols = Number(colsArg || 6), tam = Number(tamArg || 150);
const datos = JSON.parse(fs.readFileSync(entrada, 'utf8'));
let pictos = {};
if (fs.existsSync('data/senales-pictos.json')) pictos = JSON.parse(fs.readFileSync('data/senales-pictos.json', 'utf8'));
let items;
if (Array.isArray(datos)) items = datos.map(s => ({ id: s.id, svg: s.svg }));
else { pictos = { ...pictos, ...datos }; items = Object.entries(datos).map(([id, p]) => ({ id, svg: `<svg viewBox="${p.viewBox}" xmlns="http://www.w3.org/2000/svg" style="color:#111"><use href="#${id}" width="100%" height="100%"/></svg>` })); }
const sprite = '<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0"><defs>' + Object.entries(pictos).map(([id, p]) => `<symbol id="${id}" viewBox="${p.viewBox}">${p.svg}</symbol>`).join('') + '</defs></svg>';
const celdas = items.map(s => `<div class="c"><div class="s">${s.svg || '<i>sin dibujo</i>'}</div><b>${s.id}</b></div>`).join('');
const filas = Math.ceil(items.length / cols);
const ancho = cols * (tam + 20) + 20, alto = filas * (tam + 44) + 20;
const html = `<!doctype html><meta charset="utf-8"><style>body{margin:10px;background:#fff;font:13px Arial}.g{display:grid;grid-template-columns:repeat(${cols},${tam + 20}px)}.c{height:${tam + 44}px;text-align:center}.s{width:${tam}px;height:${tam}px;margin:4px auto;display:flex;align-items:center;justify-content:center}.s svg{max-width:${tam}px;max-height:${tam}px;width:100%;height:100%}</style>${sprite}<div class="g">${celdas}</div>`;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'senales-'));
const fhtml = path.join(tmp, 'hoja.html'); fs.writeFileSync(fhtml, html);
const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p => fs.existsSync(p));
const out = path.resolve(salida);
try { fs.rmSync(out, { force: true }); } catch {} // se borra la captura anterior para no devolver una hoja antigua
try { execFileSync(edge, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', `--user-data-dir=${path.join(tmp, 'perfil')}`, `--window-size=${ancho},${alto}`, `--screenshot=${out}`, 'file:///' + fhtml.replace(/\\/g, '/')], { stdio: 'ignore', timeout: 60000 }); } catch {}
const t0 = Date.now();
while (!fs.existsSync(out) && Date.now() - t0 < 30000) { await new Promise(r => setTimeout(r, 300)); }
await new Promise(r => setTimeout(r, 500));
try { fs.rmSync(tmp, { recursive: true, force: true }); } catch {}
if (!fs.existsSync(out)) { console.error('No se generó la captura'); process.exit(1); }
console.log(`OK ${items.length} elementos -> ${out} (${ancho}x${alto})`);
