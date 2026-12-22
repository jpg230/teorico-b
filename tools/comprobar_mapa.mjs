// Comprueba un fichero de trabajo del mapa y su fichero de normativa.
// Uso: node tools/comprobar_mapa.mjs 4        (bloque 4 -> _trabajo/mapa/b04.json y _trabajo/normativa/b04.json)
import fs from 'node:fs';
const n = String(process.argv[2]).padStart(2, '0');
const errores = [];
let mapa, norm;
try { mapa = JSON.parse(fs.readFileSync(`_trabajo/mapa/b${n}.json`, 'utf8')); } catch (e) { console.error('JSON del mapa no válido:', e.message); process.exit(1); }
try { norm = JSON.parse(fs.readFileSync(`_trabajo/normativa/b${n}.json`, 'utf8')); } catch (e) { console.error('JSON de normativa no válido:', e.message); process.exit(1); }
const TIPOS = ['regla', 'cifra', 'excepcion', 'definicion', 'prioridad', 'prohibicion', 'obligacion', 'pauta'];
const NORMAS = ['LSV', 'RGC', 'RGCOND', 'RGV', 'ITV', 'LRCSCVM', 'RSO', 'AUXILIO', 'ZBE', 'CP', 'DGT'];
const subs = new Set((mapa.subtemas || []).map(s => s.id));
if (mapa.bloque !== Number(n)) errores.push('campo bloque incorrecto');
for (const s of mapa.subtemas || []) if (!new RegExp(`^b${n}-s\\d\\d$`).test(s.id) || !s.titulo) errores.push('subtema mal formado: ' + JSON.stringify(s));
const ids = new Set(); const usados = new Set();
for (const p of mapa.puntos || []) {
  if (!new RegExp(`^p${n}-\\d{3}$`).test(p.id || '')) errores.push('id mal formado: ' + p.id);
  if (ids.has(p.id)) errores.push('id repetido: ' + p.id); ids.add(p.id);
  if (!subs.has(p.subtema)) errores.push(p.id + ': subtema inexistente ' + p.subtema);
  if (!TIPOS.includes(p.tipo)) errores.push(p.id + ': tipo no válido ' + p.tipo);
  if (!p.texto || p.texto.length < 25) errores.push(p.id + ': texto vacío o demasiado corto');
  if (!NORMAS.includes(p.norma)) errores.push(p.id + ': norma no válida ' + p.norma);
  if (!p.articulo) errores.push(p.id + ': falta articulo');
  if (!Array.isArray(p.cifras)) errores.push(p.id + ': cifras debe ser lista');
  for (const c of p.cifras || []) { usados.add(c); if (!norm.cifras || !norm.cifras[c]) errores.push(p.id + ': cifra no definida en normativa: ' + c); }
  if (typeof p.doble !== 'boolean') errores.push(p.id + ': falta doble (true/false)');
  if ((p.tipo === 'cifra' || p.tipo === 'excepcion') && p.doble !== true) errores.push(p.id + ': cifra o excepción debe llevar doble:true');
  if (p.tipo === 'cifra' && !(p.cifras || []).length) errores.push(p.id + ': tipo cifra sin claves en cifras');
  if (!Array.isArray(p.materias) || !p.materias.length || p.materias.some(m => !(m >= 1 && m <= 16))) errores.push(p.id + ': materias (1..16) obligatorio');
}
for (const [k, c] of Object.entries(norm.cifras || {})) {
  if (!k.startsWith(`b${n}.`)) errores.push('clave de cifra sin prefijo del bloque: ' + k);
  if (c.valor === undefined || c.valor === '' || !c.desc || !c.norma || !c.articulo || c.unidad === undefined) errores.push('cifra incompleta: ' + k);
  if (!usados.has(k) && !JSON.stringify(norm.tablas || {}).includes('"@' + k + '"')) errores.push('aviso: cifra sin punto ni tabla que la use: ' + k);
}
for (const [k, t] of Object.entries(norm.tablas || {})) {
  if (!k.startsWith(`b${n}.`)) errores.push('clave de tabla sin prefijo del bloque: ' + k);
  if (!t.titulo || !Array.isArray(t.columnas) || !Array.isArray(t.filas)) errores.push('tabla incompleta: ' + k);
  for (const f of t.filas || []) { if (f.length !== t.columnas.length) errores.push(`tabla ${k}: fila con ${f.length} celdas y ${t.columnas.length} columnas`); for (const c of f) if (typeof c === 'string' && c.startsWith('@') && !norm.cifras[c.slice(1)]) errores.push(`tabla ${k}: referencia inexistente ${c}`); }
}
const porTipo = {}; for (const p of mapa.puntos) porTipo[p.tipo] = (porTipo[p.tipo] || 0) + 1;
console.log(`Bloque ${n}: ${mapa.subtemas.length} subtemas, ${mapa.puntos.length} puntos`, porTipo, `| ${Object.keys(norm.cifras || {}).length} cifras, ${Object.keys(norm.tablas || {}).length} tablas`);
if (errores.length) { console.log('ERRORES (' + errores.length + '):\n' + errores.slice(0, 80).join('\n')); process.exit(1); } else console.log('OK');
