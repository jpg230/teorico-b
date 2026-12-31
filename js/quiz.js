// Tests con corrección inmediata: selección de preguntas, pintado de la pregunta y motor del test.
import { st, guardar, registrarRespuesta, nuevaSesion, tocaRepaso, finDeDia } from './store.js';
import * as D from './data.js';
import { h, md, sinMarcas, ico, aviso, barra, chip, barajar, confirmar, guardia, soltar, reemplaza, cargando, pct, pon, anade } from './ui.js';
import { dibujar } from './escenas.js';
import { hayVoz, leer, parar, estado } from './voz.js';
import { modalApartado, dialogoReporte, recursos } from './contenido.js';

export const TRAMPAS = {
  dps: 'Detención, parada y estacionamiento',
  obligacion: 'Obligación, recomendación o prohibición',
  'podra-debera': '«Podrá» frente a «deberá»',
  cifras: 'Cifras próximas',
  excepciones: 'Excepciones',
  adelantamiento: 'Adelantamiento en convencional',
  senales: 'Prioridad entre señales',
  definiciones: 'Conceptos que se confunden',
};

// ---------- Selección ----------
// Prioriza las no vistas y las falladas; después, las contestadas hace más tiempo. Evita juntar preguntas del mismo punto.
// Con `falladas` se fija cuántas falladas entran (las que llevan más tiempo sin salir); el resto son nuevas mientras queden.
export function elegir(candidatos, n, { soloNuevas = false, falladas = null } = {}) {
  const e = st(), antes = (a, b) => (e.preg[a.id].ult || 0) - (e.preg[b.id].ult || 0);
  const sin = [], flojas = [], resto = [];
  for (const q of candidatos) {
    const p = e.preg[q.id];
    if (!p || !p.n) sin.push(q); else if (e.fallos[q.id] || !p.bien) flojas.push(q); else resto.push(q);
  }
  let orden;
  // Entre las no vistas, primero las de la ruta esencial
  const nuevas = (l) => { const m = barajar(l); return [...m.filter((q) => q.esencial), ...m.filter((q) => !q.esencial)]; };
  if (soloNuevas) orden = nuevas(sin);
  else {
    const f = barajar(flojas), s = nuevas(sin);
    const cupoF = Math.min(f.length, falladas ?? Math.max(1, Math.round(n * 0.3)));
    resto.sort(antes);
    if (falladas === null) orden = [...f.slice(0, cupoF), ...s, ...f.slice(cupoF), ...resto];
    else { f.sort(antes); orden = [...f.slice(0, cupoF), ...s, ...resto, ...f.slice(cupoF)]; }
  }
  const elegidas = [], puntos = new Set(), aplazadas = [];
  for (const q of orden) {
    if (elegidas.length >= n) break;
    if (q.puntos.some((p) => puntos.has(p))) { aplazadas.push(q); continue; }
    elegidas.push(q); q.puntos.forEach((p) => puntos.add(p));
  }
  for (const q of aplazadas) { if (elegidas.length >= n) break; elegidas.push(q); }
  return barajar(elegidas).map((q) => q.id);
}

// Describe un test y devuelve { titulo, ids, volver }
export async function componer(desc) {
  const x = await D.indice();
  const e = st();
  switch (desc.tipo) {
    case 'tema': {
      let c = x.preg, titulo = 'Test de todo el temario';
      if (desc.subtema) { c = c.filter((q) => q.subtema === desc.subtema); titulo = (x.subPorId.get(desc.subtema) || {}).titulo || 'Test por tema'; }
      else if (desc.bloque) { c = c.filter((q) => q.bloque === desc.bloque); titulo = (x.bloquePorN.get(desc.bloque) || {}).titulo || 'Test por tema'; }
      return { titulo, ids: elegir(c, desc.n || 10, { soloNuevas: !!desc.nuevas }), volver: '#/practica', vacio: desc.nuevas ? 'Ya has visto todas las preguntas de esta selección.' : 'No hay preguntas en esta selección.' };
    }
    case 'apartado': {
      const set = new Set(x.pregDeApartado(desc.apartado));
      const a = x.aptPorId.get(desc.apartado);
      return { titulo: a ? a.titulo : 'Preguntas del apartado', ids: elegir(x.pregTodas.filter((q) => set.has(q.id)), desc.n || 10), volver: `#/temario/${desc.apartado}`, vacio: 'Este apartado no tiene preguntas.' };
    }
    case 'rapido': return { titulo: 'Test rápido', ids: elegir(x.preg, 5, { falladas: 1 }), volver: '#/' };
    case 'fallos': {
      const ids = Object.keys(e.fallos).filter((q) => x.pregPorId.has(q)).sort((a, b) => (e.fallos[a].ts || 0) - (e.fallos[b].ts || 0)).slice(0, desc.n || 20);
      return { titulo: 'Repaso de mis fallos', ids: barajar(ids), volver: '#/fallos', vacio: 'No tienes fallos pendientes de repaso.' };
    }
    case 'repaso': {
      const lim = finDeDia(), l = x.preg.map((q) => [q.id, tocaRepaso(q.id, e)]).filter(([, t]) => t && t <= lim).sort((a, b) => a[1] - b[1]).slice(0, desc.n || 20);
      return { titulo: 'Repasos de hoy', ids: barajar(l.map(([id]) => id)), volver: '#/fallos', vacio: 'Hoy no toca ningún repaso.' };
    }
    case 'trampa': {
      const c = x.preg.filter((q) => (desc.trampa && desc.trampa !== 'todas' ? q.trampa === desc.trampa : !!q.trampa));
      return { titulo: desc.trampa && TRAMPAS[desc.trampa] ? 'Trampas: ' + TRAMPAS[desc.trampa] : 'Modo trampas', ids: elegir(c, desc.n || 10), volver: '#/trampas', vacio: 'No hay preguntas de este tipo.' };
    }
    case 'ids': return { titulo: desc.titulo || 'Test', ids: desc.ids.filter((q) => x.pregPorId.has(q)), volver: desc.volver || '#/' };
    default: return { titulo: 'Test', ids: [], volver: '#/' };
  }
}

