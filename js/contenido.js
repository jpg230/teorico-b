// Pintado del contenido: apartados del temario (texto, tablas desde normativa.json, recuadros, esquemas, señales),
// ficha de una señal y diálogo de reporte.
import * as D from './data.js';
import { pista } from './pista.js';
import { h, md, num, modal, reemplaza, aviso, chip, ico, cargando, pon, anade } from './ui.js';
import { barraVoz, parar } from './voz.js';
import { dibujar } from './escenas.js';
import { anadirReporte } from './store.js';

// Los carteles alargados (dirección, localización) van encima de su texto, no al lado: al lado no se leen
const esAncha = (s) => { const m = /viewBox="[\d.-]+ [\d.-]+ ([\d.]+) ([\d.]+)"/.exec(s.svg || ''); return !!m && m[1] / m[2] > 1.7; };

let REC = null;
export function recursos() {
  if (!REC) REC = Promise.all([D.normativa(), D.senales().catch(() => ({ senales: [], porId: new Map(), familias: [] })), D.esquemas().catch(() => ({})), D.escenas().catch(() => ({ escenas: {} })), D.json('laminas.json').catch(() => ({}))]).then(([norm, sen, esq, z, lam]) => { sen.escenas = z.escenas; return { norm, sen, esq, lam }; }).catch((err) => { REC = null; throw err; });
  return REC;
}

// Valor de una cifra de normativa.json con formato español. Las tablas del temario se pintan siempre desde ahí.
export function cifra(norm, clave, conUnidad = false) {
  const c = norm.cifras[clave];
  if (!c) return '¿' + clave + '?';
  const v = typeof c.valor === 'number' ? num(c.valor) : String(c.valor);
  return conUnidad && c.unidad ? `${v} ${c.unidad}` : v;
}
function celda(norm, c) {
  if (typeof c === 'string' && c.startsWith('@')) return h('td', { class: 'n' }, cifra(norm, c.slice(1)));
  if (typeof c === 'number') return h('td', { class: 'n' }, num(c));
  return h('td', { html: md(c ?? '') });
}
// Tabla. Si es ancha o tiene celdas largas, en el móvil cada fila se ve como una ficha: el título y, debajo, «columna: valor» (clase «fichas»)
function tablaDom(titulo, cols, filas) {
  const larga = Math.max(0, ...filas.flatMap((f) => f.slice(1).map((c) => c.textContent.length))), fichas = cols.length > 4 || (cols.length === 4 && larga > 24) || (cols.length === 3 && larga > 36);
  const nombre = /^n\.º$/i.test(cols[0] || '') ? 1 : 0; // la columna que da nombre a la fila
  if (fichas) for (const f of filas) f.forEach((c, i) => { if (i === nombre) c.classList.add('titular'); else if (i < nombre) c.classList.add('sobra'); else { c.dataset.col = cols[i] || ''; if (c.childNodes.length) c.replaceChildren(h('span', null, ...c.childNodes)); } });
  return h('table', { class: 'tabla' + (fichas ? ' fichas' : '') },
    titulo ? h('caption', null, titulo) : null,
    h('thead', null, h('tr', null, cols.map((c) => h('th', { scope: 'col' }, c)))),
    h('tbody', null, filas.map((f) => h('tr', null, f))));
}
export function pintarTabla(norm, ref) {
  const t = norm.tablas[ref];
  if (!t) return h('p', { class: 'tenue' }, `(Tabla no disponible: ${ref})`);
  const env = h('div', { class: 'tabla-env' },
    tablaDom(t.titulo, t.columnas, t.filas.map((f) => f.map((c) => celda(norm, c)))));
  for (const n of t.notas || []) anade(env, h('p', { class: 'tabla-notas', html: md(n) }));
  if (t.fuente) anade(env, h('p', { class: 'tabla-notas' }, 'Fuente: ' + t.fuente));
  return env;
}

const quitaRotulo = (s, re) => String(s || '').replace(re, '');

