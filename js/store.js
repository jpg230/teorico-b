// Persistencia en localStorage con esquema versionado y migraciones.
// Una actualización de la app nunca borra el progreso: si el esquema guardado es más antiguo se migra;
// si es más nuevo (se abrió una versión vieja de la app) se conserva tal cual y se trabaja con lo conocido.

const CLAVE = 'teorico-b:progreso';
const CLAVE_COPIA = 'teorico-b:copia-seguridad';
export const ESQUEMA = 2;

function nuevoEstado() {
  return {
    v: ESQUEMA,
    creado: Date.now(),
    modificado: Date.now(),
    dispositivo: Math.random().toString(36).slice(2, 10),
    sesion: 0,                 // contador de sesiones de test (cada test o simulacro es una sesión)
    preg: {},                  // qid -> { n, ok, ko, pri (ts primera respuesta), ult (ts última), bien (última respuesta correcta), racha, paso y prox (repaso con calendario) }
    fallos: {},                // qid -> { desde, aciertos (0|1), sesion (última sesión en que se acertó), ts }
    leidos: {},                // id de apartado -> ts
    senales: {},               // id de señal -> { ok, ko, ult }
    cifras: {},                // id de cifra -> { ok, ko, racha, ult }
    simulacros: [],            // { id, ts, total, fallos, sinResponder, apto, segundos, porBloque, detalle:[{q, r, d}] }
    simulacroEnCurso: null,    // { id, inicio, preguntas:[qid], respuestas:[idx|null], dudosas:[bool], restante (s), actual }
    actividad: {},             // 'AAAA-MM-DD' -> { preg, ok, leidos, sim }
    plan: { fechaExamen: null, ts: 0 },
    reportes: [],              // { id, tipo:'pregunta'|'apartado'|'senal', ref, nota, ts }
    ajustes: { tema: 'auto', ts: 0 },
  };
}

// Migraciones: cada función recibe el estado en la versión N y lo deja en la N+1. No se borra nada.
const MIGRACIONES = {
  1: (e) => { // v1 -> v2: se añaden estadísticas de señales y el campo sinResponder de los simulacros
    e.senales = e.senales || {};
    for (const s of e.simulacros || []) if (s.sinResponder === undefined) s.sinResponder = 0;
    e.v = 2; return e;
  },
};

function migrar(e) {
  if (!e || typeof e !== 'object') return nuevoEstado();
  let v = Number(e.v) || 1;
  while (v < ESQUEMA && MIGRACIONES[v]) { e = MIGRACIONES[v](e); v = Number(e.v) || v + 1; }
  // Completa campos que falten sin tocar los existentes
  const base = nuevoEstado();
  for (const k of Object.keys(base)) if (e[k] === undefined || e[k] === null && k !== 'simulacroEnCurso') e[k] = base[k];
  if (!e.plan || typeof e.plan !== 'object') e.plan = base.plan;
  if (!e.ajustes || typeof e.ajustes !== 'object') e.ajustes = base.ajustes;
  return e;
}

let estado = null;
let pendiente = null;
let visto = null;   // lo último que esta ventana leyó o escribió: si en el disco hay otra cosa, la escribió otra ventana
let sinSitio = false;
const oyentes = new Set();

export function cargar() {
  if (estado) return estado;
  let bruto = null;
  try { bruto = localStorage.getItem(CLAVE); } catch { /* sin almacenamiento */ }
  visto = bruto;
  if (bruto) {
    try {
      const e = JSON.parse(bruto);
      if ((Number(e.v) || 1) < ESQUEMA) { try { localStorage.setItem(CLAVE_COPIA, bruto); } catch { /* sin espacio */ } }
      estado = migrar(e);
    } catch {
      // Datos ilegibles: se guardan aparte para no perderlos y se empieza un estado nuevo
      try { localStorage.setItem(CLAVE_COPIA + ':ilegible', bruto); } catch { /* nada */ }
      estado = nuevoEstado();
    }
  } else estado = nuevoEstado();
  return estado;
}

