// Simulacro de examen: sin corrección hasta entregar o agotar el tiempo; navegación libre, dudosas y reanudación.
import { st, guardar, guardarSimulacro, registrarRespuesta, nuevaSesion } from '../store.js';
import * as D from '../data.js';
import { reemplaza, h, ico, barra, chip, cab, pct, mmss, fecha, barajar, confirmar, guardia, soltar, aviso, cargando, pon, anade } from '../ui.js';
import { pintarPregunta, pintarExplicacion, iniciar } from '../quiz.js';
import { recursos } from '../contenido.js';
import { reparto } from '../oficiales.js';

const icono = (n) => h('span', { html: ico[n], style: 'display:contents' });

// Cuántas preguntas toca a cada bloque: según lo contado en los test de la DGT o, si no hay bastantes, por igual
function cupos(N, bloques, rep) {
  if (!rep || !rep.fiable) {
    const base = Math.floor(N / bloques.length), cupo = new Map(bloques.map((b) => [b.n, base]));
    for (const b of barajar(bloques).slice(0, N - base * bloques.length)) cupo.set(b.n, base + 1);
    return cupo;
  }
  const f = barajar(bloques).map((b) => { const v = (N * (rep.n.get(b.n) || 0)) / rep.total; return { n: b.n, ent: Math.floor(v), res: v % 1 }; }).sort((a, b) => b.res - a.res);
  let faltan = N - f.reduce((s, y) => s + y.ent, 0);
  const cupo = new Map(f.map((y) => [y.n, y.ent + (faltan-- > 0 ? 1 : 0)]));
  // Ningún bloque se queda fuera: el que saldría con cero toma una del que más tiene
  for (const [k, v] of cupo) if (!v) { const mayor = [...cupo].sort((a, b) => b[1] - a[1])[0][0]; cupo.set(mayor, cupo.get(mayor) - 1); cupo.set(k, 1); }
  return cupo;
}

// Preguntas al azar repartidas entre los bloques, sin repetir punto del mapa
async function componer(x) {
  const N = x.examen.preguntas, bloques = x.bloques.filter((b) => x.preg.some((q) => q.bloque === b.n));
  const cupo = cupos(N, bloques, await reparto(x));
  const ids = [], puntos = new Set();
  for (const b of bloques) {
    // Predomina la ruta esencial, como en el examen. Los carteles de orientación menos habituales (señal con dificultad 3) solo entran de vez en cuando
    const pool = barajar(x.preg.filter((q) => q.bloque === b.n && !(q.senal && q.dif === 3 && Math.random() > 0.1) && (q.esencial || Math.random() < 0.3)));
    let n = 0; const resto = [];
    for (const q of pool) { if (n >= cupo.get(b.n)) break; if (q.puntos.some((p) => puntos.has(p))) { resto.push(q); continue; } ids.push(q.id); q.puntos.forEach((p) => puntos.add(p)); n++; }
    for (const q of resto) { if (n >= cupo.get(b.n)) break; ids.push(q.id); n++; }
  }
  // Si algún bloque no llega a su cupo, se completa con preguntas de cualquier otro
  if (ids.length < N) { const ya = new Set(ids); for (const q of barajar(x.preg)) { if (ids.length >= N) break; if (!ya.has(q.id)) ids.push(q.id); } }
  return barajar(ids);
}

export async function render(cont, [modo, idRes]) {
  const x = await D.indice();
  if (modo === 'resultado') return resultado(cont, x, idRes);
  const e = st();
  if (e.simulacroEnCurso && e.simulacroEnCurso.activo) return examen(cont, x);
  return portada(cont, x);
}

