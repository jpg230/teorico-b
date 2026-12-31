// Tablas esenciales: lo que más conviene ver de un vistazo, con modo «tapar» para ponerse a prueba.
import * as D from '../data.js';
import { reemplaza, h, ico, cab, md, barajar, anade, pon } from '../ui.js';
import { recursos, cifra } from '../contenido.js';
import { iniciar } from '../quiz.js';

const icono = (n) => h('span', { html: ico[n], style: 'display:contents' });
const svg = (w, a, x, clase = '') => `<svg viewBox="0 0 ${w} ${a}" class="${clase}" aria-hidden="true">${x}</svg>`;

// ---------- Dibujos ----------
const carro = (x, y, c, izq) => `<g transform="translate(${x} ${y})${izq ? ' rotate(180 7 3.5)' : ''}"><rect width="14" height="7" rx="2.4" fill="${c}"/><rect x="8" y="1" width="2.8" height="5" rx="1" fill="#cfe3f5"/></g>`;
const casa = (x, y, c) => `<rect x="${x}" y="${y}" width="13" height="8" rx="1" fill="${c}"/><path d="M${x} ${y + 4}h13" stroke="#fff" stroke-opacity=".45"/>`;
const casas = (y) => [3, 19, 35, 51, 67].map((x, i) => casa(x, y, ['#b5694f', '#c98f5a', '#9c7b6b', '#b5694f', '#c98f5a'][i])).join('');
const linea = (y, d) => `<path d="M0 ${y}H84" stroke="#fff" stroke-width="1.5"${d ? ' stroke-dasharray="7 5"' : ''}/>`;
const G = '#5b6470', V = '#7fae6e', A = '#c9c4b8', AZ = '#2f7fd1', R = '#d9483b';
const doble = (fondo) => `${fondo}<rect y="9" width="84" height="16" fill="${G}"/><rect y="31" width="84" height="16" fill="${G}"/>${linea(17, 1)}${linea(39, 1)}${carro(12, 10, '#e9b83a', 1)}${carro(50, 18, '#eee', 1)}${carro(22, 32, '#eee')}${carro(56, 40, AZ)}`;
const VIAS = {
  autopista: doble(`<rect width="84" height="56" fill="${V}"/>`),
  autopistaurbana: doble(`<rect width="84" height="56" fill="${A}"/>${casas(0)}${casas(48)}<rect y="25" width="84" height="6" fill="${V}"/>`),
  convencional: `<rect width="84" height="56" fill="${V}"/><rect y="17" width="84" height="22" fill="${G}"/>${linea(28, 1)}${carro(14, 19, '#eee', 1)}${carro(48, 30, AZ)}`,
  separada: `<rect width="84" height="56" fill="${V}"/><rect y="15" width="84" height="26" fill="${G}"/><path d="M0 28H84" stroke="#e8e8e8" stroke-width="4"/><path d="M0 28H84" stroke="${R}" stroke-width="4" stroke-dasharray="6 8"/>${carro(14, 17.5, '#eee', 1)}${carro(48, 31.5, AZ)}`,
  tierra: `<rect width="84" height="56" fill="${V}"/><path d="M0 18Q20 14 42 18T84 18V40Q62 43 42 39T0 40Z" fill="#b98d5c"/>${[[8, 24], [20, 35], [31, 22], [70, 25], [76, 34], [38, 34], [14, 29]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#8a6338"/>`).join('')}${carro(48, 26, AZ)}`,
  travesia: `<rect width="84" height="56" fill="${A}"/>${casas(3)}${casas(45)}<rect y="17" width="84" height="22" fill="${G}"/>${linea(28)}${carro(14, 19, '#eee', 1)}${carro(48, 30, AZ)}`,
  urbana2: `<rect width="84" height="56" fill="${A}"/><rect y="6" width="84" height="44" fill="${G}"/>${linea(28)}${linea(17, 1)}${linea(39, 1)}${carro(10, 8, '#eee', 1)}${carro(44, 19, '#e9b83a', 1)}${carro(20, 30, AZ)}${carro(58, 41, '#eee')}`,
  urbana1: `<rect width="84" height="56" fill="${A}"/>${casas(2)}${casas(46)}<rect y="17" width="84" height="22" fill="${G}"/>${linea(28, 1)}${carro(48, 30, AZ)}`,
  plataforma: `<rect width="84" height="56" fill="#d8cdbb"/><path d="M0 14H84M0 28H84M0 42H84M14 0V56M28 0V56M42 0V56M56 0V56M70 0V56" stroke="#c2b49c"/>${carro(48, 25, AZ)}${[[18, 14], [30, 40], [72, 45]].map(([x, y]) => `<circle cx="${x}" cy="${y - 5}" r="2.6" fill="#3a4350"/><path d="M${x} ${y - 2}v6M${x - 3} ${y}h6M${x} ${y + 4}l-2.5 5M${x} ${y + 4}l2.5 5" stroke="#3a4350" stroke-width="1.8" fill="none"/>`).join('')}`,
};
const via = (t) => svg(84, 56, VIAS[t] || '', 'dib-via');
const ru = (x, r = 4) => `<circle cx="${x}" cy="24" r="${r}" fill="none" stroke="currentColor" stroke-width="2.4"/>`;
const T = (d) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`;
const VEH = {
  coche: T('M9 24H5v-7l6-2 5-6h14l6 6 7 2v7h-4M19 24h12') + ru(14) + ru(35),
  bus: T('M9 24H4V6h40v18h-4M19 24h12M4 14h40M14 6v8M24 6v8M34 6v8') + ru(14) + ru(35),
  camion: T('M9 24H3V6h27v18M19 24h12M30 11h8l6 7v6h-4') + ru(14) + ru(35),
  furgo: T('M9 24H4V7h25l9 8 6 2v7h-4M19 24h12M28 7v8h10') + ru(14) + ru(35),
  remolque: T('M19 24h-1v-6l4-1 4-6h9l5 6 4 1v6h-1M29 24h5M15 22h3M2 22v-8h13v8') + ru(8.5, 3) + ru(24, 3.4) + ru(38.5, 3.4),
  caravana: T('M10 24H4V9l4-3h26v18H20M34 22h9M10 11h8v5h-8zM24 24V11h6') + ru(15),
  moto: '<path d="M7 13l9 1 4-3q5-3 9 0l3 4-4 7h-9l-5-5z" fill="currentColor"/>' + T('M31 14l6 10M31 14l-3-7h-4M19 21l-8 3') + ru(10, 5.5) + ru(38, 5.5),
  ciclomotor: T('M12 24h16l4-9-2-8h4M8 14h12v8') + ru(13, 5) + ru(35, 5),
  bici: T('M12 24l7-11h11l-6 11zM30 13l6 11M30 13l-2-5h5M16 9h6M19 13l-1-4M19 13l5 11') + ru(12, 6.5) + ru(36, 6.5),
  patinete: T('M10 24h22L28 5h-5M14 24') + ru(9, 4) + ru(34, 4),
};
const veh = (t) => svg(48, 32, VEH[t] || '', 'dib-veh');
const rayas = (inc) => [8, 13, 18, 23].map((y) => `M4 ${y + inc}L15 ${y}`).join('');
const foco = 'M20 5q14 1 14 11t-14 11q-3-11 0-22z', onda = 'M10 4q3 4 0 8t0 8 0 8';
const LUZ = {
  cruce: ['Luz de cruce', '#21a85b', foco, rayas(4)], carretera: ['Luz de carretera', '#2f86ea', foco, rayas(0)],
  antidel: ['Antiniebla delantera', '#21a85b', foco, rayas(4) + onda], antitras: ['Antiniebla trasera', '#e89a12', 'M18 5q-14 1-14 11t14 11q3-11 0-22z', 'M23 8h11M23 13h11M23 18h11M23 23h11M28 4q3 4 0 8t0 8 0 8'],
};
const luz = (l) => { const [n, c, a, b] = LUZ[l]; return h('span', { class: 'testigo', role: 'img', 'aria-label': n, title: n, html: svg(38, 32, `<path d="${a}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linejoin="round"/><path d="${b}" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`) }); };
const disco = (n, azul) => h('span', { class: 'disco' + (azul ? ' azul' : ''), role: 'img', 'aria-label': `${n} kilómetros por hora` }, String(n));