export function guardar(inmediato = false) {
  if (!estado) return;
  estado.modificado = Date.now();
  const escribe = () => {
    pendiente = null;
    juntarOtraVentana();
    const t = JSON.stringify(estado);
    try { localStorage.setItem(CLAVE, t); visto = t; sinSitio = false; } catch (err) {
      console.warn('No se pudo guardar', err);
      if (!sinSitio && typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('progreso-sin-guardar'));
      sinSitio = true;
    }
  };
  if (inmediato) { if (pendiente) clearTimeout(pendiente); escribe(); }
  else if (!pendiente) pendiente = setTimeout(escribe, 250);
  for (const f of oyentes) { try { f(estado); } catch { /* nada */ } }
}
// La app puede estar abierta dos veces (instalada y en el navegador). Antes de escribir se junta lo que haya guardado la otra, para no pisarlo.
function juntarOtraVentana() {
  let b = null; try { b = localStorage.getItem(CLAVE); } catch { return; }
  if (!b || b === visto) return;
  visto = b;
  try {
    const o = JSON.parse(b);
    if ((o.borrado || 0) > (estado.borrado || 0)) { const n = migrar(o); for (const k of Object.keys(estado)) delete estado[k]; Object.assign(estado, n); } // en la otra se borró todo a propósito
    else if ((o.borrado || 0) === (estado.borrado || 0)) fundir(o);
  } catch { /* lo guardado no se entiende: manda lo que hay en memoria */ }
}
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (ev) => { if (ev.key === CLAVE && estado) juntarOtraVentana(); });
  window.addEventListener('pagehide', () => { if (pendiente) guardar(true); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && pendiente) guardar(true); });
}

export const st = () => cargar();
export function alCambiar(f) { oyentes.add(f); return () => oyentes.delete(f); }

