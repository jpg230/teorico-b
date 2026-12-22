// Convierte el temario escrito en formato compacto (_trabajo/temario/bNN*.txt) en data/temario/bNN.json.
// Uso: node tools/importar_temario.mjs N          (formato en docs/ESPECIFICACION-CONTENIDO.md, apartado 8)
import fs from 'node:fs';
import { BLOQUES, nn, leer, existe, escribir, listar } from './lib.mjs';
const n = Number(process.argv[2]), b = nn(n);
const mapa = leer('data/mapa-contenidos.json'), norma = leer('data/normativa.json');
const punto = new Map(mapa.puntos.map((p) => [p.id, p]));
const subt = new Set(mapa.bloques.find((x) => x.n === n).subtemas.map((s) => s.id));
const errores = [];
const anterior = existe(`data/temario/b${b}.json`) ? leer(`data/temario/b${b}.json`).apartados : [];
const idDe = new Map(anterior.map((a) => [a.subtema + '|' + a.titulo, a.id]));
let ult = Math.max(0, ...anterior.map((a) => Number(a.id.split('-')[1])));
export function ids(txt, donde) {
  const out = [];
  for (const t of txt.split(',').map((x) => x.trim()).filter(Boolean)) {
    if (t.startsWith('ps-')) { out.push(t); continue; }
    const m = t.match(/^(?:p\d\d-)?(\d{3})(?:-(\d{3}))?$/);
    if (!m) { errores.push(`${donde}: punto mal escrito «${t}»`); continue; }
    // Un rango incluye solo los puntos que existen
    for (let i = Number(m[1]); i <= Number(m[2] || m[1]); i++) { const id = `p${b}-${String(i).padStart(3, '0')}`; if (punto.has(id)) out.push(id); else if (!m[2]) errores.push(`${donde}: no existe ${id}`); }
  }
  return out;
}
const apartados = [];
for (const f of listar('_trabajo/temario', new RegExp(`^b${b}.*\\.txt$`))) {
  let a = null, par = [];
  const cierra = () => { if (par.length && a) a.bloques.push({ t: 'p', x: par.join(' ') }); par = []; };
  const pon = (t, x) => { cierra(); a.bloques.push({ t, x }); };
  for (const cruda of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
    const l = cruda.trim(); let m;
    if ((m = l.match(/^## (b\d\d-s\d\d) (.+)$/))) {
      cierra();
      if (!subt.has(m[1])) errores.push(`${f}: subtema inexistente ${m[1]}`);
      a = { id: '', subtema: m[1], titulo: m[2].trim(), articulos: [], puntos: [], cifras: [], bloques: [] };
      const k = a.subtema + '|' + a.titulo; a.id = idDe.get(k) || `t${b}-${nn(++ult)}`; apartados.push(a); continue;
    }
    if (!a) { if (l) errores.push(`${f}: texto antes del primer apartado: ${l.slice(0, 50)}`); continue; }
    if (!l) { cierra(); continue; }
    if ((m = l.match(/^puntos:\s*(.+)$/i))) { a.puntos.push(...ids(m[1], a.titulo)); continue; }
    if ((m = l.match(/^### (.+)$/))) { pon('h', m[1]); continue; }
    if ((m = l.match(/^[-•] (.+)$/))) { cierra(); const u = a.bloques.at(-1); if (u && u.t === 'lista') u.items.push(m[1]); else a.bloques.push({ t: 'lista', items: [m[1]] }); continue; }
    if ((m = l.match(/^!\s*(.+)$/))) { pon('trampa', m[1]); continue; }
    if ((m = l.match(/^>\s*(.+)$/))) { pon('ejemplo', m[1]); continue; }
    if ((m = l.match(/^~\s*(.+)$/))) { pon('aviso', m[1]); continue; }
    if ((m = l.match(/^\[tabla ([\w.]+)\]$/))) { cierra(); if (!norma.tablas[m[1]]) errores.push(`${a.titulo}: tabla inexistente ${m[1]}`); a.bloques.push({ t: 'tabla', ref: m[1] }); continue; }
    if ((m = l.match(/^\[esquema ([\w-]+)(?::\s*(.+))?\]$/))) { cierra(); a.bloques.push({ t: 'esquema', ref: m[1], ...(m[2] ? { desc: m[2] } : {}) }); continue; }
    if ((m = l.match(/^\[senales ([^\]]+)\]$/))) { cierra(); a.bloques.push({ t: 'senales', ids: m[1].split(',').map((x) => x.trim()) }); continue; }
    if (l.startsWith('|')) {
      const c = l.replace(/^\||\|$/g, '').split('|').map((x) => x.trim());
      if (c.every((x) => /^:?-+:?$/.test(x))) continue;
      const u = a.bloques.at(-1);
      if (!par.length && u && u.t === 'tablalibre') { if (c.length !== u.cab.length) errores.push(`${a.titulo}: fila de tabla con ${c.length} celdas`); u.filas.push(c); } else { cierra(); a.bloques.push({ t: 'tablalibre', cab: c, filas: [] }); }
      continue;
    }
    if (/^\[/.test(l) && /\]$/.test(l)) errores.push(`${a.titulo}: marca desconocida ${l}`);
    par.push(l);
  }
  cierra();
}
const ordenSub = [...subt];
for (const a of apartados) {
  const arts = new Set(), ci = new Set();
  for (const id of a.puntos) { const p = punto.get(id); if (!p) { errores.push(`${a.titulo}: no existe ${id}`); continue; } arts.add(p.norma === 'DGT' ? 'Material divulgativo de la DGT' : `${p.norma} ${p.articulo.replace(/^(arts?\. [\d]+(?: bis| ter)?).*$/, '$1')}`); for (const c of p.cifras) ci.add(c); }
  a.articulos = [...arts]; a.cifras = [...ci];
  if (!a.puntos.length) errores.push(`${a.titulo}: sin puntos`);
  if (!a.bloques.length) errores.push(`${a.titulo}: sin texto`);
}
apartados.sort((x, y) => ordenSub.indexOf(x.subtema) - ordenSub.indexOf(y.subtema));
const cuenta = new Map(); for (const a of apartados) for (const p of a.puntos) cuenta.set(p, (cuenta.get(p) || 0) + 1);
const mios = mapa.puntos.filter((p) => p.bloque === n);
const faltan = mios.filter((p) => !cuenta.has(p.id)).map((p) => p.id), rep = [...cuenta].filter(([, c]) => c > 1).map(([p]) => p);
escribir(`data/temario/b${b}.json`, { bloque: n, titulo: BLOQUES[n - 1][1], apartados }, true);
console.log(`b${b}: ${apartados.length} apartados, ${cuenta.size}/${mios.length} puntos`);
if (faltan.length) console.log(`Puntos sin apartado (${faltan.length}): ${faltan.join(' ')}`);
if (rep.length) console.log(`Puntos en más de un apartado: ${rep.join(' ')}`);
if (errores.length) { console.log(`ERRORES (${errores.length}):\n` + errores.slice(0, 60).join('\n')); process.exitCode = 1; }