// ---------- Portada ----------
function portada(cont, x) {
  const e = st(), ex = x.examen, sc = e.simulacroEnCurso;
  const empezar = async () => {
    if (sc && !(await confirmar('Empezar un simulacro nuevo', 'Tienes un simulacro a medias. Si empiezas otro, el anterior se descarta.', { si: 'Empezar otro', peligro: true }))) return;
    const ids = await componer(x);
    e.simulacroEnCurso = { id: `${e.dispositivo}-${Date.now().toString(36)}`, inicio: Date.now(), preguntas: ids, respuestas: ids.map(() => null), dudosas: ids.map(() => false), restante: ex.minutos * 60, actual: 0, activo: true };
    guardar(true); window.dispatchEvent(new HashChangeEvent('hashchange'));
  };
  const reanudar = () => { sc.activo = true; guardar(true); window.dispatchEvent(new HashChangeEvent('hashchange')); };
  const hechos = e.simulacros.filter((s) => !s.oficial).reverse();
  anade(cont, cab('Simulacro de examen', { atras: '#/mas' }),
    h('div', { class: 'tarjeta' },
      h('div', { class: 'datos', style: 'margin-bottom:12px' },
        h('div', { class: 'dato' }, h('b', null, ex.preguntas), h('span', null, 'preguntas')),
        h('div', { class: 'dato' }, h('b', null, ex.minutos), h('span', null, 'minutos')),
        h('div', { class: 'dato' }, h('b', null, ex.fallosMax), h('span', null, 'fallos como máximo'))),
      h('p', { class: 'tenue' }, 'Como en el examen: preguntas de todos los bloques, tres opciones, sin corrección hasta que entregues o se acabe el tiempo. Puedes moverte entre preguntas, marcar las dudosas y cambiar la respuesta. Si cierras la app, podrás reanudarlo.'),
      sc ? h('div', { class: 'rejilla' },
        h('button', { class: 'btn pri bloque', type: 'button', onclick: reanudar }, `Reanudar ${sc.oficial ? 'examen oficial' : 'simulacro'} (${sc.respuestas.filter((r) => r !== null).length} de ${sc.preguntas.length} respondidas, quedan ${mmss(sc.restante)})`),
        h('button', { class: 'btn bloque', type: 'button', onclick: empezar }, 'Empezar uno nuevo'))
        : h('button', { class: 'btn pri bloque', type: 'button', onclick: empezar }, 'Empezar simulacro')),
    h('div', { class: 'tarjeta' }, h('h2', null, 'Simulacros hechos'),
      hechos.length ? h('ul', { class: 'lista' }, hechos.map((s) => h('li', null, h(s.detalle ? 'a' : 'div', { class: 'item', href: s.detalle ? `#/simulacro/resultado/${s.id}` : null },
        chip(s.apto ? 'APTO' : 'NO APTO', s.apto ? 'ok' : 'mal'),
        h('span', { class: 'crece' }, h('div', { class: 'titulo' }, `${s.fallos} ${s.fallos === 1 ? 'fallo' : 'fallos'}`), h('div', { class: 'sub' }, `${fecha(s.ts)} · ${mmss(s.segundos)}`)),
        s.detalle ? icono('flecha') : null))))
        : h('p', { class: 'tenue' }, 'Todavía no has hecho ninguno.')));
}

