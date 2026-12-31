// Temario: índice de bloques, bloque, apartado, buscador y novedades normativas.
import { st, guardar, marcarLeido } from '../store.js';
import * as D from '../data.js';
import { reemplaza, h, ico, barra, chip, cab, pct, md, esc, norm, sinMarcas, fecha, vacio, pon, anade } from '../ui.js';
import { estadoPregunta, resumen } from '../stats.js';
import { pintarApartado, recursos, dialogoReporte, miniSenal } from '../contenido.js';
import { barraVoz } from '../voz.js';
import { iniciar } from '../quiz.js';
import * as B from '../buscador.js';

const icono = (n) => h('span', { html: ico[n], style: 'display:contents' });

export async function render(cont, [param]) {
  const x = await D.indice();
  if (!param) return indiceTemario(cont, x);
  if (/^b\d+$/.test(param)) return bloque(cont, x, Number(param.slice(1)));
  return apartado(cont, x, param);
}

// Qué parte del temario se muestra: la ruta esencial (por defecto) o todo
const soloEsencial = () => ((st().ajustes || {}).ruta || 'esencial') === 'esencial';
function selectorRuta(x, alCambiar) {
  const n = x.leer.filter((a) => a.esencial).length;
  return h('div', { class: 'segmentos', role: 'group', 'aria-label': 'Qué apartados mostrar', style: 'margin-top:12px' }, [['esencial', `Ruta esencial (${n})`], ['todo', `Todo (${x.leer.length})`]].map(([k, t]) =>
    h('button', { type: 'button', 'aria-pressed': (soloEsencial() ? 'esencial' : 'todo') === k ? 'true' : 'false', onclick: () => { const e = st(); e.ajustes = { ...e.ajustes, ruta: k, ts: Date.now() }; guardar(true); alCambiar(); } }, t)));
}

function formBuscar(q = '') {
  const inp = h('input', { type: 'search', name: 'q', placeholder: 'Busca con tus palabras…', value: q, 'aria-label': 'Buscar en el temario', autocomplete: 'off' });
  return h('form', { class: 'fila', role: 'search', onsubmit: (ev) => { ev.preventDefault(); const v = inp.value.trim(); if (v) location.hash = '#/buscar?q=' + encodeURIComponent(v); } },
    h('div', { class: 'crece' }, inp), h('button', { class: 'icono-btn', type: 'submit', 'aria-label': 'Buscar', html: ico.buscar }));
}

// ---------- Índice ----------
function indiceTemario(cont, x) {
  const e = st(), r = resumen(x, e), es = soloEsencial(), L = x.leer.filter((a) => !es || a.esencial), leidos = (l) => l.filter((a) => e.leidos[a.id]).length;
  anade(cont, cab('Temario'),
    h('div', { class: 'tarjeta' }, formBuscar(), selectorRuta(x, () => { cont.replaceChildren(); indiceTemario(cont, x); }),
      es ? h('p', { class: 'tenue peq', style: 'margin-top:8px' }, 'Lo que más se pregunta. Empieza por aquí y deja el resto para después.') : null,
      h('div', { class: 'fila entre', style: 'margin-top:12px' },
        h('span', { class: 'tenue peq' }, `${leidos(L)} de ${L.length} apartados leídos`),
        h('a', { href: '#/novedades', class: 'peq enlace-suelto' }, 'Novedades normativas')),
      barra([[pct(leidos(L), L.length), '']])),
    h('a', { class: 'btn bloque', style: 'margin-bottom:14px', href: '#/repasar' }, icono('repasar'), 'Tablas, resúmenes y lo que se confunde'),
    h('div', { class: 'tarjeta' }, h('ul', { class: 'lista' }, x.bloques.map((b) => { const s = r.bloques.get(b.n), lb = L.filter((a) => a.bloque === b.n);
      return h('li', null, h('a', { class: 'item', href: `#/temario/b${String(b.n).padStart(2, '0')}` },
        h('span', { class: 'num' }, b.n),
        h('span', { class: 'crece' }, h('div', { class: 'titulo' }, b.titulo), h('div', { class: 'sub' }, `${leidos(lb)} de ${lb.length} apartados leídos · ${s.pDom} de ${s.puntos} puntos dominados`), barra([[pct(leidos(lb), lb.length), '']])),
        icono('flecha'))); }))));
}

