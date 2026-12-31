// Carga perezosa del contenido (/data). Cada fichero se pide una sola vez y se guarda en memoria.

import { st } from './store.js';
import { paquete } from './oficiales.js';

const cache = new Map();
export function json(ruta) {
  if (!cache.has(ruta)) {
    cache.set(ruta, fetch('data/' + ruta).then((r) => {
      if (!r.ok) throw new Error(`No se pudo cargar ${ruta} (${r.status})`);
      return r.json();
    }).catch((e) => { cache.delete(ruta); throw e; }));
  }
  return cache.get(ruta);
}
const nn = (n) => String(n).padStart(2, '0');

// Índice compacto: se carga al arrancar. Da la lista de bloques, subtemas, apartados y preguntas sin su texto.
let IDX = null;
export async function indice() {
  if (IDX) return IDX;
  const b = await json('indice.json');
  const x = { ...b, pregPorId: new Map(), aptPorId: new Map(), aptDePunto: new Map(), pregDePunto: new Map(), subPorId: new Map(), bloquePorN: new Map() };
  for (const bl of b.bloques) { x.bloquePorN.set(bl.n, bl); for (const s of bl.subtemas) x.subPorId.set(s.id, { ...s, bloque: bl.n }); }
  // preg: [id, bloque, subtema, [puntos], trampa, senal, dificultad]
  x.preg = b.preg.map(([id, bloque, subtema, puntos, trampa, senal, dif]) => ({ id, bloque, subtema, puntos, trampa: trampa || null, senal: senal || null, dif }));
  for (const p of x.preg) { x.pregPorId.set(p.id, p); for (const pt of p.puntos) { if (!x.pregDePunto.has(pt)) x.pregDePunto.set(pt, []); x.pregDePunto.get(pt).push(p.id); } }
  // apartados: [id, bloque, subtema, titulo, [puntos]]
  x.apartados = b.apartados.map(([id, bloque, subtema, titulo, puntos]) => ({ id, bloque, subtema, titulo, puntos }));
  x.puntos = [];
  for (const a of x.apartados) { x.aptPorId.set(a.id, a); for (const pt of a.puntos) { x.aptDePunto.set(pt, a.id); x.puntos.push(pt); } }
  // Preguntas de un apartado: las que cubren alguno de sus puntos
  x.pregDeApartado = (id) => { const a = x.aptPorId.get(id); if (!a) return []; const s = new Set(); for (const pt of a.puntos) for (const q of x.pregDePunto.get(pt) || []) s.add(q); return [...s]; };
  x.apartadoDePregunta = (qid) => { const p = x.pregPorId.get(qid); if (!p) return null; for (const pt of p.puntos) { const a = x.aptDePunto.get(pt); if (a) return a; } return null; };
  // Ampliación: detalle que difícilmente se pregunta. Se ve en el temario, pero no entra en test ni en el progreso salvo que se active en Ajustes.
  x.ampliacion = new Set(b.ampliacion || []);
  for (const a of x.apartados) a.ampliacion = a.puntos.length > 0 && a.puntos.every((p) => x.ampliacion.has(p));
  x.pregTodas = x.preg;
  x.conAmpliacion = !!(st().ajustes || {}).ampliacion;
  x.cuenta = (p) => x.conAmpliacion || !x.ampliacion.has(p);
  x.leer = x.apartados.filter((a) => x.conAmpliacion || !a.ampliacion);
  if (!x.conAmpliacion) { x.preg = x.preg.filter((q) => q.puntos.some(x.cuenta)); x.puntos = x.puntos.filter(x.cuenta); }
  // Ruta esencial: lo que más se pregunta. Se estudia primero y es lo que mide «Listo para examen»
  x.esencial = new Set((b.esencial || []).filter(x.cuenta));
  for (const a of x.apartados) { const n = a.puntos.filter((p) => x.esencial.has(p)).length; a.esencial = n >= 4 || (n > 0 && n >= a.puntos.length * 0.4); }
  for (const q of x.pregTodas) q.esencial = q.puntos.some((p) => x.esencial.has(p));
  IDX = x;
  return x;
}

export const normativa = () => json('normativa.json');
export const mapa = () => json('mapa-contenidos.json');
export const temario = (n) => json(`temario/b${nn(n)}.json`);
export const esquemas = () => json('esquemas.json');
export const escenas = () => json('escenas.json');
export const novedades = () => json('novedades.json');

const bancos = new Map();
export async function banco(n) {
  if (!bancos.has(n)) bancos.set(n, json(`preguntas/b${nn(n)}.json`).then((d) => { const m = new Map(); for (const q of d.preguntas || d) m.set(q.id, q); return m; }).catch((err) => { bancos.delete(n); throw err; }));
  return bancos.get(n);
}
// Devuelve las preguntas completas en el orden pedido (ignora ids que ya no existan)
export async function preguntas(ids) {
  const x = await indice();
  const bloques = new Set(ids.map((id) => (x.pregPorId.get(id) || {}).bloque).filter(Boolean));
  const mapas = new Map(); await Promise.all([...bloques].map(async (n) => mapas.set(n, await banco(n))));
  const of = ids.some((id) => id.startsWith('of:')) ? await paquete() : null;
  return ids.map((id) => { if (id.startsWith('of:')) return of ? of.porId.get(id) : null; const p = x.pregPorId.get(id); return p ? mapas.get(p.bloque).get(id) : null; }).filter(Boolean);
}

let SEN = null;
export async function senales() {
  if (SEN) return SEN;
  const [d, pictos] = await Promise.all([json('senales.json'), json('senales-pictos.json').catch(() => ({}))]);
  // Sprite de pictogramas compartidos: se inyecta una vez en el documento
  const sp = document.getElementById('sprite');
  if (sp && !sp.dataset.listo) {
    const simbolos = Object.entries(pictos.simbolos || pictos).map(([id, s]) => typeof s === 'string' ? (s.trim().startsWith('<symbol') ? s : `<symbol id="${id}" viewBox="0 0 100 100">${s}</symbol>`) : `<symbol id="${id}" viewBox="${s.viewBox || '0 0 100 100'}">${s.svg || ''}</symbol>`).join('');
    sp.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute">${simbolos}</svg>`;
    sp.hidden = false; sp.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; sp.dataset.listo = '1';
  }
  const porId = new Map(); for (const s of d.senales) porId.set(s.id, s);
  SEN = { ...d, porId };
  return SEN;
}
export function svgSenal(s) {
  if (!s || !s.svg) return `<div class="sin-dibujo">${s ? s.id : ''}<br>sin dibujo</div>`;
  return s.svg;
}

// Texto completo del temario para el buscador (carga los diez bloques la primera vez)
let TODO = null;
export async function temarioCompleto() {
  if (!TODO) { const x = await indice(); TODO = Promise.all(x.bloques.map((b) => temario(b.n).catch(() => null))).then((l) => l.filter(Boolean)); }
  return TODO;
}