// ---------- Examen ----------
async function examen(cont, x) {
  const e = st(), sc = e.simulacroEnCurso, ex = x.examen;
  document.body.classList.add('sin-nav');
  pon(cont, cargando());
  const [lista, rec] = await Promise.all([D.preguntas(sc.preguntas), recursos()]);
  const porId = new Map(lista.map((q) => [q.id, q]));
  if (sc.preguntas.some((id) => !porId.has(id))) { // p. ej. se ha quitado el archivo de exámenes: sin las preguntas no se puede corregir
    sc.activo = false; guardar(true); document.body.classList.remove('sin-nav');
    return pon(cont, cab('Examen a medias', { atras: '#/simulacro' }), h('div', { class: 'tarjeta' },
      h('p', null, sc.oficial ? 'Faltan las preguntas de este examen. Vuelve a cargar el archivo y podrás seguir donde lo dejaste.' : 'Este examen tiene preguntas que ya no están en la app. No se puede terminar.'),
      h('div', { class: 'fila envuelve' }, sc.oficial ? h('a', { class: 'btn pri', href: '#/oficiales' }, 'Cargar el archivo') : null,
        h('button', { class: 'btn', type: 'button', onclick: () => { e.simulacroEnCurso = null; guardar(true); location.hash = '#/'; } }, 'Descartar el examen'))));
  }
  let entregado = false, ultimo = Date.now(), ticks = 0;
  const N = sc.preguntas.length;

  const reloj = h('span', { class: 'reloj', role: 'timer', 'aria-label': 'Tiempo restante' }, mmss(sc.restante));
  const cuerpo = h('div');
  const mapa = h('div', { class: 'mapa-preg', role: 'group', 'aria-label': 'Preguntas del examen' });

  const ir = (i) => { sc.actual = Math.max(0, Math.min(N - 1, i)); guardar(); pintar(); };
  const responder = (i) => { sc.respuestas[sc.actual] = i; guardar(); pintar(); };
  const dudosa = () => { sc.dudosas[sc.actual] = !sc.dudosas[sc.actual]; guardar(); pintar(); };

  const pintarMapa = () => pon(mapa, ...sc.preguntas.map((_, i) => h('button', { type: 'button', class: [sc.respuestas[i] !== null ? 'resp' : '', sc.dudosas[i] ? 'dud' : '', i === sc.actual ? 'act' : ''].join(' '),
    'aria-label': `Pregunta ${i + 1}${sc.respuestas[i] !== null ? ', respondida' : ', sin responder'}${sc.dudosas[i] ? ', dudosa' : ''}`, onclick: () => ir(i) }, i + 1)));

  const pintar = () => {
    const i = sc.actual, q = porId.get(sc.preguntas[i]);
    const resp = sc.respuestas.filter((r) => r !== null).length;
    const botones = () => [...cuerpo.querySelectorAll('button'), ...mapa.querySelectorAll('button')], foco = botones().indexOf(document.activeElement);
    pon(cuerpo, 
      h('div', { class: 'peq tenue', style: 'margin-bottom:6px' }, `Pregunta ${i + 1} de ${N} · ${resp} respondidas`, sc.dudosas[i] ? [' ', chip('Dudosa', 'duda')] : null),
      barra([[pct(resp, N), '']]),
      h('div', { style: 'height:12px' }),
      q ? pintarPregunta(q, { elegida: sc.respuestas[i], alElegir: responder, sen: rec.sen }) : h('p', null, 'Pregunta no disponible.'),
      h('div', { class: 'fila', style: 'margin-bottom:14px' },
        h('button', { class: 'btn crece', type: 'button', disabled: i === 0, onclick: () => ir(i - 1) }, 'Anterior'),
        h('button', { class: 'btn', type: 'button', 'aria-pressed': sc.dudosas[i] ? 'true' : 'false', onclick: dudosa }, icono('bandera'), sc.dudosas[i] ? 'Quitar duda' : 'Dudosa'),
        h('button', { class: 'btn pri crece', type: 'button', disabled: i === N - 1, onclick: () => ir(i + 1) }, 'Siguiente')));
    pintarMapa();
    if (foco >= 0) botones()[foco]?.focus({ preventScroll: true }); // con teclado o lector, no se pierde el sitio
  };

  const entregar = async (porTiempo = false) => {
    if (entregado) return;
    if (!porTiempo) {
      const sin = sc.respuestas.filter((r) => r === null).length, dud = sc.dudosas.filter(Boolean).length;
      const txt = `${sin ? `Te quedan ${sin} ${sin === 1 ? 'pregunta' : 'preguntas'} sin responder, que contarán como fallo. ` : ''}${dud ? `Tienes ${dud} marcada${dud === 1 ? '' : 's'} como dudosa${dud === 1 ? '' : 's'}. ` : ''}Después de entregar no podrás cambiar nada.`;
      if (!(await confirmar('Entregar el examen', txt, { si: 'Entregar' }))) return;
    }
    entregado = true; clearInterval(reloj_id);
    const sesion = nuevaSesion();
    let fallos = 0, sinResponder = 0; const porBloque = {}; const detalle = [];
    sc.preguntas.forEach((id, i) => {
      const q = porId.get(id); if (!q) return;
      const r = sc.respuestas[i], ok = r === q.correcta;
      const b = porBloque[q.bloque] || (porBloque[q.bloque] = { t: 0, ok: 0 }); b.t++; if (ok) b.ok++;
      if (!ok) fallos++;
      if (r === null) sinResponder++; else if (!q.oficial) registrarRespuesta(id, ok, sesion); // las no respondidas cuentan como fallo del examen, pero no entran en el banco
      detalle.push({ q: id, r, d: !!sc.dudosas[i] });
    });
    const sim = { id: sc.id, ts: Date.now(), total: N, fallos, sinResponder, apto: fallos <= ex.fallosMax, segundos: Math.round(ex.minutos * 60 - Math.max(0, sc.restante)), porBloque, detalle, porTiempo, ...(sc.oficial ? { oficial: sc.oficial, titulo: sc.titulo } : {}) };
    guardarSimulacro(sim);
    if (porTiempo) aviso('Se ha agotado el tiempo. Examen entregado.');
    soltar(salir); location.hash = `#/simulacro/resultado/${sim.id}`;
  };

  const pausar = () => { sc.activo = false; guardar(true); window.dispatchEvent(new HashChangeEvent('hashchange')); };
  const salir = async () => { if (await confirmar('¿Seguro que quieres salir del examen?', 'El tiempo se para y podrás seguir donde lo dejaste.', { si: 'Salir', no: 'Seguir con el examen', historia: false }) && !entregado) pausar(); };

  const tic = () => {
    const ahora = Date.now(), d = (ahora - ultimo) / 1000; ultimo = ahora;
    if (d < 5) sc.restante -= d; // si la app ha estado suspendida, ese tiempo no corre
    reloj.textContent = mmss(sc.restante);
    reloj.classList.toggle('poco', sc.restante <= 120);
    if (++ticks % 5 === 0) guardar();
    if (sc.restante <= 0) { sc.restante = 0; entregar(true); }
  };
  const reloj_id = setInterval(tic, 1000);

  const tecla = (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey || document.querySelector('.modal-fondo') || /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
    const k = ev.key.toLowerCase();
    const i = { a: 0, b: 1, c: 2, 1: 0, 2: 1, 3: 2 }[k];
    if (i !== undefined) { ev.preventDefault(); responder(i); }
    else if (k === 'enter' || k === 'arrowright') { if (ev.target.tagName === 'BUTTON' && k === 'enter') return; ev.preventDefault(); ir(sc.actual + 1); }
    else if (k === 'arrowleft') { ev.preventDefault(); ir(sc.actual - 1); }
    else if (k === 'd') { ev.preventDefault(); dudosa(); }
  };
  document.addEventListener('keydown', tecla);

  pon(cont, 
    h('div', { class: 'test-cab' },
      h('button', { class: 'icono-btn', type: 'button', 'aria-label': 'Pausar y salir', title: 'Pausar y salir (podrás reanudarlo)', onclick: pausar, html: ico.x }),
      h('div', { class: 'progreso' }, h('strong', null, sc.titulo || 'Simulacro de examen')), reloj),
    cuerpo,
    h('div', { class: 'tarjeta plana' }, h('div', { class: 'peq tenue', style: 'margin-bottom:8px' }, 'Azul: respondida · punto amarillo: dudosa'), mapa),
    h('button', { class: 'btn pri bloque', type: 'button', onclick: () => entregar(false) }, 'Entregar examen'),
    h('p', { class: 'tenue peq solo-escritorio', style: 'margin-top:10px' }, 'Teclado: ', h('kbd', null, 'A'), ' ', h('kbd', null, 'B'), ' ', h('kbd', null, 'C'), ' o ', h('kbd', null, '1'), ' ', h('kbd', null, '2'), ' ', h('kbd', null, '3'), ' responden; ', h('kbd', null, 'Intro'), ' o ', h('kbd', null, '→'), ' siguiente; ', h('kbd', null, '←'), ' anterior; ', h('kbd', null, 'D'), ' dudosa.'));
  pintar();
  if (location.hash === '#/simulacro') guardia(salir);
  return () => { soltar(salir); clearInterval(reloj_id); document.removeEventListener('keydown', tecla); document.body.classList.remove('sin-nav'); if (!entregado) guardar(true); };
}

