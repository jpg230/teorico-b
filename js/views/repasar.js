// Material de repaso: resúmenes de una página, entrenador de cifras y comparador de lo que se confunde.
import { st, registrarCifra } from '../store.js';
import * as D from '../data.js';
import { reemplaza, h, ico, barra, chip, cab, pct, md, barajar, vacio, pon, anade } from '../ui.js';
import { recursos, pintarApartado, cifra } from '../contenido.js';
import { iniciar } from '../quiz.js';
import { barraVoz } from '../voz.js';

const icono = (n) => h('span', { html: ico[n], style: 'display:contents' });
const enlace = (href, num, t, s) => h('li', null, h('a', { class: 'item', href }, h('span', { class: 'num' }, num), h('span', { class: 'crece' }, h('div', { class: 'titulo' }, t), s ? h('div', { class: 'sub' }, s) : null), icono('flecha')));

// ---------- Portada ----------
export async function render(cont) {
  anade(cont, cab('Repasar', { atras: '#/mas' }), h('div', { class: 'tarjeta' }, h('ul', { class: 'lista' },
    enlace('#/esenciales', icono('tabla'), 'Tablas esenciales', 'Velocidades, alcohol, puntos, luces… de un vistazo'),
    enlace('#/resumen', icono('libro'), 'Resúmenes', 'Una página por bloque, para la víspera'),
    enlace('#/cifras', icono('rayo'), 'Entrenador de cifras', 'Velocidades, tasas, distancias, plazos'),
    enlace('#/comparar', icono('comparar'), 'Lo que se confunde', 'Conceptos y señales parecidas, lado a lado'),
    enlace('#/trampas', icono('trampa'), 'Modo trampas', 'Test con los puntos donde más se falla'),
    enlace('#/senales/tarjetas', icono('senal'), 'Tarjetas de señales', 'De la señal al significado y al revés'))));
}

// ---------- Resúmenes ----------
export async function resumen(cont, [n]) {
  const [x, d] = await Promise.all([D.indice(), D.json('resumenes.json')]);
  if (!n) {
    anade(cont, cab('Resúmenes', { atras: '#/repasar' }), h('p', { class: 'tenue' }, 'Lo imprescindible de cada bloque en una página. Sirven para repasar, no para estudiar por primera vez.'),
      h('div', { class: 'tarjeta' }, h('ul', { class: 'lista' }, x.bloques.filter((b) => d.resumenes[b.n]).map((b) => enlace(`#/resumen/${b.n}`, b.n, b.titulo)))));
    return;
  }
  const b = x.bloquePorN.get(Number(n)), r = d.resumenes[n];
  if (!b || !r) { reemplaza('#/resumen'); return; }
  const prosa = pintarApartado({ bloques: r.bloques }, await recursos()), ant = d.resumenes[b.n - 1], sig = d.resumenes[b.n + 1];
  anade(cont, h('div', { class: 'migas' }, h('a', { href: '#/resumen' }, 'Resúmenes')), cab(`${b.n}. ${b.titulo}`, { atras: '#/resumen' }), barraVoz(prosa), h('div', { class: 'tarjeta' }, prosa),
    h('button', { class: 'btn pri bloque', type: 'button', onclick: () => iniciar({ tipo: 'tema', bloque: b.n }) }, 'Test de este bloque'),
    h('div', { class: 'rejilla dos', style: 'margin-top:10px' }, ant ? h('a', { class: 'btn', href: `#/resumen/${b.n - 1}` }, icono('atras'), 'Anterior') : h('span'), sig ? h('a', { class: 'btn', href: `#/resumen/${b.n + 1}` }, 'Siguiente', icono('flecha')) : h('span')));
}

