// Genera data/indice.json y la versión y lista de ficheros de sw.js a partir de lo que hay en disco.
// Uso: node tools/construir.mjs     (ejecutar siempre antes de publicar: así la app detecta la versión nueva)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { nn, leer, existe, escribir } from './lib.mjs';

const mapa = leer('data/mapa-contenidos.json'), norma = leer('data/normativa.json');
const preg = [], apartados = [];
for (const b of mapa.bloques) {
  const ft = `data/temario/b${nn(b.n)}.json`, fp = `data/preguntas/b${nn(b.n)}.json`;
  if (existe(ft)) for (const a of leer(ft).apartados) apartados.push([a.id, b.n, a.subtema, a.titulo, a.puntos]);
  if (existe(fp)) for (const q of leer(fp).preguntas) preg.push([q.id, b.n, q.subtema, q.puntos, q.trampa || 0, q.senal || 0, q.dificultad]);
}
const conPreg = new Set(preg.map((q) => q[2])), conApt = new Set(apartados.map((a) => a[2]));
const bloques = mapa.bloques.map((b) => ({ n: b.n, titulo: b.titulo, subtemas: b.subtemas.filter((s) => conPreg.has(s.id) || conApt.has(s.id)) }));

// Alcance: puntos de ampliación (docs/alcance.json) y preguntas por materia oficial (RGCOND, anexo V.B).1)
const alcance = existe('docs/alcance.json') ? leer('docs/alcance.json').ampliacion : {};
const ampliacion = mapa.puntos.filter((p) => alcance[p.id]).map((p) => p.id);
const MATERIAS = ['Normas de tráfico: señales, prioridad y velocidad', 'Accidentes: factores y causas', 'Actitud con los demás usuarios', 'Percepción, decisión y estado del conductor: alcohol, drogas, fatiga, sueño', 'Distancias de seguridad y de frenado', 'Riesgos según el estado de la calzada; túneles', 'La vía: clases y partes', 'Usuarios vulnerables e inexpertos', 'Riesgos de los distintos vehículos y su visibilidad', 'Documentación del conductor y del vehículo', 'Qué hacer en un accidente y primeros auxilios', 'Carga y personas transportadas', 'Precauciones al abandonar el vehículo', 'Mecánica relacionada con la seguridad', 'Cinturón, reposacabezas y sillas infantiles', 'Vehículo y medio ambiente'];
const esencial = existe('docs/esencial.json') ? leer('docs/esencial.json').esencial : [], reparto = existe('docs/reparto-dgt.json') ? leer('docs/reparto-dgt.json') : null;
const matDe = new Map(mapa.puntos.map((p) => [p.id, p.materias || []])), amp = new Set(ampliacion);
const materias = MATERIAS.map((t, i) => [t, preg.filter((q) => q[3].some((p) => !amp.has(p)) && q[3].some((p) => (matDe.get(p) || []).includes(i + 1))).length]);

const FIJOS = ['index.html', 'manifest.webmanifest'], DIRS = ['css', 'js', 'icons', 'data'];
const ficheros = [];
const recorre = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const r = path.posix.join(d, e.name); if (e.isDirectory()) recorre(r); else if (r !== 'data/mapa-contenidos.json' && r !== 'data/indice.json') ficheros.push(r); } };
DIRS.forEach(recorre);
const h = crypto.createHash('sha256');
h.update(JSON.stringify([preg, apartados, bloques, ampliacion, materias, esencial, reparto]));
for (const f of [...FIJOS, ...ficheros].sort()) h.update(f).update(fs.readFileSync(f));
const cuerpoSW = fs.readFileSync('sw.js', 'utf8').replace(/\/\* GENERADO-INICIO \*\/[\s\S]*?\/\* GENERADO-FIN \*\//, '@@');
h.update(cuerpoSW);
const version = VERSION_FECHA() + '-' + h.digest('hex').slice(0, 8);
function VERSION_FECHA() { return norma.verificada.replace(/-/g, '').slice(2); }
escribir('data/indice.json', { version, verificada: norma.verificada, examen: norma.examen, bloques, preg, apartados, ampliacion, materias, esencial, reparto }, true);
const lista = ['./', ...FIJOS, 'data/indice.json', ...ficheros.sort()];
fs.writeFileSync('sw.js', cuerpoSW.replace('@@', () => `/* GENERADO-INICIO */\nconst VERSION = '${version}';\nconst FICHEROS = ${JSON.stringify(lista, null, 2).replace(/"/g, "'")};\n/* GENERADO-FIN */`));
console.log(`Versión ${version}: ${preg.length} preguntas, ${apartados.length} apartados, ${lista.length} ficheros en caché`);