export function miniSenal(s, alPulsar) {
  return h('button', { class: 'senal-mini', type: 'button', onclick: () => (alPulsar ? alPulsar(s) : fichaSenal(s)), 'aria-label': `${s.id}: ${s.nombre}` },
    h('div', { class: 'dib', html: D.svgSenal(s) }), h('b', null, s.id), h('span', null, s.nombre));
}

export function fichaSenal(s) {
  modal({
    titulo: s.id,
    cuerpo: h('div', null,
      h('div', { class: 'senal-grande', html: D.svgSenal(s) }),
      h('h3', null, s.nombre, ' ', s.nueva ? chip('Nueva o modificada en 2025', 'info') : null),
      h('p', null, s.significado),
      s.nota ? h('p', { class: 'tenue peq' }, s.nota) : null,
      h('button', { class: 'btn chico fantasma', type: 'button', onclick: () => dialogoReporte('senal', s.id, `Señal ${s.id}`) }, 'Reportar un error en esta señal')),
  });
}

export function pintarApartado(a, { norm, sen, esq, lam }) {
  const cont = h('div', { class: 'prosa' }), L = a.bloques || [];
  if (a.breve) anade(cont, h('div', { class: 'breve' }, h('span', { class: 'rot' }, 'En 10 segundos'), a.breve.map((f) => h('p', { html: md(f) }))));
  for (let k = 0; k < L.length; k++) {
    const b = L[k];
    // Una fila de señales seguida de la lista que las explica se pinta emparejada: cada señal, junto a su texto
    const par = b.t === 'senales' && L[k + 1] && L[k + 1].t === 'lista' && L[k + 1].items.length === b.ids.length && L[k + 1].items.every((x, i) => x.startsWith(`**${b.ids[i]}.`)) ? L[++k].items : null;
    if (par) {
      anade(cont, h('ul', { class: 'laminas juntas' }, par.map((x, i) => { const s = sen.porId.get(b.ids[i]);
        return h('li', null, s ? h('button', { class: 'lam cat' + (esAncha(s) ? ' ancha' : ''), type: 'button', 'aria-label': `Ver más grande la señal ${s.id}`, onclick: () => fichaSenal(s), html: D.svgSenal(s) }) : h('span'), h('div', { html: md(x) })); })));
      continue;
    }
    switch (b.t) {
      case 'p': anade(cont, h('p', { html: md(b.x) })); break;
      case 'h': anade(cont, h('h3', null, b.x)); break;
      case 'lista': anade(cont, h(b.pasos ? 'ol' : 'ul', null, (b.items || []).map((i) => h('li', { html: md(i) })))); break;
      case 'tabla': anade(cont, pintarTabla(norm, b.ref)); break;
      case 'tablalibre': anade(cont, h('div', { class: 'tabla-env' }, tablaDom(b.titulo, b.cab || [], (b.filas || []).map((f) => f.map((c) => h('td', { html: md(c) })))))); break;
      case 'ejemplo': anade(cont, h('div', { class: 'caja ejemplo' }, h('span', { class: 'rot' }, 'Ejemplo'), h('span', { html: md(quitaRotulo(b.x, /^\s*ejemplo[:.]\s*/i)) }))); break;
      case 'trampa': anade(cont, h('div', { class: 'caja trampa' }, h('span', { class: 'rot' }, 'Ojo, trampa de examen'), h('span', { html: md(quitaRotulo(b.x, /^\s*ojo,?\s*trampa( de examen)?[:.]\s*/i)) }))); break;
      case 'aviso': anade(cont, h('div', { class: 'caja aviso' }, h('span', { class: 'rot' }, b.rot || 'Aviso'), h('span', { html: md(b.x) }))); break;
      case 'esquema': {
        const e = esq[b.ref];
        if (e && e.svg) anade(cont, h('figure', { class: 'esquema' }, h('div', { html: e.svg }), h('figcaption', null, b.pie || e.pie || e.titulo || '')));
        break;
      }
      case 'escena': { // situación vista desde arriba, con el mismo dibujante que las preguntas
        const d = dibujar(b.z, sen);
        if (d) anade(cont, h('figure', { class: 'esquema escena' }, h('div', { html: d }), h('figcaption', { html: md(b.pie) })));
        break;
      }
      case 'laminas': // señales dibujadas con su explicación al lado
        anade(cont, h('ul', { class: 'laminas' }, b.items.map((i) => h('li', null,
          h('span', { class: 'lam' + (i.s ? ' cat' : ''), 'aria-hidden': 'true', html: i.s ? [].concat(i.s).map((s) => { const v = sen.porId.get(s); return v ? D.svgSenal(v) : ''; }).join('') : (lam || {})[i.d] || '' }), h('div', { html: md(i.x) })))));
        break;
      case 'senales': {
        const l = (b.ids || []).map((id) => sen.porId.get(id)).filter(Boolean);
        if (l.length) anade(cont, h('div', { class: 'senales-fila' }, l.map((s) => miniSenal(s))));
        break;
      }
      default: break;
    }
  }
  return cont;
}

