// Temario: índice de bloques, bloque, apartado, buscador y novedades normativas.
import { st, marcarLeido } from '../store.js';
import * as D from '../data.js';
import { h, ico, barra, chip, cab, pct, md, esc, norm, sinMarcas, fecha, vacio, pon, anade } from '../ui.js';
import { estadoPregunta, resumen } from '../stats.js';
import { pintarApartado, recursos, dialogoReporte, miniSenal } from '../contenido.js';
import { iniciar } from '../quiz.js';

const icono = (n) => h('span', { html: ico[n], style: 'display:contents' });

export async function render(cont, [param]) {
  const x = await D.indice();
  if (!param) return indiceTemario(cont, x);
  if (/^b\d+$/.test(param)) return bloque(cont, x, Number(param.slice(1)));
  return apartado(cont, x, param);
}

function formBuscar(q = '') {
  const inp = h('input', { type: 'search', name: 'q', placeholder: 'Buscar en el temario…', value: q, 'aria-label': 'Buscar en el temario', autocomplete: 'off' });
  return h('form', { class: 'fila', role: 'search', onsubmit: (ev) => { ev.preventDefault(); const v = inp.value.trim(); if (v) location.hash = '#/buscar?q=' + encodeURIComponent(v); } },
    h('div', { class: 'crece' }, inp), h('button', { class: 'icono-btn', type: 'submit', 'aria-label': 'Buscar', html: ico.buscar }));
}

// ---------- Índice ----------
function indiceTemario(cont, x) {
  const e = st(), r = resumen(x, e);
  anade(cont, cab('Temario'),
    h('div', { class: 'tarjeta' }, formBuscar(),
      h('div', { class: 'fila entre', style: 'margin-top:12px' },
        h('span', { class: 'tenue peq' }, `${r.apartados.leidos} de ${r.apartados.total} apartados leídos`),
        h('a', { href: '#/novedades', class: 'peq' }, 'Novedades normativas')),
      barra([[pct(r.apartados.leidos, r.apartados.total), '']])),
    h('div', { class: 'tarjeta' }, h('ul', { class: 'lista' }, x.bloques.map((b) => { const s = r.bloques.get(b.n);
      return h('li', null, h('a', { class: 'item', href: `#/temario/b${String(b.n).padStart(2, '0')}` },
        h('span', { class: 'num' }, b.n),
        h('span', { class: 'crece' }, h('div', { class: 'titulo' }, b.titulo), h('div', { class: 'sub' }, `${s.leidos} de ${s.apartados} apartados leídos · ${s.pDom} de ${s.puntos} puntos dominados`), barra([[pct(s.leidos, s.apartados), '']])),
        icono('flecha'))); }))));
}

// ---------- Bloque ----------
function bloque(cont, x, n) {
  const b = x.bloquePorN.get(n);
  if (!b) { location.replace('#/temario'); return; }
  const e = st();
  anade(cont, h('div', { class: 'migas' }, h('a', { href: '#/temario' }, 'Temario')), cab(`${n}. ${b.titulo}`, { atras: '#/temario' }));
  for (const s of b.subtemas) {
    const aps = x.apartados.filter((a) => a.subtema === s.id);
    if (!aps.length) continue;
    anade(cont, h('div', { class: 'tarjeta' }, h('h2', null, s.titulo),
      h('ul', { class: 'lista' }, aps.map((a) => { const qs = x.pregDeApartado(a.id); const dom = qs.filter((q) => estadoPregunta(q, e) === 'dominada').length;
        return h('li', null, h('a', { class: 'item', href: `#/temario/${a.id}` },
          h('span', { class: 'punto-estado' + (e.leidos[a.id] ? ' leido' : ''), 'aria-label': e.leidos[a.id] ? 'Leído' : 'Sin leer', html: e.leidos[a.id] ? ico.ok : '' }),
          h('span', { class: 'crece' }, h('div', { class: 'titulo' }, a.titulo), h('div', { class: 'sub' }, `${dom} de ${qs.length} preguntas dominadas`, a.ampliacion ? ' · ampliación' : null)),
          icono('flecha'))); }))));
  }
}