// ---------- Resultado ----------
async function resultado(cont, x, id) {
  const e = st(), ex = x.examen;
  const s = e.simulacros.find((y) => y.id === id);
  if (!s) { reemplaza('#/simulacro'); return; }
  anade(cont, cab(s.titulo || 'Resultado', { atras: s.oficial ? '#/oficiales' : '#/simulacro' }),
    h('div', { class: 'tarjeta resultado ' + (s.apto ? 'apto' : 'noapto') },
      h('div', { class: 'nota' }, s.apto ? 'APTO' : 'NO APTO'),
      h('p', null, `${s.fallos} ${s.fallos === 1 ? 'fallo' : 'fallos'} de ${s.total} preguntas (máximo ${ex.fallosMax})${s.sinResponder ? `, ${s.sinResponder} sin responder` : ''}.`),
      h('p', { class: 'tenue peq' }, `${fecha(s.ts)} · tiempo empleado ${mmss(s.segundos)}${s.porTiempo ? ' · tiempo agotado' : ''}`)),
    h('div', { class: 'rejilla dos', style: 'margin-bottom:14px' }, h('a', { class: 'btn pri', href: s.oficial ? '#/oficiales' : '#/simulacro' }, s.oficial ? 'Otro examen oficial' : 'Otro simulacro'), h('a', { class: 'btn', href: '#/' }, 'Inicio')),
    h('div', { class: 'tarjeta' }, h('h2', null, 'Por bloque'),
      h('ul', { class: 'lista' }, Object.entries(s.porBloque || {}).sort((a, b) => a[0] - b[0]).map(([n, b]) => h('li', null, h('div', { class: 'item', style: 'cursor:default' },
        h('span', { class: 'num' }, n), h('span', { class: 'crece' }, h('div', null, (x.bloquePorN.get(Number(n)) || {}).titulo || ''), barra([[pct(b.ok, b.t), ''], [pct(b.t - b.ok, b.t), 'b3']])), h('strong', null, `${b.ok}/${b.t}`)))))));
  if (s.oficial && s.detalle && s.fallos) { // practicar en la app los mismos puntos que se han fallado en el examen oficial
    const qs = await D.preguntas(s.detalle.filter((d) => d.r !== null).map((d) => d.q)), r = new Map(s.detalle.map((d) => [d.q, d.r]));
    const pts = [...new Set(qs.filter((q) => r.get(q.id) !== q.correcta).flatMap((q) => q.puntos || []))], ids = [...new Set(pts.flatMap((p) => barajar(x.pregDePunto.get(p) || []).slice(0, 2)))].slice(0, 20);
    if (ids.length) anade(cont, h('button', { class: 'btn bloque', type: 'button', style: 'margin-bottom:14px', onclick: () => iniciar({ tipo: 'ids', titulo: 'Lo que has fallado', ids, volver: `#/simulacro/resultado/${s.id}` }) }, `Practicar lo que has fallado (${ids.length})`));
  }
  if (!s.detalle) { anade(cont, h('p', { class: 'tenue' }, 'El detalle de este simulacro ya no se conserva.')); return; }
  const [lista, rec] = await Promise.all([D.preguntas(s.detalle.map((d) => d.q)), recursos()]);
  const porId = new Map(lista.map((q) => [q.id, q]));
  const filas = s.detalle.map((d, i) => ({ ...d, i, q: porId.get(d.q) })).filter((d) => d.q);
  const fallos = filas.filter((d) => d.r !== d.q.correcta), dudosas = filas.filter((d) => d.d);
  let filtro = fallos.length ? 'fallos' : dudosas.length ? 'dudosas' : 'todas';
  const zona = h('div');
  const seg = h('div', { class: 'segmentos', role: 'group', 'aria-label': 'Qué revisar' });
  const pintar = () => {
    pon(seg, ...[['fallos', `Fallos (${fallos.length})`], ['dudosas', `Dudosas (${dudosas.length})`], ['todas', `Todas (${filas.length})`]].map(([k, t]) => h('button', { type: 'button', 'aria-pressed': filtro === k ? 'true' : 'false', onclick: () => { filtro = k; pintar(); } }, t)));
    const l = filtro === 'fallos' ? fallos : filtro === 'dudosas' ? dudosas : filas;
    pon(zona, ...(l.length ? l.map((d) => h('div', { class: 'tarjeta' },
      h('div', { class: 'fila envuelve', style: 'margin-bottom:8px' }, chip(`Pregunta ${d.i + 1}`), d.r === d.q.correcta ? chip('Acertada', 'ok') : chip(d.r === null ? 'Sin responder' : 'Fallada', 'mal'), d.d ? chip('Dudosa', 'duda') : null),
      pintarPregunta(d.q, { elegida: d.r, corregir: true, sen: rec.sen }), pintarExplicacion(d.q, x, { elegida: d.r })))
      : [h('p', { class: 'tenue centro' }, filtro === 'fallos' ? 'Ningún fallo.' : 'Ninguna pregunta marcada como dudosa.')]));
  };
  anade(cont, h('h2', null, 'Revisión'), seg, h('div', { style: 'height:12px' }), zona);
  pintar();
}
