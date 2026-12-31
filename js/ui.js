// Utilidades de interfaz: constructor de DOM, formato, avisos, modal e iconos.

export function h(tag, attrs, ...hijos) {
  const el = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  for (const c of hijos.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

// Añade o sustituye hijos admitiendo listas y saltándose los vacíos (append y replaceChildren los pintarían como texto)
const limpios = (l) => l.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false);
export const pon = (el, ...hijos) => el.replaceChildren(...limpios(hijos));
export const anade = (el, ...hijos) => el.append(...limpios(hijos));

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Texto con **negrita** y *cursiva* -> HTML seguro
export function md(s) {
  return esc(s).replace(/\[\[(t\d\d-\d\d)\|(.+?)\]\]/g, '<a class="ref" href="#/temario/$1" data-apt="$1">$2</a>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[\s(«"])\*([^*\n]+?)\*(?=[\s).,;:»"]|$)/g, '$1<em>$2</em>');
}
export const sinMarcas = (s) => String(s ?? '').replace(/\[\[[\w-]+\|(.+?)\]\]/g, '$1').replace(/\*\*/g, '');

// Número a la española: 3.500 · 0,25
export function num(n, dec) {
  if (typeof n !== 'number' || !isFinite(n)) return String(n ?? '');
  let s = dec === undefined ? String(n) : n.toFixed(dec);
  let [ent, fr] = s.split('.');
  const neg = ent.startsWith('-'); if (neg) ent = ent.slice(1);
  if (ent.length > 4 || (ent.length === 4 && false)) ent = ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  else if (ent.length === 4) ent = ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (neg ? '−' : '') + ent + (fr ? ',' + fr : '');
}
export const pct = (a, b) => (b > 0 ? Math.round((100 * a) / b) : 0);

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export function fecha(v, corta = false) {
  const d = typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(v + 'T12:00:00') : new Date(v);
  if (isNaN(d)) return '';
  if (corta) return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  return `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
}
export function mmss(seg) { seg = Math.max(0, Math.round(seg)); return `${String(Math.floor(seg / 60)).padStart(2, '0')}:${String(seg % 60).padStart(2, '0')}`; }

export function barajar(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ---------- Iconos (SVG propios, trazo) ----------
const I = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
export const ico = {
  inicio: I('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
  libro: I('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21a2 2 0 0 1 2-2h13"/><path d="M9 7h6"/>'),
  test: I('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8l1.5 1.5L12 7"/><path d="M14 8.5h2"/><path d="M8 14l1.5 1.5L12 13"/><path d="M14 14.5h2"/>'),
  senal: I('<path d="M12 3l9 16H3z"/><path d="M12 10v4"/><path d="M12 17v.01"/>'),
  mas: I('<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>'),
  reloj: I('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2"/><path d="M9 2h6"/>'),
  fallo: I('<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 8v5"/><path d="M12 16v.01"/>'),
  trampa: I('<path d="M12 2l2.4 5.6L20 9l-4.2 3.9 1.2 6.1-5-3-5 3 1.2-6.1L4 9l5.6-1.4z"/>'),
  grafico: I('<path d="M4 20V4"/><path d="M4 20h16"/><path d="M8 16v-5"/><path d="M12 16V8"/><path d="M16 16v-8"/>'),
  plan: I('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18"/><path d="M8 3v4"/><path d="M16 3v4"/><path d="M8 15l2.5 2.5L16 13"/>'),
  ajustes: I('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0-1.2-2.9H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 2.9-1.2V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.1a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  atras: I('<path d="M15 5l-7 7 7 7"/>'),
  flecha: I('<path d="M9 5l7 7-7 7"/>', 'class="flecha" width="18" height="18"'),
  ok: I('<path d="M5 12.5l4.5 4.5L19 7"/>', 'stroke-width="3"'),
  x: I('<path d="M6 6l12 12"/><path d="M18 6L6 18"/>'),
  buscar: I('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
  bandera: I('<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>'),
  rayo: I('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'),
  fuego: I('<path d="M12 22a7 7 0 0 0 7-7c0-3-2-5-3-7-1 2-2 3-3 3 0-3-1-6-4-9 0 4-4 6-4 12a7 7 0 0 0 7 8z"/>'),
  nuevo: I('<path d="M12 3v4"/><path d="M12 17v4"/><path d="M3 12h4"/><path d="M17 12h4"/><path d="M6 6l2.5 2.5"/><path d="M15.5 15.5L18 18"/><path d="M18 6l-2.5 2.5"/><path d="M8.5 15.5L6 18"/>'),
  aviso: I('<circle cx="12" cy="12" r="9"/><path d="M12 8v5"/><path d="M12 16v.01"/>'),
  descargar: I('<path d="M12 3v12"/><path d="M7 11l5 5 5-5"/><path d="M4 21h16"/>'),
  subir: I('<path d="M12 16V4"/><path d="M7 8l5-5 5 5"/><path d="M4 21h16"/>'),
  copiar: I('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
  voz: I('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 9a4 4 0 0 1 0 6"/><path d="M19 6.5a8 8 0 0 1 0 11"/>'),
  pausa: I('<path d="M8 5v14"/><path d="M16 5v14"/>', 'stroke-width="3"'),
  comparar: I('<rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="14" y="4" width="7" height="16" rx="1.5"/>'),
  tabla: I('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M10 4v16"/>'),
  repasar: I('<path d="M4 6h10"/><path d="M4 12h7"/><path d="M4 18h6"/><path d="M14 16l3 3 5-7"/>'),
  logo: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#14324f"/><path d="M32 9l25 43H7z" fill="#fff" stroke="#e1001a" stroke-width="6" stroke-linejoin="round"/><text x="32" y="46" text-anchor="middle" font-family="system-ui,Arial,sans-serif" font-weight="900" font-size="24" fill="#14324f">B</text></svg>',
};
export const icono = (nombre) => h('span', { html: ico[nombre] || '', style: 'display:contents' });

// ---------- Avisos (toast) ----------
export function aviso(texto, { accion, alAccion, ms = 3500 } = {}) {
  const raiz = document.getElementById('avisos');
  const el = h('div', { class: 'aviso-t', role: 'status' }, h('span', null, texto));
  if (accion) el.append(h('button', { type: 'button', onclick: () => { el.remove(); alAccion && alAccion(); } }, accion));
  raiz.append(el);
  if (ms) setTimeout(() => el.remove(), ms);
  return el;
}

// ---------- Modal ----------
// Botón de atrás del móvil: cierra la ventana abierta y, con `guardia`, pregunta antes de salir de un test.
// Cada entrada del historial lleva su posición (i) para distinguir un «atrás» de un enlace nuevo. No se añade ninguna entrada
// sin un toque del usuario: el navegador las salta o las borra cuando el historial está lleno.
const PILA = [], TRAS = [], ultima = () => PILA[PILA.length - 1]; let guarda = null, pos = 0, nModal = 0, ignorar = 0;
if (typeof window !== 'undefined') {
  if (history.state?.i == null) history.replaceState({ i: 0 }, ''); else pos = history.state.i;
  window.addEventListener('popstate', () => {
    const nueva = history.state?.i == null, d = nueva ? 0 : history.state.i - pos; pos = nueva ? pos + 1 : history.state.i;
    if (nueva) history.replaceState({ i: pos }, '');
    if (TRAS.length) TRAS.shift()();
    else if (guarda && d && location.hash !== guarda.hash) { ignorar = 2; TRAS.push(() => (PILA.length ? ultima()() : guarda?.f())); history.go(-d); } // se vuelve al test y se pregunta
    else if (PILA.length) ultima()();
  });
}
export const cambioIgnorado = () => ignorar > 0 && ignorar-- > 0;
export function guardia(f) { guarda = { f, hash: location.hash }; }
export function soltar(f) { if (guarda?.f === f) guarda = null; }
export function reemplaza(hash) { while (PILA.length) ultima()(); history.replaceState({ i: pos }, '', hash); window.dispatchEvent(new HashChangeEvent('hashchange')); }

// Con una ventana abierta, lo de detrás no se puede enfocar ni leer
const fondoQuieto = (si) => document.getElementById('app')?.toggleAttribute('inert', si);
export function modal({ titulo, cuerpo, acciones = [], alCerrar, historia = true } = {}) {
  const raiz = document.getElementById('modal-raiz');
  const previo = document.activeElement;
  const id = ++nModal; let cerrado = false;
  const quitar = () => { cerrado = true; const i = PILA.indexOf(atras); if (i >= 0) PILA.splice(i, 1); fondo.remove(); document.removeEventListener('keydown', tecla, true); if (!PILA.length) fondoQuieto(false); };
  const acaba = (v) => { alCerrar && alCerrar(v); if (previo && previo.focus) previo.focus(); };
  const atras = () => { quitar(); acaba(); };
  const cerrar = (v) => { if (cerrado) return; quitar(); if (history.state?.modal === id) { TRAS.push(() => acaba(v)); history.back(); } else acaba(v); };
  const tecla = (e) => { if (e.key === 'Escape' && ultima() === atras) { e.stopImmediatePropagation(); cerrar(); } };
  const caja = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': titulo || 'Diálogo' },
    h('div', { class: 'fila entre', style: 'margin-bottom:10px' },
      h('h2', { style: 'margin:0' }, titulo || ''),
      h('button', { class: 'icono-btn', type: 'button', 'aria-label': 'Cerrar', onclick: () => cerrar(), html: ico.x })),
    typeof cuerpo === 'string' ? h('div', { html: cuerpo }) : cuerpo,
    acciones.length ? h('div', { class: 'fila envuelve', style: 'margin-top:14px;justify-content:flex-end' },
      acciones.map((a) => h('button', { class: 'btn ' + (a.clase || ''), type: 'button', onclick: async () => { const r = a.al ? await a.al() : undefined; if (r !== false) cerrar(a.valor); } }, a.texto))) : null);
  const fondo = h('div', { class: 'modal-fondo', onclick: (e) => { if (e.target === fondo) cerrar(); } }, caja);
  raiz.append(fondo); PILA.push(atras); fondoQuieto(true); if (historia) history.pushState({ modal: id, i: ++pos }, '');
  document.addEventListener('keydown', tecla, true);
  const foco = caja.querySelector('textarea, input, select, .btn.pri, button');
  if (foco) foco.focus();
  return { cerrar, caja };
}
export function confirmar(titulo, texto, { si = 'Aceptar', no = 'Cancelar', peligro = false, historia = true } = {}) {
  return new Promise((res) => {
    let hecho = false;
    modal({ titulo, historia, cuerpo: h('p', null, texto), alCerrar: (v) => { if (!hecho) { hecho = true; res(v === true); } },
      acciones: [{ texto: no, valor: false }, { texto: si, clase: peligro ? 'peligro' : 'pri', valor: true }] });
  });
}

// ---------- Piezas comunes ----------
export function cab(titulo, { atras, derecha } = {}) {
  return h('div', { class: 'cab' },
    atras ? h('a', { class: 'icono-btn atras', href: atras, 'aria-label': 'Volver', html: ico.atras }) : null,
    h('h1', null, titulo), derecha || null);
}
export function barra(partes, alta = false) { // partes: [[porcentaje, clase]]
  return h('div', { class: 'barra' + (alta ? ' alta' : ''), role: 'presentation' }, partes.map(([p, c]) => h('i', { class: c || '', style: `width:${Math.max(0, Math.min(100, p))}%` })));
}
export const chip = (texto, clase = '') => h('span', { class: 'chip ' + clase }, texto);
export const dato = (valor, etiqueta) => h('div', { class: 'dato' }, h('b', null, valor), h('span', null, etiqueta));
export const cargando = (t = 'Cargando…') => h('div', { class: 'cargando' }, h('div', { class: 'rueda', 'aria-hidden': 'true' }), h('p', null, t));
export function vacio(texto, accion) { return h('div', { class: 'tarjeta centro tenue' }, h('p', null, texto), accion || null); }

export function descargarArchivo(nombre, texto, tipo = 'application/json') {
  const url = URL.createObjectURL(new Blob([texto], { type: tipo }));
  const a = h('a', { href: url, download: nombre }); document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
export async function copiar(texto) {
  try { await navigator.clipboard.writeText(texto); return true; }
  catch {
    const t = h('textarea', { style: 'position:fixed;opacity:0' }); t.value = texto; document.body.append(t); t.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch { /* nada */ } t.remove(); return ok;
  }
}

// Normaliza para buscar: minúsculas y sin tildes
export const norm = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
