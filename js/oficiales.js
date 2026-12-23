// Paquete de exámenes oficiales: archivo que cada persona carga en su dispositivo. No se publica con la app.
// Formato: { app:'teorico-b-oficiales', origen, fecha, tests:[{ id, titulo, preguntas:[{ enunciado, opciones[2-4], correcta, bloque(1-10), puntos?, imagen?(data:image), explicacion?, norma?, aviso? }] }] }
const BD = 'teorico-b', ALMACEN = 'paquetes', CLAVE = 'oficiales';
export const MINIMO_REPARTO = 90; // con menos preguntas contadas, el reparto por temas no es fiable

function abrir() {
  return new Promise((ok, mal) => {
    const r = indexedDB.open(BD, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(ALMACEN);
    r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error);
  });
}
async function operar(modo, f) {
  const bd = await abrir();
  try { return await new Promise((ok, mal) => { const t = bd.transaction(ALMACEN, modo), r = f(t.objectStore(ALMACEN)); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => mal(t.error); }); } finally { bd.close(); }
}

let PAQ; // undefined: sin leer; null: no hay
const preparar = (p) => { if (!p) return null; const porId = new Map(); for (const t of p.tests) t.preguntas.forEach((q, i) => { q.id = `of:${t.id}:${i + 1}`; q.oficial = true; porId.set(q.id, q); }); return { ...p, porId }; };
export async function paquete() {
  if (PAQ === undefined) { try { PAQ = preparar(await operar('readonly', (a) => a.get(CLAVE))); } catch { PAQ = null; } }
  return PAQ;
}

export function validar(p) {
  if (!p || p.app !== 'teorico-b-oficiales' || !Array.isArray(p.tests) || !p.tests.length) throw new Error('no es un archivo de exámenes oficiales de esta app');
  const ids = new Set();
  for (const t of p.tests) {
    if (!/^[\w-]+$/.test(t.id || '') || ids.has(t.id) || !Array.isArray(t.preguntas) || !t.preguntas.length) throw new Error(`test «${t.titulo || t.id || '?'}» incompleto o repetido`);
    ids.add(t.id);
    t.preguntas.forEach((q, i) => {
      const bien = typeof q.enunciado === 'string' && q.enunciado && Array.isArray(q.opciones) && q.opciones.length >= 2 && q.opciones.length <= 4 && q.opciones.every((o) => typeof o === 'string' && o)
        && Number.isInteger(q.correcta) && q.correcta >= 0 && q.correcta < q.opciones.length && Number.isInteger(q.bloque) && q.bloque >= 1 && q.bloque <= 10 && (!q.imagen || /^data:image\//.test(q.imagen));
      if (!bien) throw new Error(`pregunta ${i + 1} de «${t.titulo || t.id}» mal formada`);
    });
  }
  return p;
}
export async function guardarPaquete(p) { validar(p); await operar('readwrite', (a) => a.put(JSON.parse(JSON.stringify(p)), CLAVE)); PAQ = undefined; return paquete(); }
export async function quitarPaquete() { await operar('readwrite', (a) => a.delete(CLAVE)); PAQ = null; }

// Cuántas preguntas oficiales hay de cada bloque: en los exámenes cargados o, si no hay, en el recuento que trae la app
export async function reparto(x) {
  const p = await paquete();
  if (!p) { const r = x && x.reparto; return r ? { n: new Map(Object.entries(r.bloques).map(([k, v]) => [Number(k), v])), total: r.total, tests: r.tests, fiable: true } : null; }
  const n = new Map(); for (const q of p.porId.values()) n.set(q.bloque, (n.get(q.bloque) || 0) + 1);
  return { n, total: p.porId.size, tests: p.tests.length, fiable: p.porId.size >= MINIMO_REPARTO };
}
