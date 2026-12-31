// Arranque: tema, navegación, enrutador por hash y service worker.
import { st, cargar, alCambiar } from './store.js';
import { reemplaza, cambioIgnorado, h, ico, aviso, cargando, pon } from './ui.js';
import * as D from './data.js';

cargar();

// ---------- Tema claro / oscuro ----------
export function aplicarTema() {
  const t = (st().ajustes || {}).tema || 'auto';
  const r = document.documentElement;
  if (t === 'auto') r.removeAttribute('data-tema'); else r.setAttribute('data-tema', t);
  const oscuro = t === 'oscuro' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', oscuro ? '#0f2740' : '#14324f');
}
aplicarTema();

// ---------- Navegación ----------
const NAV = [
  { ruta: '#/', txt: 'Inicio', ico: 'inicio', base: /^#\/?$/ },
  { ruta: '#/temario', txt: 'Temario', ico: 'libro', base: /^#\/(temario|buscar|novedades)/ },
  { ruta: '#/practica', txt: 'Practicar', ico: 'test', base: /^#\/(practica|test)/ },
  { ruta: '#/simulacro', txt: 'Simulacro', ico: 'reloj', base: /^#\/simulacro/, ancho: true },
  { ruta: '#/oficiales', txt: 'Exámenes DGT', ico: 'bandera', base: /^#\/(oficiales|que-cae)/, ancho: true },
  { ruta: '#/fallos', txt: 'Mis fallos', ico: 'fallo', base: /^#\/fallos/, ancho: true },
  { ruta: '#/esenciales', txt: 'Esenciales', ico: 'tabla', base: /^#\/esenciales/, ancho: true },
  { ruta: '#/repasar', txt: 'Repasar', ico: 'repasar', base: /^#\/(repasar|resumen|cifras|comparar)/, ancho: true },
  { ruta: '#/trampas', txt: 'Trampas', ico: 'trampa', base: /^#\/trampas/, ancho: true },
  { ruta: '#/senales', txt: 'Señales', ico: 'senal', base: /^#\/senales/ },
  { ruta: '#/estadisticas', txt: 'Estadísticas', ico: 'grafico', base: /^#\/estadisticas/, ancho: true },
  { ruta: '#/plan', txt: 'Plan de estudio', ico: 'plan', base: /^#\/plan/, ancho: true },
  { ruta: '#/ajustes', txt: 'Ajustes', ico: 'ajustes', base: /^#\/ajustes/, ancho: true },
  { ruta: '#/mas', txt: 'Más', ico: 'mas', base: /^#\/(mas|esenciales|repasar|resumen|cifras|comparar|simulacro|oficiales|que-cae|fallos|trampas|estadisticas|plan|ajustes)/, movil: true },
];
function pintarNav() {
  const nav = document.getElementById('nav');
  const hash = location.hash || '#/';
  pon(nav, 
    h('div', { class: 'marca-app' }, h('span', { html: ico.logo, style: 'display:contents' }), 'Teórico B'),
    ...NAV.map((n) => h('a', { href: n.ruta, class: n.ancho ? 'solo-ancho' : n.movil ? 'solo-movil' : '', 'aria-current': n.base.test(hash) ? 'page' : null },
      h('span', { html: ico[n.ico], style: 'display:contents' }), h('span', null, n.txt))));
}

// ---------- Rutas ----------
const RUTAS = [
  [/^#\/?$/, () => import('./views/inicio.js')],
  [/^#\/temario(?:\/([\w-]+))?$/, () => import('./views/temario.js')],
  [/^#\/buscar$/, () => import('./views/temario.js'), 'buscar'],
  [/^#\/novedades$/, () => import('./views/temario.js'), 'novedades'],
  [/^#\/practica$/, () => import('./views/practica.js')],
  [/^#\/test$/, () => import('./quiz.js'), 'vistaTest'],
  [/^#\/simulacro(?:\/(resultado)\/([\w-]+))?$/, () => import('./views/simulacro.js')],
  [/^#\/oficiales$/, () => import('./views/oficiales.js')],
  [/^#\/que-cae$/, () => import('./views/oficiales.js'), 'queCae'],
  [/^#\/fallos$/, () => import('./views/practica.js'), 'fallos'],
  [/^#\/trampas$/, () => import('./views/practica.js'), 'trampas'],
  [/^#\/esenciales(?:\/([\w-]+))?$/, () => import('./views/esenciales.js')],
  [/^#\/repasar$/, () => import('./views/repasar.js')],
  [/^#\/resumen(?:\/(\d+))?$/, () => import('./views/repasar.js'), 'resumen'],
  [/^#\/cifras$/, () => import('./views/repasar.js'), 'cifras'],
  [/^#\/comparar(?:\/([\w-]+))?$/, () => import('./views/repasar.js'), 'comparar'],
  [/^#\/senales(?:\/(tarjetas))?$/, () => import('./views/senales.js')],
  [/^#\/estadisticas$/, () => import('./views/estadisticas.js')],
  [/^#\/plan$/, () => import('./views/plan.js')],
  [/^#\/ajustes$/, () => import('./views/ajustes.js')],
  [/^#\/mas$/, () => import('./views/ajustes.js'), 'mas'],
];
let limpiar = null, turno = 0;
async function navegar() {
  if (cambioIgnorado()) return; // atrás dentro de un test: ya se ha vuelto a él
  const hash = (location.hash || '#/').split('?')[0];
  const consulta = new URLSearchParams((location.hash.split('?')[1]) || '');
  const vista = document.getElementById('vista');
  const mio = ++turno;
  if (typeof limpiar === 'function') { try { limpiar(); } catch { /* nada */ } }
  limpiar = null;
  document.body.classList.remove('sin-nav');
  pintarNav();
  const ruta = RUTAS.find(([re]) => re.test(hash));
  if (!ruta) { reemplaza('#/'); return; }
  const m = hash.match(ruta[0]);
  if (!vista.firstChild) pon(vista, cargando());
  try {
    const mod = await ruta[1]();
    if (mio !== turno) return;
    const f = mod[ruta[2] || 'render'];
    const cont = h('div');
    const r = await f(cont, m.slice(1), consulta);
    if (mio !== turno) { if (typeof r === 'function') r(); return; }
    if (cont.childNodes.length) pon(vista, cont);
    vista.dataset.ruta = hash;
    limpiar = r;
    if (!consulta.has('q')) window.scrollTo(0, 0);
  } catch (err) {
    console.error(err);
    if (mio !== turno) return;
    pon(vista, h('div', { class: 'tarjeta' }, h('h2', null, 'No se ha podido cargar esta pantalla'), h('p', { class: 'tenue' }, String(err && err.message || err)),
      h('button', { class: 'btn', type: 'button', onclick: () => location.reload() }, 'Reintentar')));
  }
}
window.addEventListener('hashchange', navegar);
export function repintar() { navegar(); }

// ---------- Service worker: uso sin conexión y aviso de versión nueva ----------
function registrarSW() {
  if (!('serviceWorker' in navigator)) return;
  // Solo se recarga cuando una versión nueva sustituye a otra; en la primera instalación no hace falta
  let recargando = false, pedido = false; const tenia = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (recargando || (!tenia && !pedido)) return; recargando = true; location.reload(); });
  navigator.serviceWorker.register('sw.js').then((reg) => {
    let avisado = false;
    const ofrecer = (w) => { if (avisado) return; avisado = true; aviso('Hay una versión nueva de la app.', { accion: 'Actualizar', ms: 0, alAccion: () => { pedido = true; w.postMessage({ tipo: 'ACTIVAR' }); } }); };
    if (reg.waiting && navigator.serviceWorker.controller) ofrecer(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const w = reg.installing; if (!w) return;
      w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) ofrecer(w); });
    });
    const comprobar = () => reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') comprobar(); });
    setInterval(comprobar, 60 * 60 * 1000);
    window.__sw = reg;
  }).catch((e) => console.warn('Service worker no registrado', e));
}

// Instalación: se guarda el evento para ofrecer el botón "Instalar" en Ajustes
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); window.__instalar = e; window.dispatchEvent(new Event('instalable')); });

alCambiar(() => {});
// Que el navegador no borre el progreso por falta de espacio, y avisar si alguna vez no se puede guardar
try { navigator.storage?.persist?.().catch(() => {}); } catch { /* no disponible */ }
window.addEventListener('progreso-sin-guardar', () => aviso('No se puede guardar tu progreso: el móvil no tiene sitio o el navegador está en modo privado.', { ms: 0 }));
const oscuro = matchMedia('(prefers-color-scheme: dark)'); if (oscuro.addEventListener) oscuro.addEventListener('change', aplicarTema); else oscuro.addListener(aplicarTema);
// El enlace «Saltar al contenido» no es una ruta: solo mueve el foco
document.querySelector('.saltar').addEventListener('click', (ev) => { ev.preventDefault(); const v = document.getElementById('vista'); v.focus(); v.scrollIntoView(); });
D.indice().catch(() => {});
navegar();
registrarSW();