// ---------- Entrenador de cifras ----------
const RONDA = 10;
export async function cifras(cont) {
  const [d, { norm }] = await Promise.all([D.json('cifras.json'), recursos()]);
  const L = d.cifras.filter((c) => norm.cifras[c.clave]), zona = h('div');
  const sabida = (c) => { const m = st().cifras[c.id]; return !!m && m.racha >= 2; };
  let tecla = null;
  const portada = () => {
    tecla = null;
    const fila = (t, l, arg) => { const s = l.filter(sabida).length; return h('li', null, h('button', { class: 'item', type: 'button', onclick: () => ronda(arg) }, h('span', { class: 'crece' }, h('div', { class: 'titulo' }, t), h('div', { class: 'sub' }, `${s} de ${l.length} sabidas`), barra([[pct(s, l.length), '']])), icono('flecha'))); };
    pon(zona, h('p', { class: 'tenue' }, `Rondas de ${RONDA}. Una cifra cuenta como sabida cuando la aciertas dos veces seguidas; salen antes las que fallas.`),
      h('div', { class: 'tarjeta' }, h('ul', { class: 'lista' }, fila('Todas mezcladas', L, null), d.grupos.map((g) => fila(g.titulo, L.filter((c) => c.g === g.id), g.id)))));
    scrollTo(0, 0);
  };
  const ronda = (g) => {
    const peso = (c) => { const m = st().cifras[c.id]; return !m ? 1 : m.racha === 0 ? 0 : 1 + m.racha; };
    const cola = barajar(L.filter((c) => !g || c.g === g)).sort((a, b) => peso(a) - peso(b)).slice(0, RONDA); let i = 0, ok = 0;
    const fallos = [];
    const pinta = () => {
      if (i >= cola.length) {
        tecla = null;
        pon(zona, h('div', { class: 'tarjeta resultado ' + (ok === cola.length ? 'apto' : '') }, h('div', { class: 'nota' }, `${ok} de ${cola.length}`), barra([[pct(ok, cola.length), '']], true)),
          h('div', { class: 'rejilla dos' }, h('button', { class: 'btn pri', type: 'button', onclick: () => ronda(g) }, 'Otra ronda'), h('button', { class: 'btn', type: 'button', onclick: portada }, 'Grupos')),
          fallos.length ? h('div', { class: 'tarjeta', style: 'margin-top:14px' }, h('h2', null, 'Para repasar'), h('ul', { class: 'lista' }, fallos.map((c) => h('li', null, h('div', { class: 'item', style: 'cursor:default' }, h('span', { class: 'crece' }, c.q, c.nota ? h('div', { class: 'sub' }, c.nota) : null), h('b', null, valor(c))))))) : null);
        return;
      }
      const c = cola[i], v = valor(c), ops = barajar([v, ...c.mal.map((m) => conUnidad(c, typeof m === 'number' ? m.toLocaleString('es-ES', { useGrouping: m >= 1000 ? 'always' : false }) : m))]); let dada = null;
      const cuerpo = h('div');
      const responde = (o) => { if (dada !== null) return; dada = o; const bien = o === v; if (bien) ok++; else fallos.push(c); registrarCifra(c.id, bien); dibuja(); };
      const sigue = () => { i++; pinta(); };
      const dibuja = () => pon(cuerpo, h('div', { class: 'opciones' }, ops.map((o, k) => h('button', { class: 'opcion' + (dada === null ? '' : o === v ? ' correcta' : o === dada ? ' fallada' : ''), type: 'button', disabled: dada !== null, onclick: () => responde(o) }, h('span', { class: 'letra' }, 'ABC'[k]), h('span', { class: 'crece cifra-op' }, o)))),
        dada === null ? null : h('div', { class: 'explica ' + (dada === v ? 'ok' : 'mal') }, h('div', { class: 'veredicto' }, dada === v ? 'Correcto' : `No: ${v}`), c.nota ? h('p', null, c.nota) : null), dada === null ? null : h('div', { class: 'pie-test' }, h('button', { class: 'btn pri bloque', type: 'button', id: 'sig', onclick: sigue }, i + 1 < cola.length ? 'Siguiente' : 'Ver resultado')));
      tecla = (ev) => { const k = { a: 0, b: 1, c: 2, 1: 0, 2: 1, 3: 2 }[ev.key.toLowerCase()]; if (k !== undefined && dada === null && ops[k]) responde(ops[k]); else if (ev.key === 'Enter' && dada !== null && !ev.target.closest?.('button, a')) { ev.preventDefault(); sigue(); } };
      dibuja(); pon(zona, h('div', { class: 'peq tenue' }, `${i + 1} de ${cola.length}`), barra([[pct(i, cola.length), '']]), h('p', { class: 'enunciado', style: 'margin-top:14px' }, c.q), cuerpo);
    };
    pinta(); scrollTo(0, 0);
  };
  const conUnidad = (c, t) => (c.u && !String(t).includes(c.u) ? `${t}${c.u === '%' ? ' ' : ' '}${c.u}` : String(t));
  const valor = (c) => conUnidad(c, cifra(norm, c.clave));
  const alPulsar = (ev) => { if (!document.querySelector('.modal-fondo') && !ev.ctrlKey && !ev.metaKey) tecla?.(ev); };
  document.addEventListener('keydown', alPulsar);
  anade(cont, cab('Entrenador de cifras', { atras: '#/repasar' }), zona); portada();
  return () => document.removeEventListener('keydown', alPulsar);
}