// ---------- Bloque ----------
let verBreves = false; // «Solo lo importante»: enseña en la lista el resumen de cada apartado
async function bloque(cont, x, n) {
  const b = x.bloquePorN.get(n);
  if (!b) { reemplaza('#/temario'); return; }
  const e = st();
  anade(cont, h('div', { class: 'migas' }, h('a', { href: '#/temario' }, 'Temario')), cab(`${n}. ${b.titulo}`, { atras: '#/temario' }), selectorRuta(x, () => { cont.replaceChildren(); bloque(cont, x, n); }), h('div', { style: 'height:12px' }));
  const es = soloEsencial(), breves = verBreves ? new Map((await D.temario(n)).apartados.map((a) => [a.id, a.breve])) : null;
  anade(cont, h('button', { class: 'btn bloque', type: 'button', style: 'margin-bottom:14px', 'aria-pressed': verBreves ? 'true' : 'false', onclick: async () => { verBreves = !verBreves; await D.temario(n); cont.replaceChildren(); bloque(cont, x, n); } }, icono('rayo'), verBreves ? 'Ocultar los resúmenes' : 'Repasar solo los resúmenes'));
  for (const s of b.subtemas) {
    const aps = x.apartados.filter((a) => a.subtema === s.id && (!es || a.esencial));
    if (!aps.length) continue;
    anade(cont, h('div', { class: 'tarjeta' }, h('h2', null, s.titulo),
      h('ul', { class: 'lista' }, aps.map((a) => { const qs = x.pregDeApartado(a.id); const dom = qs.filter((q) => estadoPregunta(q, e) === 'dominada').length;
        return h('li', null, h('a', { class: 'item', href: `#/temario/${a.id}` },
          h('span', { class: 'punto-estado' + (e.leidos[a.id] ? ' leido' : ''), 'aria-label': e.leidos[a.id] ? 'Leído' : 'Sin leer', html: e.leidos[a.id] ? ico.ok : '' }),
          h('span', { class: 'crece' }, h('div', { class: 'titulo' }, a.titulo), h('div', { class: 'sub' }, `${dom} de ${qs.length} preguntas dominadas`, a.ampliacion ? ' · ampliación' : !es && a.esencial ? ' · esencial' : null), breves && breves.get(a.id) ? h('ul', { class: 'breve-lista' }, breves.get(a.id).map((f) => h('li', { html: md(f) }))) : null),
          icono('flecha'))); }))));
  }
}

// ---------- Apartado ----------
async function apartado(cont, x, id) {
  const meta = x.aptPorId.get(id);
  if (!meta) { reemplaza('#/temario'); return; }
  const [t, rec] = await Promise.all([D.temario(meta.bloque), recursos()]);
  const a = t.apartados.find((y) => y.id === id);
  const b = x.bloquePorN.get(meta.bloque);
  const ruta = x.apartados.filter((y) => y.id === id || !soloEsencial() || y.esencial), pos = ruta.findIndex((y) => y.id === id);
  const ant = ruta[pos - 1], sig = ruta[pos + 1], prosa = pintarApartado(a, rec);
  const refB = `#/temario/b${String(meta.bloque).padStart(2, '0')}`;
  const pie = h('div');
  const pintarPie = () => {
    const e = st(), leido = !!e.leidos[id];
    const qs = x.pregDeApartado(id); const dom = qs.filter((q) => estadoPregunta(q, e) === 'dominada').length;
    pon(pie, 
      h('div', { class: 'tarjeta' },
        h('button', { class: 'btn bloque ' + (leido ? '' : 'pri'), type: 'button', 'aria-pressed': leido ? 'true' : 'false', onclick: () => { marcarLeido(id, !leido); pintarPie(); } }, leido ? [icono('ok'), 'Leído (pulsar para desmarcar)'] : 'Marcar como leído'),
        h('div', { style: 'height:10px' }),
        h('button', { class: 'btn bloque', type: 'button', disabled: !qs.length, onclick: () => iniciar({ tipo: 'apartado', apartado: id }) }, icono('test'), `Preguntas de este apartado (${qs.length})`),
        h('div', { class: 'peq tenue', style: 'margin:8px 0 4px' }, `${dom} de ${qs.length} preguntas dominadas`),
        barra([[pct(dom, qs.length), '']])),
      h('div', { class: 'rejilla dos' },
        ant ? h('a', { class: 'btn', href: `#/temario/${ant.id}` }, icono('atras'), 'Anterior') : h('span'),
        sig ? h('a', { class: 'btn', href: `#/temario/${sig.id}` }, 'Siguiente', icono('flecha')) : h('span')),
      h('p', { class: 'centro', style: 'margin-top:14px' }, h('button', { class: 'btn chico fantasma', type: 'button', onclick: () => dialogoReporte('apartado', id, `Apartado «${a.titulo}»`) }, 'Reportar un error en este apartado')));
  };
  anade(cont, 
    h('div', { class: 'migas' }, h('a', { href: '#/temario' }, 'Temario'), ' › ', h('a', { href: refB }, `${meta.bloque}. ${b.titulo}`), ' › ', (x.subPorId.get(meta.subtema) || {}).titulo || ''),
    cab(a.titulo, { atras: refB }),
    h('p', { class: 'articulos' }, (a.articulos || []).join(' · ')),
    barraVoz(prosa), h('div', { class: 'tarjeta' }, prosa),
    pie);
  pintarPie();
}