// Marca la frase del apartado que responde a la pregunta desde la que se ha abierto. Si no hay una clara, no marca nada.
export function marcarRespuesta(prosa, q) {
  const els = [...prosa.querySelectorAll('p:not(.tabla-notas):not(.breve p), ul:not(.laminas) > li, ol > li, .laminas li, tbody tr, .caja')];
  const r = pista(q, els.map((e) => [...e.querySelectorAll('.rot')].reduce((t, x) => t.replace(x.textContent, ''), [...(e.cells || [e])].map((c) => c.textContent).join(' '))));
  if (!(r.enMejor >= 0.35 && r.claro >= 1.15) && !(r.enMejor >= 0.25 && r.claro >= 1.5)) return null;
  els[r.i].classList.add('clave'); return els[r.i];
}
// Los enlaces entre apartados se abren encima, sin perder la pregunta ni el apartado que se estaba leyendo
if (typeof document !== 'undefined') document.addEventListener('click', (ev) => { const a = ev.target.closest?.('a.ref'); if (a && !ev.ctrlKey && !ev.metaKey) { ev.preventDefault(); modalApartado(a.dataset.apt); } });

export async function modalApartado(id, q = null) {
  const x = await D.indice();
  const meta = x.aptPorId.get(id);
  if (!meta) return;
  const cuerpo = h('div', null, cargando());
  modal({ titulo: meta.titulo, cuerpo, alCerrar: parar });
  let t, rec; try { [t, rec] = await Promise.all([D.temario(meta.bloque), recursos()]); } catch { return pon(cuerpo, h('p', null, 'No se ha podido cargar. Comprueba la conexión y vuelve a intentarlo.')); }
  const a = t.apartados.find((y) => y.id === id);
  const prosa = pintarApartado(a, rec), clave = q && q.opciones ? marcarRespuesta(prosa, q) : null;
  pon(cuerpo, 
    clave ? h('p', { class: 'peq tenue' }, h('span', { class: 'muestra-clave' }), ' Marcado: la parte que mejor responde a tu pregunta.') : null,
    h('p', { class: 'articulos' }, (a.articulos || []).join(' · ')), barraVoz(prosa), prosa,
    h('a', { class: 'btn chico', href: `#/temario/${id}`, onclick: (ev) => { ev.preventDefault(); reemplaza(`#/temario/${id}`); } }, 'Abrir en el temario'));
  if (clave) clave.scrollIntoView({ block: 'center' });
}

export function dialogoReporte(tipo, ref, etiqueta) {
  const nota = h('textarea', { placeholder: '¿Qué te parece dudoso o erróneo? (opcional)', 'aria-label': 'Nota' });
  modal({
    titulo: 'Reportar',
    cuerpo: h('div', null, h('p', { class: 'tenue' }, `${etiqueta || ref}. Se guardará en tu lista de reportes (Ajustes), que puedes exportar para revisarla.`), nota),
    acciones: [{ texto: 'Cancelar' }, { texto: 'Guardar reporte', clase: 'pri', al: () => { anadirReporte(tipo, ref, nota.value.trim()); aviso('Reporte guardado'); } }],
  });
}
export { ico };
