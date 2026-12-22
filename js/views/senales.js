// Señales: catálogo consultable y tarjetas en los dos sentidos (señal → significado y significado → señal).
import { st, registrarSenal } from '../store.js';
import * as D from '../data.js';
import { h, ico, barra, chip, cab, pct, norm, barajar, vacio, pon, anade } from '../ui.js';
import { miniSenal, fichaSenal } from '../contenido.js';

const icono = (n) => h('span', { html: ico[n], style: 'display:contents' });

export async function render(cont, [modo]) {
  const sen = await D.senales();
  if (modo === 'tarjetas') return tarjetas(cont, sen);
  return catalogo(cont, sen);
}

// ---------- Catálogo ----------
function catalogo(cont, sen) {
  let familia = 'todas', texto = '', soloNuevas = false;
  const zona = h('div');
  const sel = h('select', { 'aria-label': 'Familia de señales', onchange: (ev) => { familia = ev.target.value; pintar(); } },
    h('option', { value: 'todas' }, `Todas las familias (${sen.senales.length})`),
    sen.familias.map((f) => h('option', { value: f.id }, `${f.titulo} (${sen.senales.filter((s) => s.familia === f.id).length})`)));
  const inp = h('input', { type: 'search', placeholder: 'Buscar por nombre o código…', 'aria-label': 'Buscar señal', oninput: (ev) => { texto = norm(ev.target.value); pintar(); } });
  const chk = h('input', { type: 'checkbox', onchange: (ev) => { soloNuevas = ev.target.checked; pintar(); } });
  const pintar = () => {
    const grupos = sen.familias.filter((f) => familia === 'todas' || f.id === familia).map((f) => ({ f, l: sen.senales.filter((s) => s.familia === f.id && (!soloNuevas || s.nueva) && (!texto || norm(`${s.id} ${s.nombre} ${s.significado}`).includes(texto))) })).filter((g) => g.l.length);
    pon(zona, ...(grupos.length ? grupos.map((g) => h('div', { class: 'tarjeta' }, h('h2', null, g.f.titulo, ' ', chip(String(g.l.length))),
      g.f.desc ? h('p', { class: 'tenue peq' }, g.f.desc) : null,
      h('div', { class: 'cat-senales' }, g.l.map((s) => { const b = miniSenal(s); if (s.nueva) b.append(chip('Nueva', 'info')); return b; }))))
      : [vacio('Ninguna señal coincide con la búsqueda.')]));
  };
  anade(cont, cab('Señales'),
    h('div', { class: 'tarjeta' },
      h('a', { class: 'btn pri bloque', href: '#/senales/tarjetas' }, icono('senal'), 'Practicar con tarjetas'),
      h('div', { style: 'height:12px' }), sel, h('div', { style: 'height:8px' }), inp,
      h('label', { class: 'interruptor' }, chk, h('span', null, `Solo nuevas o modificadas en 2025 (${sen.senales.filter((s) => s.nueva).length})`))),
    zona);
  pintar();
}

