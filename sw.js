// Service worker de Teórico B: guarda toda la app en caché para que funcione sin conexión.
// La lista de ficheros y la versión las escribe tools/construir.mjs (no editar a mano entre las marcas).
/* GENERADO-INICIO */
const VERSION = '261222-b0afdc0b';
const FICHEROS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'data/indice.json',
  'css/app.css',
  'data/cifras.json',
  'data/comparador.json',
  'data/escenas.json',
  'data/esenciales.json',
  'data/esquemas.json',
  'data/laminas.json',
  'data/normativa.json',
  'data/novedades.json',
  'data/preguntas/b01.json',
  'data/preguntas/b02.json',
  'data/preguntas/b03.json',
  'data/preguntas/b04.json',
  'data/preguntas/b05.json',
  'data/preguntas/b06.json',
  'data/preguntas/b07.json',
  'data/preguntas/b08.json',
  'data/preguntas/b09.json',
  'data/preguntas/b10.json',
  'data/resumenes.json',
  'data/senales-pictos.json',
  'data/senales.json',
  'data/temario/b01.json',
  'data/temario/b02.json',
  'data/temario/b03.json',
  'data/temario/b04.json',
  'data/temario/b05.json',
  'data/temario/b06.json',
  'data/temario/b07.json',
  'data/temario/b08.json',
  'data/temario/b09.json',
  'data/temario/b10.json',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/icon-maskable.svg',
  'icons/icon.svg',
  'js/app.js',
  'js/buscador.js',
  'js/contenido.js',
  'js/data.js',
  'js/escenas.js',
  'js/oficiales.js',
  'js/pista.js',
  'js/quiz.js',
  'js/stats.js',
  'js/store.js',
  'js/ui.js',
  'js/views/ajustes.js',
  'js/views/esenciales.js',
  'js/views/estadisticas.js',
  'js/views/inicio.js',
  'js/views/oficiales.js',
  'js/views/plan.js',
  'js/views/practica.js',
  'js/views/repasar.js',
  'js/views/senales.js',
  'js/views/simulacro.js',
  'js/views/temario.js',
  'js/voz.js'
];
/* GENERADO-FIN */
const PREFIJO = 'teorico-b-';
const CACHE = PREFIJO + VERSION;

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // Se piden saltándose la caché HTTP para no mezclar versiones; si falla un fichero, falla la instalación entera
    let i = 0;
    const trabajador = async () => {
      while (i < FICHEROS.length) {
        const f = FICHEROS[i++];
        const r = await fetch(new Request(f, { cache: 'reload' }));
        if (!r.ok) throw new Error('No se pudo descargar ' + f);
        await c.put(f, r);
      }
    };
    await Promise.all([trabajador(), trabajador(), trabajador(), trabajador()]);
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith(PREFIJO) && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('message', (e) => { if (e.data && e.data.tipo === 'ACTIVAR') self.skipWaiting(); });

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const enCache = await c.match(req, { ignoreSearch: true });
    if (enCache) return enCache;
    if (req.mode === 'navigate') { const inicio = await c.match('index.html'); if (inicio) return inicio; }
    try { return await fetch(req); } catch { return new Response('Sin conexión', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }); }
  })());
});