// ---------- Test en curso (se conserva en sessionStorage para sobrevivir a una recarga) ----------
const CLAVE = 'teorico-b:test';
let TEST = null, previo = '';
function persistir() { try { if (TEST) sessionStorage.setItem(CLAVE, JSON.stringify(TEST)); else sessionStorage.removeItem(CLAVE); } catch { /* nada */ } }
export function testEnCurso() {
  if (!TEST) { try { TEST = JSON.parse(sessionStorage.getItem(CLAVE) || 'null'); } catch { TEST = null; } }
  return TEST;
}
export async function iniciar(desc) {
  const c = await componer(desc);
  if (!c.ids.length) { aviso(c.vacio || 'No hay preguntas disponibles.'); return false; }
  if (location.hash !== '#/test') previo = location.hash || '#/';
  TEST = { desc, previo, titulo: c.titulo, ids: c.ids, volver: c.volver, i: 0, resp: [], sesion: nuevaSesion(), avisos: [] };
  persistir();
  if (location.hash === '#/test') window.dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = '#/test';
  return true;
}
export function abandonar() { TEST = null; persistir(); }

// ---------- Pintado de una pregunta ----------
export function pintarPregunta(q, { elegida = null, corregir = false, alElegir = null, sen = null } = {}) {
  const cont = h('div', { class: 'pregunta' });
  if (q.senal && sen) { const s = sen.porId.get(q.senal); if (s && s.svg) anade(cont, h('div', { class: 'senal-preg', html: s.svg, role: 'img', 'aria-label': 'Señal a la que se refiere la pregunta' })); }
  const z = !q.senal && !q.imagen && sen && sen.escenas && sen.escenas[q.id];
  if (z) { let svg = ''; try { svg = dibujar(z, sen); } catch (err) { console.warn('Dibujo no disponible', q.id, err); } if (svg) anade(cont, h('div', { class: 'escena-preg', html: svg, role: 'img', 'aria-label': z.alt || 'Dibujo de la situación' })); }
  if (q.imagen) anade(cont, h('img', { class: 'imagen-preg', src: q.imagen, alt: 'Imagen de la pregunta' }));
  anade(cont, h('p', { class: 'enunciado' }, q.enunciado));
  anade(cont, h('div', { class: 'opciones', role: 'group', 'aria-label': 'Respuestas' }, q.opciones.map((t, i) => {
    let cls = 'opcion';
    if (corregir) { if (i === q.correcta) cls += ' correcta'; else if (i === elegida) cls += ' fallada'; } else if (i === elegida) cls += ' elegida';
    const porque = corregir && i !== q.correcta && q.porque_no && q.porque_no[i];
    return h('button', { class: cls, type: 'button', disabled: corregir || !alElegir, 'aria-pressed': i === elegida ? 'true' : 'false', onclick: () => alElegir && alElegir(i) },
      h('span', { class: 'letra' }, 'ABC'[i]),
      h('span', { class: 'crece' }, t, porque ? h('div', { class: 'porque' }, porque) : null));
  })));
  return cont;
}