// ---------- Comparador ----------
export async function comparar(cont, [id]) {
  const [d, { sen }] = await Promise.all([D.json('comparador.json'), recursos()]);
  const grupos = [...new Set(d.pares.map((p) => p.g))];
  if (!id) {
    anade(cont, cab('Lo que se confunde', { atras: '#/repasar' }), h('p', { class: 'tenue' }, 'Parejas que el examen mezcla a propósito, lado a lado.'),
      grupos.map((g) => h('div', { class: 'tarjeta' }, h('h2', null, g), h('ul', { class: 'lista' }, d.pares.filter((p) => p.g === g).map((p) => { const s = p.cols.map((c) => c.senal && sen.porId.get(c.senal)).filter(Boolean).slice(0, 3);
        return h('li', null, h('a', { class: 'item', href: `#/comparar/${p.id}` }, h('span', { class: 'crece' }, h('div', { class: 'titulo' }, p.titulo)), s.length ? h('span', { class: 'mini-pareja' }, s.map((y) => h('span', { html: D.svgSenal(y) }))) : null, icono('flecha'))); })))));
    return;
  }
  const i = d.pares.findIndex((p) => p.id === id), p = d.pares[i];
  if (!p) { reemplaza('#/comparar'); return; }
  const x = await D.indice(), apts = [...new Set((p.p || []).map((q) => x.aptDePunto.get(q)).filter(Boolean))].slice(0, 3), ids = [...new Set((p.p || []).flatMap((q) => x.pregDePunto.get(q) || []))];
  const sig = d.pares[(i + 1) % d.pares.length];
  anade(cont, cab(p.titulo, { atras: '#/comparar' }),
    h('div', { class: 'tarjeta' }, h('div', { class: 'tabla-env' }, h('table', { class: 'tabla comparar' },
      h('thead', null, h('tr', null, h('th', null, ''), p.cols.map((c) => { const s = c.senal && sen.porId.get(c.senal); return h('th', { scope: 'col' }, s ? h('div', { class: 'dib-comparar', html: D.svgSenal(s) }) : null, c.n); }))),
      h('tbody', null, p.filas.map((f) => h('tr', null, h('th', { scope: 'row' }, f[0]), f.slice(1).map((c) => h('td', { html: md(c) }))))))),
      p.truco ? h('div', { class: 'caja ejemplo' }, h('span', { class: 'rot' }, 'Para no confundirlos'), h('span', { html: md(p.truco) })) : null),
    ids.length ? h('button', { class: 'btn pri bloque', type: 'button', onclick: () => iniciar({ tipo: 'ids', titulo: p.titulo, ids: barajar(ids).slice(0, 10), volver: `#/comparar/${p.id}` }) }, `Preguntas sobre esto (${Math.min(10, ids.length)})`) : null,
    apts.length ? h('div', { class: 'fila envuelve', style: 'margin:12px 0' }, apts.map((a) => h('a', { class: 'btn chico', href: `#/temario/${a}` }, x.aptPorId.get(a).titulo))) : null,
    h('a', { class: 'btn bloque', style: 'margin-top:8px', href: `#/comparar/${sig.id}` }, `Siguiente: ${sig.titulo}`));
}
export { chip, vacio };