// ---------- Tablas ----------
function pintar(f, { norm, sen }) {
  const t = (s) => String(s ?? '').replace(/\{([\w.]+)\}/g, (_, k) => cifra(norm, k)), m = (s) => md(t(s));
  const tapa = (...x) => h('span', { class: 'tapable' }, ...x);
  const sub = (s) => (s ? h('div', { class: 'sub' }, t(s)) : null);
  const senal = (id, clase) => { const s = sen.porId.get(id); return s ? h('span', { class: clase || 'mini-senal', html: D.svgSenal(s) }) : null; };
  const dibujo = (x) => (x.via ? h('span', { html: via(x.via) }) : x.veh ? h('span', { class: 'veh', html: veh(x.veh) }) : x.senal ? senal(x.senal) : null);
  const celda = (c) => tapa(c.d ? disco(cifra(norm, c.d)) : c.m ? disco(cifra(norm, c.m), true)
    : c.si || c.no ? h('span', { class: 'marca ' + (c.si ? 'si' : 'no'), role: 'img', 'aria-label': c.si ? 'Sí' : 'No' }, c.si ? '✓' : '✕') : c.x ? h('span', { class: 'texto', html: m(c.x) }) : h('b', { class: 'valor ' + (c.t || '') }, t(c.v).replace(/(\d)-(\d)/g, '$1\u2011$2').replace(/(\d) (años|€|puntos)/g, '$1\u00a0$2')), c.s ? h('small', null, t(c.s)) : null);
  const tabla = (p, filas, cols) => h('div', { class: 'tabla-env' }, h('table', { class: `tabla esen c${cols.length}` },
    h('thead', null, h('tr', null, h('th', { scope: 'col' }, p.esq || ''), cols.map((c) => h('th', { scope: 'col' }, c.disco ? disco(c.disco) : dibujo(c), h('div', null, c.n))))),
    h('tbody', null, filas.map((x) => h('tr', { class: x.tono || '' }, h('th', { scope: 'row' }, dibujo(x), h('div', null, t(x.n), sub(x.s))), x.c.map((c) => h('td', null, celda(c))))))));
  const TIPO = {
    vias: (p) => h('ul', { class: 'vias' }, p.filas.map((x) => h('li', null, dibujo(x), h('div', { class: 'crece' }, h('b', null, t(x.n)), sub(x.s)), tapa(disco(cifra(norm, x.v)))))),
    matriz: (p) => tabla(p, p.filas, p.cols),
    luces: (p) => tabla({ esq: 'Situación' }, p.filas.map((x) => ({ ...x, c: [] })), [{ n: 'Luz' }]),
    testigos: (p) => h('ul', { class: 'testigos' }, p.items.map((x) => h('li', null, luz(x.l), h('div', null, h('b', null, x.n), sub(x.s))))),
    barras: (p) => h('ul', { class: 'barras' }, p.filas.map((x) => { const v = cifra(norm, x.v), n = Number(norm.cifras[x.v]?.valor); return h('li', null, h('div', { class: 'fila entre' }, h('span', null, t(x.n), sub(x.s)), tapa(h('b', { class: 'valor' }, `${v}${p.u === '°' ? '' : ' '}${p.u}`))), h('div', { class: 'pista' }, h('i', { class: x.t || '', style: `width:${Math.max(3, Math.min(100, (100 * n) / p.max))}%` }))); })),
    fichas: (p) => h('ul', { class: 'fichas' }, p.items.map((x) => h('li', { class: x.t || '' }, tapa(h('b', { class: 'grande' }, t(x.v)), x.u ? h('span', { class: 'u' }, ' ' + x.u) : null), h('div', null, t(x.n)), sub(x.s)))),
    formula: (p) => h('div', null, h('div', { class: 'formula' }, p.items.map((x) => (x.length < 2 ? h('b', null, x) : h('span', null, x)))), h('p', { class: 'tenue peq' }, p.pie)),
    escala: (p) => h('ol', { class: 'escala' }, p.pasos.map((x, i) => h('li', { style: p.letras ? null : `margin-inline:${i * 3.2}% 0` }, h('span', { class: 'num' }, p.letras ? p.letras[i] : i + 1), tapa(h('span', null, h('b', null, t(x.n)), sub(x.s)))))),
    senales: (p) => h('ul', { class: 'formas' }, p.items.map((x) => h('li', null, senal(x.id, 'dib-forma'), h('div', { class: 'sub' }, x.n), tapa(h('b', null, x.s))))),
    linea: (p) => h('div', { class: 'linea' }, p.tramos.map((x) => h('div', { class: x.t, style: `flex:${x.w}` }, tapa(h('b', null, t(x.n))), sub(x.s)))),
    grupos: (p) => h('div', { class: 'grupos' }, p.items.map((x) => h('div', { class: 'grupo ' + x.t }, h('div', { class: 'cabeza' }, tapa(h('b', { class: 'grande' }, `−${cifra(norm, x.v)}`), h('span', { class: 'u' }, ' puntos'))), h('ul', null, x.lista.map((y) => h('li', { html: m(y) })))))),
    lista: (p) => h('ul', null, p.items.map((x) => h('li', { html: m(x) }))),
  };
  return h('div', { class: 'esenciales' }, f.partes.map((p) => {
    const nodo = TIPO[p.tipo](p);
    if (p.tipo === 'luces') [...nodo.querySelectorAll('tbody tr')].forEach((tr, i) => tr.append(h('td', null, tapa(h('span', { class: 'luces' }, p.filas[i].l.map(luz))))));
    return h('section', null, p.titulo ? h('h3', null, p.titulo) : null, nodo);
  }), f.ojo.length ? h('div', { class: 'caja trampa' }, h('span', { class: 'rot' }, 'Ojo, trampa de examen'), h('ul', null, f.ojo.map((o) => h('li', { html: m(o) })))) : null);
}