export function pintarExplicacion(q, x, { elegida, extra = null } = {}) {
  const sinResp = elegida === null || elegida === undefined;
  const ok = elegida === q.correcta;
  const apt = q.oficial ? (q.puntos || []).map((p) => x.aptDePunto.get(p)).find(Boolean) : x.apartadoDePregunta(q.id);
  return h('div', { class: 'explica ' + (ok ? 'ok' : 'mal') },
    h('div', { class: 'veredicto' }, ok ? 'Correcto' : `${sinResp ? 'Sin responder' : 'Incorrecto'}. La respuesta correcta es la ${'ABC'[q.correcta]}.`),
    q.aviso ? h('p', null, chip('Ojo', 'duda'), ' ', q.aviso) : null,
    q.explicacion ? h('p', { html: md(q.explicacion) }) : null,
    q.norma ? h('p', { class: 'articulos' }, q.norma) : null,
    extra,
    h('div', { class: 'fila envuelve' },
      apt ? h('button', { class: 'btn chico', type: 'button', onclick: () => modalApartado(apt, q) }, h('span', { html: ico.libro, style: 'display:contents' }), 'Ver en el temario') : null,
      h('button', { class: 'btn chico fantasma', type: 'button', onclick: () => dialogoReporte('pregunta', q.id, `Pregunta ${q.id}`) }, 'Reportar')));
}

// Lectura en voz alta de la pregunta (sin corregir) o de la corrección
function partesVoz(q, elegida) {
  if (elegida === undefined) return [{ texto: q.enunciado }, ...q.opciones.map((o, i) => ({ texto: `Opción ${'ABC'[i]}: ${o}` }))];
  return [{ texto: elegida === q.correcta ? 'Correcto.' : `Incorrecto. La correcta es la ${'ABC'[q.correcta]}: ${q.opciones[q.correcta]}` }, ...(q.aviso ? [{ texto: q.aviso }] : []), { texto: sinMarcas(q.explicacion) }];
}
function botonesVoz(q, elegida) {
  if (!hayVoz) return null;
  const caja = h('div', { class: 'voz' });
  const auto = () => !!(st().ajustes || {}).vozAuto;
  const lee = () => leer(partesVoz(q, elegida), pinta);
  const pinta = () => pon(caja,
    h('button', { class: 'btn chico', type: 'button', onclick: () => (estado() === 'parado' ? lee() : parar()) }, h('span', { html: estado() === 'parado' ? ico.voz : ico.x, style: 'display:contents' }), estado() === 'parado' ? 'Escuchar' : 'Parar'),
    h('label', { class: 'interruptor peq' }, h('input', { type: 'checkbox', checked: auto(), onchange: (ev) => { const e = st(); e.ajustes = { ...e.ajustes, vozAuto: ev.target.checked, ts: Date.now() }; guardar(true); if (ev.target.checked) lee(); else parar(); } }), 'Leer siempre'));
  pinta(); if (auto()) lee();
  return caja;
}