// ---------- Apartado ----------
async function apartado(cont, x, id) {
  const meta = x.aptPorId.get(id);
  if (!meta) { location.replace('#/temario'); return; }
  const [t, rec] = await Promise.all([D.temario(meta.bloque), recursos()]);
  const a = t.apartados.find((y) => y.id === id);
  const b = x.bloquePorN.get(meta.bloque);
  const pos = x.apartados.findIndex((y) => y.id === id);
  const ant = x.apartados[pos - 1], sig = x.apartados[pos + 1];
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
    h('div', { class: 'tarjeta' }, pintarApartado(a, rec)),
    pie);
  pintarPie();
}

// ---------- Buscador ----------
function textoDe(a) {
  const p = [a.titulo];
  for (const b of a.bloques || []) { if (b.x) p.push(b.x); if (b.items) p.push(...b.items); if (b.filas) for (const f of b.filas) p.push(f.join(' ')); if (b.cab) p.push(b.cab.join(' ')); }
  return sinMarcas(p.join(' \n '));
}
function recorte(texto, terminos) {
  const n = norm(texto);
  let pos = -1; for (const t of terminos) { const i = n.indexOf(t); if (i >= 0 && (pos < 0 || i < pos)) pos = i; }
  const ini = Math.max(0, pos - 60), fin = Math.min(texto.length, Math.max(pos, 0) + 140);
  let frag = texto.slice(ini, fin), nf = norm(frag), out = '', i = 0;
  // Resalta los términos (la normalización conserva la longitud carácter a carácter salvo tildes combinadas, que aquí no hay)
  while (i < frag.length) {
    const t = terminos.find((tt) => nf.startsWith(tt, i));
    if (t) { out += `<mark>${esc(frag.slice(i, i + t.length))}</mark>`; i += t.length; } else { out += esc(frag[i]); i++; }
  }
  return (ini > 0 ? '…' : '') + out + (fin < texto.length ? '…' : '');
}
export async function buscar(cont, _p, consulta) {
  const x = await D.indice();
  const q0 = consulta.get('q') || '';
  const zona = h('div');
  anade(cont, cab('Buscar', { atras: '#/temario' }), h('div', { class: 'tarjeta' }, formBuscar(q0)), zona);
  const terminos = norm(q0).split(/\s+/).filter((t) => t.length >= 2);
  if (!terminos.length) { anade(zona, vacio('Escribe al menos dos letras.')); return; }
  const [bloques, rec] = await Promise.all([D.temarioCompleto(), recursos()]);
  const res = [];
  for (const t of bloques) for (const a of t.apartados) {
    const txt = textoDe(a), n = norm(txt), nt = norm(a.titulo);
    if (!terminos.every((tt) => n.includes(tt))) continue;
    let peso = 0; for (const tt of terminos) { if (nt.includes(tt)) peso += 10; peso += Math.min(5, n.split(tt).length - 1); }
    res.push({ a, bloque: t.bloque, peso, frag: recorte(txt, terminos) });
  }
  res.sort((p, q) => q.peso - p.peso);
  const sen = rec.sen.senales.filter((s) => { const n = norm(`${s.id} ${s.nombre} ${s.significado}`); return terminos.every((tt) => n.includes(tt)); }).slice(0, 12);
  if (!res.length && !sen.length) { anade(zona, vacio(`Sin resultados para «${q0}».`)); return; }
  if (res.length) anade(zona, h('div', { class: 'tarjeta' }, h('h2', null, `${res.length} ${res.length === 1 ? 'apartado' : 'apartados'}`),
    h('ul', { class: 'lista' }, res.slice(0, 60).map((r) => h('li', null, h('a', { class: 'item', href: `#/temario/${r.a.id}` },
      h('span', { class: 'num' }, r.bloque), h('span', { class: 'crece' }, h('div', { class: 'titulo' }, r.a.titulo), h('div', { class: 'sub', html: r.frag })), icono('flecha')))))));
  if (sen.length) anade(zona, h('div', { class: 'tarjeta' }, h('h2', null, 'Señales'), h('div', { class: 'cat-senales' }, sen.map((s) => miniSenal(s)))));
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
