// Funde los mapas y cifras por bloque (_trabajo/mapa, _trabajo/normativa) y el catálogo de señales (_trabajo/senales)
// en data/mapa-contenidos.json, data/normativa.json y data/senales.json.
// Uso: node tools/fusionar_mapa.mjs
// Se puede repetir mientras el mapa esté en revisión. Una vez publicados, los ficheros de /data son la fuente única
// (normativa.json es el único sitio donde vive cada cifra) y se editan allí directamente.
import { BLOQUES, VERIFICADA, EXAMEN, nn, leer, existe, escribir, listar } from './lib.mjs';

const mapa = { version: 1, bloques: [], puntos: [] };
const normativa = { verificada: VERIFICADA, examen: EXAMEN, normas: existe('_trabajo/normas.json') ? leer('_trabajo/normas.json') : [], cifras: {}, tablas: {} };
const ids = new Set();
for (const [n, titulo] of BLOQUES) {
  const fm = `_trabajo/mapa/b${nn(n)}.json`, fn = `_trabajo/normativa/b${nn(n)}.json`;
  if (!existe(fm)) { console.log(`b${nn(n)}: sin mapa todavía`); mapa.bloques.push({ n, id: `b${nn(n)}`, titulo, subtemas: [] }); continue; }
  const m = leer(fm), no = existe(fn) ? leer(fn) : { cifras: {}, tablas: {} };
  const usados = new Set(m.puntos.map((p) => p.subtema));
  mapa.bloques.push({ n, id: `b${nn(n)}`, titulo, subtemas: m.subtemas.filter((s) => usados.has(s.id)) });
  for (const p of m.puntos) {
    if (ids.has(p.id)) throw new Error('Id de punto repetido: ' + p.id);
    ids.add(p.id);
    const q = { id: p.id, bloque: n, subtema: p.subtema, tipo: p.tipo, texto: p.texto, norma: p.norma, articulo: p.articulo, cifras: p.cifras || [], doble: !!p.doble, materias: p.materias || [] };
    if (p.nota) q.nota = p.nota;
    mapa.puntos.push(q);
  }
  for (const [k, v] of Object.entries(no.cifras || {})) { if (normativa.cifras[k]) throw new Error('Cifra repetida: ' + k); normativa.cifras[k] = v; }
  for (const [k, v] of Object.entries(no.tablas || {})) { if (normativa.tablas[k]) throw new Error('Tabla repetida: ' + k); normativa.tablas[k] = v; }
  console.log(`b${nn(n)}: ${m.puntos.length} puntos, ${Object.keys(no.cifras || {}).length} cifras, ${Object.keys(no.tablas || {}).length} tablas`);
}

// ----- Señales: catálogo y un punto del mapa por señal (bloque 3) -----
const FAMILIAS = [
  ['peligro', 'Advertencia de peligro'], ['prioridad', 'Prioridad'], ['prohibicion-entrada', 'Prohibición de entrada'], ['restriccion-paso', 'Restricción de paso'],
  ['prohibicion', 'Otras de prohibición o restricción'], ['obligacion', 'Obligación'], ['fin', 'Fin de prohibición, restricción u obligación'], ['indicacion', 'Indicaciones generales'],
  ['carriles', 'Carriles'], ['servicio', 'Servicio'], ['presenalizacion', 'Preseñalización'], ['direccion', 'Dirección'], ['identificacion', 'Identificación de carreteras'],
  ['localizacion', 'Localización'], ['confirmacion', 'Confirmación'], ['poblado', 'Uso específico en poblado'], ['paneles', 'Paneles complementarios'], ['otras', 'Otras señales'],
];
const senales = { version: 1, familias: [], senales: [] };
const b3 = mapa.bloques.find((b) => b.n === 3);
let nsub = b3.subtemas.reduce((m, s) => Math.max(m, Number(s.id.split('-s')[1])), 0);
const subFija = existe('_trabajo/senales/_subtemas.json') ? leer('_trabajo/senales/_subtemas.json') : {};
const vistos = new Set();
for (const [fam, titulo] of FAMILIAS) {
  const f = `_trabajo/senales/${fam}.json`;
  if (!existe(f)) continue;
  const lista = leer(f).filter((s) => s && s.id);
  if (!lista.length) continue;
  // El subtema de cada familia se fija la primera vez y no cambia (ids estables)
  if (!subFija[fam]) { nsub = Math.max(nsub, ...Object.values(subFija).map((s) => Number(s.split('-s')[1])), 0) + 1; subFija[fam] = `b03-s${nn(nsub)}`; }
  senales.familias.push({ id: fam, titulo, subtema: subFija[fam] });
  b3.subtemas.push({ id: subFija[fam], titulo: `Catálogo: señales de ${titulo.toLowerCase()}` });
  for (const s of lista) {
    if (vistos.has(s.id)) { console.log('  señal repetida, se ignora la segunda:', s.id); continue; }
    vistos.add(s.id);
    senales.senales.push({ id: s.id, familia: fam, nombre: s.nombre, significado: s.significado, nueva: s.nueva || false, svg: s.fidelidad === 'baja' ? null : (s.svg || null), fidelidad: s.fidelidad || (s.svg ? 'media' : 'baja'), ...(s.nota ? { nota: s.nota } : {}) });
    mapa.puntos.push({ id: `ps-${s.id}`, bloque: 3, subtema: subFija[fam], tipo: 'senal', texto: `Señal ${s.id}, «${s.nombre}»: ${s.significado}`, norma: 'RGC', articulo: 'anexo I (catálogo de señales verticales)', cifras: [], doble: false, materias: [1], senal: s.id });
  }
  console.log(`señales ${fam}: ${lista.length}`);
}
if (senales.senales.length) { escribir('_trabajo/senales/_subtemas.json', subFija); escribir('data/senales.json', senales, true); }
escribir('data/mapa-contenidos.json', mapa);
escribir('data/normativa.json', normativa);
console.log(`TOTAL: ${mapa.puntos.length} puntos (${senales.senales.length} son señales), ${Object.keys(normativa.cifras).length} cifras, ${Object.keys(normativa.tablas).length} tablas`);