// ---------- Vista del test ----------
export async function vistaTest(cont) {
  const t = testEnCurso();
  if (!t) { reemplaza('#/practica'); return; }
  document.body.classList.add('sin-nav');
  pon(cont, cargando());
  const [x, lista, rec] = await Promise.all([D.indice(), D.preguntas(t.ids), recursos()]);
  const porId = new Map(lista.map((q) => [q.id, q]));
  t.ids = t.ids.filter((id) => porId.has(id));
  let tecla = null;
  const limpiar = () => { soltar(salir); document.body.classList.remove('sin-nav'); if (tecla) document.removeEventListener('keydown', tecla); };

  const salir = async () => {
    if (t.i < t.ids.length && !(await confirmar('¿Seguro que quieres salir del test?', t.resp.length ? 'Las respuestas que ya has dado quedan guardadas.' : 'Todavía no has respondido ninguna pregunta.', { si: 'Salir', no: 'Seguir con el test', historia: false }))) return;
    const v = t.volver || '#/'; soltar(salir); abandonar();
    if (t.previo === v) history.back(); else reemplaza(v);
  };

  const pintar = () => {
    parar();
    if (t.i >= t.ids.length) return fin();
    const q = porId.get(t.ids[t.i]);
    const r = t.resp[t.i];
    const corregida = !!r;
    const responder = (i) => {
      if (t.resp[t.i]) return;
      const ok = i === q.correcta;
      const efecto = registrarRespuesta(q.id, ok, t.sesion);
      t.resp[t.i] = { r: i, ok, entra: efecto.entraEnFallos, sale: efecto.saleDeFallos, rep: efecto.repaso };
      persistir(); pintar();
    };
    const siguiente = () => { t.i++; persistir(); pintar(); window.scrollTo(0, 0); };
    const extra = r ? (r.entra ? h('p', null, chip('Añadida a tu banco de fallos', 'mal')) : r.sale ? h('p', null, chip('Sale de tu banco de fallos: vuelve a repasarse en 3 días', 'ok')) : r.rep ? h('p', null, chip(`Repaso superado: la verás de nuevo en ${r.rep} días`, 'ok')) : (!r.ok ? h('p', null, chip('Sigue en tu banco de fallos: contador a cero', 'mal')) : (st().fallos[q.id] ? h('p', null, chip('Un acierto más en otra sesión y sale del banco de fallos', 'duda')) : null))) : null;
    pon(cont, 
      h('div', { class: 'test-cab' },
        h('button', { class: 'icono-btn', type: 'button', 'aria-label': 'Salir del test', onclick: salir, html: ico.x }),
        h('div', { class: 'progreso' }, h('div', { class: 'peq tenue' }, `${t.titulo} · ${t.i + 1} de ${t.ids.length}`), barra([[pct(t.i + (corregida ? 1 : 0), t.ids.length), '']]))),
      pintarPregunta(q, { elegida: r ? r.r : null, corregir: corregida, alElegir: responder, sen: rec.sen }),
      botonesVoz(q, r ? r.r : undefined),
      corregida ? pintarExplicacion(q, x, { elegida: r.r, extra }) : h('p', { class: 'tenue peq solo-escritorio' }, 'Teclado: ', h('kbd', null, 'A'), ' ', h('kbd', null, 'B'), ' ', h('kbd', null, 'C'), ' o ', h('kbd', null, '1'), ' ', h('kbd', null, '2'), ' ', h('kbd', null, '3'), ' para responder; ', h('kbd', null, 'Intro'), ' para continuar.'),
      corregida ? h('div', { class: 'pie-test' }, h('button', { class: 'btn pri bloque', type: 'button', id: 'sig', onclick: siguiente }, t.i + 1 < t.ids.length ? 'Siguiente' : 'Ver resultado')) : null);
    if (tecla) document.removeEventListener('keydown', tecla);
    tecla = (ev) => {
      if (ev.ctrlKey || ev.metaKey || ev.altKey || document.querySelector('.modal-fondo') || /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
      const k = ev.key.toLowerCase();
      const i = { a: 0, b: 1, c: 2, 1: 0, 2: 1, 3: 2 }[k];
      if (i !== undefined && !t.resp[t.i]) { ev.preventDefault(); responder(i); }
      else if (k === 'enter' && t.resp[t.i] && !ev.target.closest?.('button, a, summary')) { ev.preventDefault(); siguiente(); }
    };
    document.addEventListener('keydown', tecla);
    if (corregida) cont.querySelector('#sig')?.focus({ preventScroll: true });
  };

  const fin = () => {
    if (tecla) { document.removeEventListener('keydown', tecla); tecla = null; }
    const ok = t.resp.filter((r) => r && r.ok).length, n = t.ids.length;
    const fallidas = t.ids.filter((id, i) => t.resp[i] && !t.resp[i].ok);
    const desc = t.desc, volver = t.volver || '#/';
    const repetir = async () => { abandonar(); if (!(await iniciar(desc))) location.hash = volver; };
    tecla = (ev) => { if (ev.key === 'Enter' && !document.querySelector('.modal-fondo') && ev.target.tagName !== 'BUTTON' && ev.target.tagName !== 'A') { ev.preventDefault(); repetir(); } };
    document.addEventListener('keydown', tecla);
    pon(cont, 
      h('div', { class: 'tarjeta resultado ' + (ok === n ? 'apto' : '') },
        h('div', { class: 'tenue' }, t.titulo),
        h('div', { class: 'nota' }, `${ok} de ${n}`),
        h('p', null, ok === n ? '¡Todas correctas!' : `${n - ok} ${n - ok === 1 ? 'fallo ha' : 'fallos han'} pasado a tu banco de fallos para repasar.`),
        barra([[pct(ok, n), ''], [pct(n - ok, n), 'b3']], true)),
      h('div', { class: 'rejilla' },
        h('button', { class: 'btn pri bloque', type: 'button', onclick: repetir }, desc.tipo === 'fallos' ? 'Seguir repasando fallos' : desc.tipo === 'repaso' ? 'Seguir con los repasos' : 'Otro test igual'),
        h('a', { class: 'btn bloque', href: volver, onclick: (ev) => { ev.preventDefault(); salir(); } }, 'Volver')),
      fallidas.length ? h('div', { class: 'tarjeta' }, h('h2', null, 'Repasa lo que has fallado'),
        h('ul', { class: 'lista' }, fallidas.map((id) => { const q = porId.get(id); const i = t.ids.indexOf(id);
          return h('li', null, h('details', { class: 'pleg', style: 'border:0' }, h('summary', null, h('span', { class: 'crece' }, q.enunciado), h('span', { html: ico.flecha, style: 'display:contents' })),
            pintarPregunta(q, { elegida: t.resp[i].r, corregir: true, sen: rec.sen }), pintarExplicacion(q, x, { elegida: t.resp[i].r }))); }))) : null);
    window.scrollTo(0, 0);
  };

  pintar();
  if (location.hash === '#/test') guardia(salir);
  return limpiar;
}