// ---------- Fechas y actividad ----------
export function hoy(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function act(dia = hoy()) {
  const e = cargar();
  if (!e.actividad[dia]) e.actividad[dia] = { preg: 0, ok: 0, leidos: 0, sim: 0 };
  return e.actividad[dia];
}
export function racha() {
  const e = cargar();
  let n = 0; const d = new Date();
  const activo = (k) => { const a = e.actividad[k]; return a && (a.preg > 0 || a.leidos > 0 || a.sim > 0); };
  if (!activo(hoy(d))) d.setDate(d.getDate() - 1); // hoy aún no cuenta en contra
  while (activo(hoy(d))) { n++; d.setDate(d.getDate() - 1); }
  let mejor = 0, run = 0, prev = null;
  for (const k of Object.keys(e.actividad).sort()) {
    if (!activo(k)) continue;
    const t = new Date(k + 'T12:00:00').getTime();
    run = prev !== null && Math.round((t - prev) / 86400000) === 1 ? run + 1 : 1;
    prev = t; if (run > mejor) mejor = run;
  }
  return { dias: n, mejor: Math.max(mejor, n), hoyActivo: activo(hoy()) };
}

// ---------- Sesiones y respuestas ----------
export function nuevaSesion() { const e = cargar(); e.sesion = (e.sesion || 0) + 1; guardar(); return e.sesion; }

// Repaso con calendario: lo que se ha fallado alguna vez vuelve a salir a los 3, 7, 16, 35 y 75 días de haberlo recuperado
const DIA = 86400000;
export const PASOS = [3, 7, 16, 35, 75];
const PROGRESO_ANTIGUO = 3 * DIA; // respuestas anteriores a esta función, que no guardaban la fecha
export const finDeDia = (d = Date.now()) => new Date(d).setHours(23, 59, 59, 999); // «hoy» es hasta medianoche, igual en los contadores y en el test
export function tocaRepaso(qid, e = cargar()) { // ts en que toca repasarla, o null
  const p = e.preg[qid];
  if (!p || !p.bien || e.fallos[qid]) return null;
  if (p.prox) return p.prox;
  return p.ko > 0 && p.paso === undefined ? p.ult + PROGRESO_ANTIGUO : null;
}

// Registra una respuesta. Devuelve { entraEnFallos, saleDeFallos }
export function registrarRespuesta(qid, correcta, sesion) {
  const e = cargar(); const ahora = Date.now();
  const tocaba = tocaRepaso(qid, e);
  const p = e.preg[qid] || (e.preg[qid] = { n: 0, ok: 0, ko: 0, pri: ahora, ult: 0, bien: false, racha: 0 });
  if (!p.pri) p.pri = ahora;
  p.n++; p.ult = ahora; p.bien = !!correcta;
  if (correcta) { p.ok++; p.racha = (p.racha || 0) + 1; } else { p.ko++; p.racha = 0; }
  const a = act(); a.preg++; if (correcta) a.ok++;
  const r = { entraEnFallos: false, saleDeFallos: false };
  const f = e.fallos[qid];
  if (!correcta) {
    // Toda pregunta fallada entra en el banco; si ya estaba, el contador vuelve a cero
    if (!f) r.entraEnFallos = true;
    e.fallos[qid] = { desde: f ? f.desde : ahora, aciertos: 0, sesion: null, ts: ahora };
    p.paso = 0; delete p.prox;
  } else if (f) {
    // Sale del banco al acertarla dos veces seguidas en sesiones distintas
    if (f.sesion !== sesion) { f.aciertos = (f.aciertos || 0) + 1; f.sesion = sesion; f.ts = ahora; }
    if (f.aciertos >= 2) { delete e.fallos[qid]; r.saleDeFallos = true; p.paso = 0; p.prox = ahora + PASOS[0] * DIA; }
  } else if (tocaba && tocaba <= finDeDia(ahora)) { // acertada cuando tocaba: el siguiente repaso se aleja
    p.paso = (p.paso || 0) + 1; r.repaso = PASOS[p.paso] || 0;
    if (r.repaso) p.prox = ahora + r.repaso * DIA; else delete p.prox;
  } else if (tocaba && !p.prox) { p.paso = p.paso || 0; p.prox = tocaba; }
  guardar();
  return r;
}

export function marcarLeido(id, leido = true) {
  const e = cargar();
  if (leido) { if (!e.leidos[id]) { e.leidos[id] = Date.now(); act().leidos++; } }
  else delete e.leidos[id];
  guardar();
}

export function registrarSenal(id, correcta) {
  const e = cargar(); const s = e.senales[id] || (e.senales[id] = { ok: 0, ko: 0, ult: 0 });
  if (correcta) s.ok++; else s.ko++; s.ult = Date.now(); guardar();
}

export function registrarCifra(id, correcta) {
  const e = cargar(); const c = e.cifras[id] || (e.cifras[id] = { ok: 0, ko: 0, racha: 0, ult: 0 });
  if (correcta) { c.ok++; c.racha++; } else { c.ko++; c.racha = 0; } c.ult = Date.now(); guardar();
}

export function guardarSimulacro(sim) {
  const e = cargar();
  e.simulacros.push(sim); act().sim++;
  // Se conserva el detalle de los 40 últimos; de los anteriores, solo el resumen
  e.simulacros.slice(0, Math.max(0, e.simulacros.length - 40)).forEach((s) => { delete s.detalle; });
  e.simulacroEnCurso = null;
  guardar(true);
}

export function anadirReporte(tipo, ref, nota) {
  const e = cargar();
  e.reportes.push({ id: `${e.dispositivo}-${Date.now().toString(36)}`, tipo, ref, nota: String(nota || '').slice(0, 2000), ts: Date.now() });
  guardar(true);
}
export function borrarReporte(id) { const e = cargar(); e.reportes = e.reportes.filter((r) => r.id !== id); guardar(true); }

// ---------- Traspaso entre dispositivos ----------
export function exportar() { const e = cargar(); return JSON.parse(JSON.stringify({ ...e, exportado: Date.now(), app: 'teorico-b' })); }

async function comprimir(texto) {
  if (typeof CompressionStream === 'undefined') return null;
  const flujo = new Blob([texto]).stream().pipeThrough(new CompressionStream('gzip'));
  return new Uint8Array(await new Response(flujo).arrayBuffer());
}
async function descomprimir(bytes) {
  if (typeof DecompressionStream === 'undefined') throw new Error('este móvil no puede leer códigos. Usa «Exportar archivo» e «Importar archivo»');
  const flujo = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return await new Response(flujo).text();
}
const aB64 = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const deB64 = (t) => { const s = atob(t.replace(/-/g, '+').replace(/_/g, '/')); const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; };

// Código de texto copiable: "TB1." + gzip en base64 (o "TB0." + JSON en base64 si no hay compresión)
export async function exportarCodigo() {
  const texto = JSON.stringify(exportar());
  const z = await comprimir(texto).catch(() => null);
  if (z) return 'TB1.' + aB64(z);
  return 'TB0.' + aB64(new TextEncoder().encode(texto));
}
export async function leerCodigo(codigo) {
  const c = String(codigo || '').replace(/\s+/g, '');
  if (c.startsWith('TB1.')) return JSON.parse(await descomprimir(deB64(c.slice(4))));
  if (c.startsWith('TB0.')) return JSON.parse(new TextDecoder().decode(deB64(c.slice(4))));
  if (c.startsWith('{')) return JSON.parse(codigo);
  throw new Error('El código no tiene un formato reconocido');
}

// Fusiona un progreso importado con el existente: no lo pisa; en cada dato se queda con el más reciente.
export function fusionar(otroBruto) {
  if (!otroBruto || typeof otroBruto !== 'object' || (otroBruto.app && otroBruto.app !== 'teorico-b')) throw new Error('El archivo no es un progreso de Teórico B');
  cargar(); const res = fundir(JSON.parse(JSON.stringify(otroBruto)));
  estado.sesion++; // sesión nueva: los aciertos tras importar cuentan como otra sesión
  guardar(true);
  return res;
}
function fundir(bruto) {
  const o = migrar(bruto), e = estado;
  // Un archivo estropeado o manipulado no debe colar tipos raros
  const nu = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0), obj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  for (const k of ['preg', 'fallos', 'leidos', 'senales', 'cifras', 'actividad']) if (!obj(o[k])) o[k] = {};
  for (const k of ['preg', 'fallos', 'senales', 'cifras', 'actividad']) for (const [id, v] of Object.entries(o[k])) if (!obj(v)) delete o[k][id];
  o.simulacros = (Array.isArray(o.simulacros) ? o.simulacros : []).filter((s) => obj(s) && typeof s.id === 'string').map((s) => ({ ...s, ts: nu(s.ts), total: nu(s.total), fallos: nu(s.fallos), sinResponder: nu(s.sinResponder), segundos: nu(s.segundos), apto: !!s.apto }));
  o.reportes = (Array.isArray(o.reportes) ? o.reportes : []).filter((r) => obj(r) && typeof r.id === 'string');
  if (!obj(o.simulacroEnCurso) || !Array.isArray(o.simulacroEnCurso.preguntas) || !Array.isArray(o.simulacroEnCurso.respuestas) || !Array.isArray(o.simulacroEnCurso.dudosas)) o.simulacroEnCurso = null;
  const res = { preguntas: 0, fallos: 0, leidos: 0, simulacros: 0, reportes: 0 };
  for (const [q, p] of Object.entries(o.preg || {})) {
    const m = e.preg[q];
    const pri = Math.min(p.pri || p.ult || Infinity, m ? (m.pri || m.ult || Infinity) : Infinity);
    if (!m || (p.ult || 0) > (m.ult || 0)) { e.preg[q] = p; res.preguntas++; }
    if (isFinite(pri)) e.preg[q].pri = pri;
  }
  // Banco de fallos: manda el estado del dispositivo donde la pregunta se respondió más recientemente
  const qs = new Set([...Object.keys(e.fallos), ...Object.keys(o.fallos || {})]);
  for (const q of qs) {
    const mio = e.fallos[q], suyo = (o.fallos || {})[q];
    const tMio = Math.max(mio ? mio.ts || 0 : 0, 0), tSuyo = Math.max(suyo ? suyo.ts || 0 : 0, 0);
    const ultMio = (cargar().preg[q] || {}).ult || 0;
    if (suyo && !mio) { if ((o.preg[q] || {}).ult >= ultMio || !ultMio) { e.fallos[q] = { ...suyo, sesion: null }; res.fallos++; } }
    else if (suyo && mio) { if (tSuyo > tMio) { e.fallos[q] = { ...suyo, sesion: null }; res.fallos++; } }
    else if (mio && !suyo) { const su = o.preg[q]; if (su && su.bien && su.ko > 0 && su.paso !== undefined && (su.ult || 0) > tMio) { delete e.fallos[q]; res.fallos++; } }
  }
  for (const [a, t] of Object.entries(o.leidos || {})) { if (!e.leidos[a]) res.leidos++; e.leidos[a] = Math.max(e.leidos[a] || 0, t || 0); }
  for (const [s, v] of Object.entries(o.senales || {})) { const m = e.senales[s]; if (!m || (v.ult || 0) > (m.ult || 0)) e.senales[s] = v; }
  for (const [s, v] of Object.entries(o.cifras || {})) { const m = e.cifras[s]; if (!m || (v.ult || 0) > (m.ult || 0)) e.cifras[s] = v; }
  const ids = new Set(e.simulacros.map((s) => s.id));
  for (const s of o.simulacros || []) if (!ids.has(s.id)) { e.simulacros.push(s); res.simulacros++; }
  e.simulacros.sort((a, b) => a.ts - b.ts);
  const idr = new Set(e.reportes.map((r) => r.id));
  for (const r of o.reportes || []) if (!idr.has(r.id)) { e.reportes.push(r); res.reportes++; }
  for (const [d, a] of Object.entries(o.actividad || {})) {
    const m = e.actividad[d];
    e.actividad[d] = m ? { preg: Math.max(m.preg || 0, a.preg || 0), ok: Math.max(m.ok || 0, a.ok || 0), leidos: Math.max(m.leidos || 0, a.leidos || 0), sim: Math.max(m.sim || 0, a.sim || 0) } : a;
  }
  if ((o.plan && o.plan.ts || 0) > (e.plan.ts || 0)) e.plan = o.plan;
  if ((o.ajustes && o.ajustes.ts || 0) > (e.ajustes.ts || 0)) e.ajustes = o.ajustes;
  if (!e.simulacroEnCurso && o.simulacroEnCurso) e.simulacroEnCurso = { ...o.simulacroEnCurso, activo: false };
  if (e.simulacroEnCurso && e.simulacros.some((s) => s.id === e.simulacroEnCurso.id)) e.simulacroEnCurso = null; // ya se entregó
  e.sesion = Math.max(e.sesion || 0, o.sesion || 0);
  e.creado = Math.min(e.creado || Date.now(), o.creado || Date.now());
  return res;
}

export function borrarTodo() {
  try { const b = localStorage.getItem(CLAVE); if (b) localStorage.setItem(CLAVE_COPIA, b); localStorage.removeItem(CLAVE); } catch { /* nada */ }
  estado = nuevoEstado(); estado.borrado = Date.now(); guardar(true);
}