export async function render(cont, [id]) {
  const [d, rec, x] = await Promise.all([D.json('esenciales.json'), recursos(), D.indice()]);
  if (!id) {
    anade(cont, cab('Tablas esenciales', { atras: '#/mas' }), h('p', { class: 'tenue' }, 'Lo que hay que saberse, de un vistazo. En cada tabla puedes tapar las respuestas y ponerte a prueba.'),
      d.grupos.map((g) => h('div', { class: 'tarjeta' }, h('h2', null, g.titulo), h('ul', { class: 'lista' }, d.fichas.filter((f) => f.g === g.id).map((f) => h('li', null, h('a', { class: 'item', href: `#/esenciales/${f.id}` }, h('span', { class: 'crece' }, h('div', { class: 'titulo' }, f.t), h('div', { class: 'sub' }, f.idea)), icono('flecha'))))))));
    return undefined;
  }
  const i = d.fichas.findIndex((f) => f.id === id), f = d.fichas[i];
  if (!f) { reemplaza('#/esenciales'); return undefined; }
  const cuerpo = pintar(f, rec), T_ = [...cuerpo.querySelectorAll('.tapable')], cuenta = h('span', { class: 'tenue peq', 'aria-live': 'polite' });
  let tapado = false;
  const estado = () => { const q = T_.filter((e) => e.classList.contains('tapado')).length; pon(cuenta, tapado ? (q ? `Di la respuesta y toca para comprobarla. Quedan ${q}.` : '¡Todas vistas!') : ''); };
  const destapa = (e) => { e.classList.remove('tapado'); for (const a of ['role', 'tabindex', 'aria-label']) e.removeAttribute(a); estado(); };
  const boton = h('button', { class: 'btn', type: 'button', 'aria-pressed': 'false', onclick: () => {
    tapado = !tapado; boton.setAttribute('aria-pressed', String(tapado)); pon(boton, tapado ? 'Ver todo' : 'Tapar y probarme');
    for (const e of T_) if (tapado) { e.classList.add('tapado'); e.setAttribute('role', 'button'); e.tabIndex = 0; e.setAttribute('aria-label', 'Respuesta tapada'); } else destapa(e);
    estado(); } }, 'Tapar y probarme');
  cuerpo.addEventListener('click', (ev) => { const e = ev.target.closest('.tapado'); if (e) destapa(e); });
  cuerpo.addEventListener('keydown', (ev) => { const e = ev.target.closest('.tapado'); if (e && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); destapa(e); } });
  const ids = [...new Set(f.p.flatMap((p) => (x.ampliacion.has(p) ? [] : x.pregDePunto.get(p) || [])))], apts = [...new Set(f.p.map((p) => x.aptDePunto.get(p)).filter(Boolean))].slice(0, 3), sig = d.fichas[(i + 1) % d.fichas.length];
  anade(cont, cab(f.t, { atras: '#/esenciales' }), h('p', { class: 'idea' }, f.idea), h('div', { class: 'fila envuelve barra-tapar' }, boton, cuenta), h('div', { class: 'tarjeta' }, cuerpo),
    ids.length ? h('button', { class: 'btn pri bloque', type: 'button', onclick: () => iniciar({ tipo: 'ids', titulo: f.t, ids: barajar(ids).slice(0, 10), volver: `#/esenciales/${f.id}` }) }, `Preguntas sobre esto (${Math.min(10, ids.length)})`) : null,
    apts.length ? h('div', { class: 'fila envuelve', style: 'margin:12px 0' }, apts.map((a) => h('a', { class: 'btn chico', href: `#/temario/${a}` }, x.aptPorId.get(a).titulo))) : null,
    h('a', { class: 'btn bloque', style: 'margin-top:8px', href: `#/esenciales/${sig.id}` }, `Siguiente: ${sig.t}`));
  return undefined;
}