// ---------- Buscador ----------
let INDICE = null;
const trozosTexto = (a) => { // frases, filas y cajas del apartado, para enseñar la que contiene lo buscado
  const p = [];
  for (const b of a.bloques || []) { if (b.x && b.t !== 'h') p.push(b.x); if (b.items) p.push(...b.items.map((i) => i.x || i)); if (b.filas) for (const f of b.filas) p.push(f.join(' · ')); }
  return p.map((t) => sinMarcas(t));
};
async function indiceBusqueda(x) {
  if (INDICE) return INDICE;
  const [bloques, rec] = await Promise.all([D.temarioCompleto(), recursos()]);
  const tablas = (a) => (a.bloques || []).filter((b) => b.t === 'tabla' && rec.norm.tablas[b.ref]).map((b) => { const t = rec.norm.tablas[b.ref]; return [t.titulo, ...t.columnas, ...t.filas.flat().filter((c) => typeof c === 'string' && !c.startsWith('@'))].join(' '); }).join(' ');
  const apartados = B.preparar(bloques.flatMap((t) => t.apartados.map((a) => { const m = x.aptPorId.get(a.id) || {}; const p = trozosTexto(a);
    return { a, bloque: t.bloque, partes: p, extra: m.esencial ? 1.25 : m.ampliacion ? 0.8 : 1, campos: { titulo: a.titulo, claves: B.ETIQUETAS[a.id] || '', breve: sinMarcas((a.breve || []).join(' ')), cuerpo: p.join(' ') + ' ' + tablas(a) } }; })));
  const senales = B.preparar(rec.sen.senales.map((s) => ({ s, campos: { titulo: `${s.id} ${s.nombre}`, cuerpo: s.significado } })));
  return (INDICE = { apartados, senales });
}
const resaltado = (texto, pal) => B.trozos(texto, pal).map(([t, si]) => (si ? h('mark', null, t) : t));
// El trozo del apartado con más palabras de las buscadas
function fragmento(r) {
  let mejor = '', max = 0;
  for (const p of r.f.partes) { const c = new Set(B.claves(p)); let n = 0; for (const w of r.palabras) for (const t of c) if (t === w || (w.length >= 4 && t.startsWith(w))) { n++; break; } if (n > max) { max = n; mejor = p; } }
  if (!max) mejor = sinMarcas((r.f.a.breve || r.f.partes)[0] || '');
  return mejor.length > 170 ? mejor.slice(0, mejor.lastIndexOf(' ', 165)) + '…' : mejor;
}
export async function buscar(cont, _p, consulta) {
  const x = await D.indice(), q0 = consulta.get('q') || '', zona = h('div');
  anade(cont, cab('Buscar', { atras: '#/temario' }), h('div', { class: 'tarjeta' }, formBuscar(q0)), zona);
  if (norm(q0).trim().length < 2) { anade(zona, vacio('Escribe al menos dos letras.')); return; }
  const ind = await indiceBusqueda(x), { lista: res, completas } = B.buscarEn(ind.apartados, q0), rs = B.buscarEn(ind.senales, q0), sen = rs.completas ? rs.lista.slice(0, 12) : [];
  if (!res.length && !sen.length) { anade(zona, vacio(`Sin resultados para «${q0}». Prueba con otra palabra.`)); return; }
  const codigo = /^\s*[a-z]\s?-?\s?\d+[a-z]?\s*$/i.test(q0);
  const cajaSen = sen.length ? h('div', { class: 'tarjeta' }, h('h2', null, 'Señales'), h('div', { class: 'cat-senales' }, sen.map((r) => miniSenal(r.f.s)))) : null;
  if (codigo) anade(zona, cajaSen);
  if (res.length) {
    const fila = (r, i) => h('li', null, h('a', { class: 'item', href: `#/temario/${r.f.a.id}` }, h('span', { class: 'num' }, r.f.bloque),
      h('span', { class: 'crece' }, h('div', { class: 'titulo' }, resaltado(r.f.a.titulo, r.palabras)), h('div', { class: 'sub' + (i < 3 ? ' directa' : '') }, resaltado(i < 3 && r.f.a.breve ? sinMarcas(r.f.a.breve.join(' ')) : fragmento(r), r.palabras))), icono('flecha')));
    if (!completas) anade(zona, h('p', { class: 'tenue peq' }, 'Ningún apartado tiene todo lo que has escrito. Estos son los que más se acercan.'));
    anade(zona, h('div', { class: 'tarjeta' }, h('h2', null, 'Lo más directo'), h('ul', { class: 'lista' }, res.slice(0, 3).map(fila))));
    if (!codigo) anade(zona, cajaSen);
    if (res.length > 3) {
      const ul = h('ul', { class: 'lista' }), mas = h('button', { class: 'btn bloque', type: 'button', style: 'margin-top:10px' }); let n = 3;
      const echa = (k) => { anade(ul, res.slice(n, n + k).map((r) => fila(r, 9))); n += k; mas.hidden = n >= res.length; mas.textContent = `Ver más (${res.length - n})`; };
      mas.onclick = () => echa(20); echa(9);
      anade(zona, h('div', { class: 'tarjeta' }, h('h2', null, 'También aparece en'), ul, mas));
    }
  } else if (!codigo) anade(zona, cajaSen);
}