// ---------- Tarjetas ----------
function tarjetas(cont, sen) {
  const conDibujo = sen.senales.filter((s) => s.svg);
  let sentido = 'a', familia = 'todas', ronda = null;
  const zona = h('div');
  const e = st();

  const candidatos = () => conDibujo.filter((s) => familia === 'todas' || s.familia === familia);
  const nuevaRonda = () => {
    const pool = candidatos();
    // Primero las nunca vistas y las más falladas
    const peso = (s) => { const r = e.senales[s.id]; return !r ? 0 : r.ko > r.ok ? 1 : 2 + (r.ult || 0) / 1e13; };
    const orden = barajar(pool).sort((a, b) => peso(a) - peso(b)).slice(0, 10);
    ronda = { cartas: barajar(orden).map((s) => {
      // Distractores: de la misma familia si hay bastantes, para que sean verosímiles
      const misma = barajar(conDibujo.filter((o) => o.familia === s.familia && o.id !== s.id && o.nombre !== s.nombre));
      const otras = barajar(conDibujo.filter((o) => o.familia !== s.familia && o.nombre !== s.nombre));
      const ops = barajar([s, ...[...misma, ...otras].slice(0, 2)]);
      return { s, ops, r: null };
    }), i: 0 };
    pintar();
  };
  const pintar = () => {
    if (!ronda) return inicio();
    if (ronda.i >= ronda.cartas.length) return fin();
    const c = ronda.cartas[ronda.i];
    const responder = (o) => { if (c.r) return; c.r = o; registrarSenal(c.s.id, o.id === c.s.id); pintar(); };
    const clase = (o) => 'opcion' + (c.r ? (o.id === c.s.id ? ' correcta' : o === c.r ? ' fallada' : '') : '');
    pon(zona, 
      h('div', { class: 'test-cab' }, h('button', { class: 'icono-btn', type: 'button', 'aria-label': 'Terminar', onclick: () => { ronda = null; pintar(); }, html: ico.x }),
        h('div', { class: 'progreso' }, h('div', { class: 'peq tenue' }, `Tarjeta ${ronda.i + 1} de ${ronda.cartas.length}`), barra([[pct(ronda.i + (c.r ? 1 : 0), ronda.cartas.length), '']]))),
      sentido === 'a'
        ? [h('div', { class: 'senal-grande', html: c.s.svg }), h('p', { class: 'enunciado' }, '¿Qué indica esta señal?'),
          h('div', { class: 'opciones' }, c.ops.map((o, i) => h('button', { class: clase(o), type: 'button', disabled: !!c.r, onclick: () => responder(o) }, h('span', { class: 'letra' }, 'ABC'[i]), h('span', { class: 'crece' }, o.nombre))))]
        : [h('p', { class: 'enunciado' }, `¿Cuál es la señal de «${c.s.nombre}»?`),
          h('div', { class: 'opciones imagenes' }, c.ops.map((o, i) => h('button', { class: clase(o), type: 'button', disabled: !!c.r, 'aria-label': `Opción ${'ABC'[i]}`, onclick: () => responder(o) }, h('span', { html: o.svg, style: 'display:contents' }), h('span', { class: 'letra' }, 'ABC'[i]))))],
      c.r ? h('div', { class: 'explica ' + (c.r.id === c.s.id ? 'ok' : 'mal') },
        h('div', { class: 'veredicto' }, c.r.id === c.s.id ? 'Correcto' : 'Incorrecto'),
        h('p', null, h('strong', null, `${c.s.id}. ${c.s.nombre}. `), c.s.significado),
        c.r.id !== c.s.id ? h('p', { class: 'peq' }, `Has elegido ${c.r.id}: ${c.r.nombre}.`) : null,
        h('button', { class: 'btn chico', type: 'button', onclick: () => fichaSenal(c.s) }, 'Ver ficha')) : null,
      c.r ? h('div', { class: 'pie-test' }, h('button', { class: 'btn pri bloque', type: 'button', id: 'sig', onclick: () => { ronda.i++; pintar(); window.scrollTo(0, 0); } }, ronda.i + 1 < ronda.cartas.length ? 'Siguiente' : 'Ver resultado')) : null);
    if (c.r) zona.querySelector('#sig')?.focus({ preventScroll: true });
  };
  const fin = () => {
    const ok = ronda.cartas.filter((c) => c.r && c.r.id === c.s.id).length, n = ronda.cartas.length;
    const mal = ronda.cartas.filter((c) => c.r && c.r.id !== c.s.id);
    pon(zona, 
      h('div', { class: 'tarjeta resultado ' + (ok === n ? 'apto' : '') }, h('div', { class: 'nota' }, `${ok} de ${n}`), barra([[pct(ok, n), ''], [pct(n - ok, n), 'b3']], true)),
      h('div', { class: 'rejilla dos', style: 'margin-bottom:14px' }, h('button', { class: 'btn pri', type: 'button', onclick: nuevaRonda }, 'Otra ronda'), h('button', { class: 'btn', type: 'button', onclick: () => { ronda = null; pintar(); } }, 'Cambiar opciones')),
      mal.length ? h('div', { class: 'tarjeta' }, h('h2', null, 'Repasa estas señales'), h('div', { class: 'cat-senales' }, mal.map((c) => miniSenal(c.s)))) : null);
  };
  const inicio = () => {
    const vistas = conDibujo.filter((s) => e.senales[s.id]).length;
    const seg = h('div', { class: 'segmentos', role: 'group', 'aria-label': 'Sentido de las tarjetas' },
      [['a', 'Señal → significado'], ['b', 'Significado → señal']].map(([k, t]) => h('button', { type: 'button', 'aria-pressed': sentido === k ? 'true' : 'false', onclick: () => { sentido = k; inicio(); } }, t)));
    const sel = h('select', { 'aria-label': 'Familia', onchange: (ev) => { familia = ev.target.value; } },
      h('option', { value: 'todas', selected: familia === 'todas' }, 'Todas las familias'),
      sen.familias.filter((f) => conDibujo.some((s) => s.familia === f.id)).map((f) => h('option', { value: f.id, selected: familia === f.id }, f.titulo)));
    pon(zona, h('div', { class: 'tarjeta' },
      h('p', { class: 'tenue' }, `Rondas de 10 tarjetas. Salen primero las señales que no has visto y las que más fallas. Has practicado ${vistas} de ${conDibujo.length}.`),
      seg, h('div', { style: 'height:10px' }), sel, h('div', { style: 'height:12px' }),
      h('button', { class: 'btn pri bloque', type: 'button', disabled: conDibujo.length < 3, onclick: nuevaRonda }, 'Empezar')));
  };
  const tecla = (ev) => {
    if (!ronda || ronda.i >= ronda.cartas.length || document.querySelector('.modal-fondo') || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const c = ronda.cartas[ronda.i], k = ev.key.toLowerCase(), i = { a: 0, b: 1, c: 2, 1: 0, 2: 1, 3: 2 }[k];
    if (i !== undefined && !c.r) { ev.preventDefault(); zona.querySelectorAll('.opcion')[i]?.click(); }
  };
  document.addEventListener('keydown', tecla);
  anade(cont, cab('Tarjetas de señales', { atras: '#/senales' }), zona);
  pintar();
  return () => document.removeEventListener('keydown', tecla);
}
