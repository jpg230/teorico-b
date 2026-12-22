// Aplica una lista de ediciones al mapa y a la normativa de un bloque.
// Uso: node tools/editar_mapa.mjs N ediciones.json
// ediciones.json = {
//   "eliminar": ["p08-002", ...],                         puntos que sobran o que ha absorbido otro
//   "cambiar":  {"p08-001": {"texto":"…","doble":false}}, campos a sustituir (nunca el id)
//   "simples":  ["p08-010", ...],                         puntos que pasan a doble:false
//   "anadir":   [{subtema,tipo,texto,norma,articulo,cifras,doble,materias,nota?}],   el id lo asigna la herramienta
//   "subtemas": [{"id":"b08-s15","titulo":"…"}],          subtemas nuevos o renombrados
//   "cifras":   {"b08.x": {valor,unidad,desc,norma,articulo}},   "quitarCifras": ["b08.y"]
//   "tablas":   {"b08.t": {…}},  "quitarTablas": ["b08.z"]
// }
// Las cifras que se quedan sin ningún punto ni tabla se quitan solas.
import fs from 'node:fs';
const n = String(process.argv[2]).padStart(2, '0');
const e = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
const fm = `_trabajo/mapa/b${n}.json`, fn = `_trabajo/normativa/b${n}.json`, fu = `_trabajo/mapa/_ultimo_id.json`;
const m = JSON.parse(fs.readFileSync(fm, 'utf8')), no = JSON.parse(fs.readFileSync(fn, 'utf8'));
const ult = fs.existsSync(fu) ? JSON.parse(fs.readFileSync(fu, 'utf8')) : {};
const porId = new Map(m.puntos.map((p) => [p.id, p]));
let max = Math.max(ult[n] || 0, ...m.puntos.map((p) => Number(p.id.slice(4))));
const falta = [...(e.eliminar || []), ...(e.simples || []), ...Object.keys(e.cambiar || {})].filter((id) => !porId.has(id));
if (falta.length) { console.error('Ids inexistentes, no se aplica nada:', falta.join(' ')); process.exit(1); }
for (const s of e.subtemas || []) { const y = m.subtemas.find((x) => x.id === s.id); if (y) y.titulo = s.titulo; else m.subtemas.push(s); }
for (const [id, c] of Object.entries(e.cambiar || {})) { delete c.id; Object.assign(porId.get(id), c); }
for (const id of e.simples || []) { const p = porId.get(id); if (p.tipo === 'cifra' || p.tipo === 'excepcion') console.log('aviso: sigue doble por ser', p.tipo, id); else p.doble = false; }
const fuera = new Set(e.eliminar || []);
m.puntos = m.puntos.filter((p) => !fuera.has(p.id));
const nuevos = [];
for (const p of e.anadir || []) { const id = `p${n}-${String(++max).padStart(3, '0')}`; m.puntos.push({ id, subtema: p.subtema, tipo: p.tipo, texto: p.texto, norma: p.norma, articulo: p.articulo, cifras: p.cifras || [], doble: p.tipo === 'cifra' || p.tipo === 'excepcion' ? true : !!p.doble, materias: p.materias || [], nota: p.nota || '' }); nuevos.push(id); }
Object.assign(no.cifras, e.cifras || {}); no.tablas = no.tablas || {}; Object.assign(no.tablas, e.tablas || {});
for (const k of e.quitarCifras || []) delete no.cifras[k];
for (const k of e.quitarTablas || []) delete no.tablas[k];
const enTabla = new Set(Object.values(no.tablas).flatMap((t) => t.filas.flat()).filter((c) => typeof c === 'string' && c[0] === '@').map((c) => c.slice(1)));
const enPunto = new Set(m.puntos.flatMap((p) => p.cifras));
for (const k of Object.keys(no.cifras)) if (!enPunto.has(k) && !enTabla.has(k)) delete no.cifras[k];
const usados = new Set(m.puntos.map((p) => p.subtema)); m.subtemas = m.subtemas.filter((s) => usados.has(s.id));
ult[n] = max; fs.writeFileSync(fu, JSON.stringify(ult));
fs.writeFileSync(fm, JSON.stringify(m, null, 1) + '\n'); fs.writeFileSync(fn, JSON.stringify(no, null, 1) + '\n');
console.log(`b${n}: ${m.puntos.length} puntos (−${fuera.size} +${nuevos.length}), dobles ${m.puntos.filter((p) => p.doble).length}, ${Object.keys(no.cifras).length} cifras. Nuevos: ${nuevos.join(' ') || 'ninguno'}`);