// ---------- Novedades normativas ----------
export async function novedades(cont) {
  const [x, nov] = await Promise.all([D.indice(), D.novedades()]);
  anade(cont, cab('Novedades normativas', { atras: '#/temario' }),
    h('p', { class: 'tenue' }, `Cambios recientes que afectan al examen. Normativa verificada a fecha ${fecha(x.verificada)}.`));
  for (const n of nov.items || []) {
    const tram = n.estado === 'tramitacion';
    anade(cont, h('div', { class: 'tarjeta' },
      h('div', { class: 'fila envuelve', style: 'margin-bottom:6px' }, tram ? chip('En tramitación, no vigente', 'mal') : chip('Vigente', 'ok'), n.fecha ? chip(tram ? n.fecha : `Desde el ${fecha(n.fecha, true)}`) : null),
      h('h2', null, n.titulo),
      n.norma ? h('p', { class: 'articulos' }, n.norma) : null,
      h('div', { class: 'prosa' }, (n.texto || []).map((p) => (Array.isArray(p) ? h('ul', null, p.map((i) => h('li', { html: md(i) }))) : h('p', { html: md(p) })))),
      tram ? h('div', { class: 'caja aviso' }, h('span', { class: 'rot' }, 'No entra en las preguntas'), 'No está en vigor. La app lo recoge solo como aviso; las preguntas siguen la norma vigente.') : null,
      (n.apartados || []).filter((id) => x.aptPorId.has(id)).length ? h('div', { class: 'fila envuelve' }, n.apartados.filter((id) => x.aptPorId.has(id)).map((id) => h('a', { class: 'btn chico', href: `#/temario/${id}` }, x.aptPorId.get(id).titulo))) : null));
  }
}
