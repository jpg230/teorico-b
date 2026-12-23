// Lectura en voz alta con las voces del propio dispositivo (Web Speech API). Sin servicios externos.
import { h, ico, aviso } from './ui.js';
import { st, guardar } from './store.js';

const S = typeof window !== 'undefined' ? window.speechSynthesis : null;
export const hayVoz = !!S;
export const VELOCIDADES = [[0.85, 'Despacio'], [1, 'Normal'], [1.25, 'Rápido'], [1.5, 'Muy rápido']];
const velocidad = () => Number((st().ajustes || {}).vozVel) || 1;
export function ponVelocidad(v) { const e = st(); e.ajustes = { ...e.ajustes, vozVel: v, ts: Date.now() }; guardar(true); }

let voces = [];
const cargaVoces = () => { voces = S ? S.getVoices().filter((v) => /^es([-_]|$)/i.test(v.lang)) : []; };
if (S) { cargaVoces(); S.addEventListener?.('voiceschanged', cargaVoces); }
// Mejor voz: español de España; entre ellas, las instaladas en el dispositivo (funcionan sin conexión)
const mejorVoz = () => voces.slice().sort((a, b) => puntos(b) - puntos(a))[0] || null;
const puntos = (v) => (/^es[-_]ES/i.test(v.lang) ? 4 : 0) + (v.localService ? 2 : 0) + (v.default ? 1 : 0);

// Deja el texto como se dice: unidades, abreviaturas y signos
export function paraLeer(t) {
  return String(t ?? '').replace(/<[^>]+>/g, ' ').replace(/\*\*?/g, '')
    .replace(/(\d)\.(\d{3})(?!\d)/g, '$1$2')
    .replace(/\bkm\/h\b/g, 'kilómetros por hora').replace(/\bmg\/l\b/g, 'miligramos por litro').replace(/\bg\/l\b/g, 'gramos por litro')
    .replace(/(\d)\s*km\b/g, '$1 kilómetros').replace(/(\d)\s*kg\b/g, '$1 kilos').replace(/(\d)\s*cm\b/g, '$1 centímetros').replace(/(\d)\s*mm\b/g, '$1 milímetros').replace(/(\d)\s*m\b(?![²³])/g, '$1 metros')
    .replace(/(\d)\s*%/g, '$1 por ciento').replace(/(\d)\s*€/g, '$1 euros').replace(/(\d)\s*kW\b/g, '$1 kilovatios').replace(/(\d)\s*º\s*C\b/g, '$1 grados')
    .replace(/\bart\.\s*/gi, 'artículo ').replace(/\bMMA\b/g, 'masa máxima autorizada').replace(/\bp\. ej\./gi, 'por ejemplo').replace(/\bVMP\b/g, 'vehículo de movilidad personal')
    .replace(/\b([RPSVTGB])-(\d+)([a-z]?)\b/g, '$1 $2 $3').replace(/[«»"]/g, '').replace(/\s*·\s*/g, ', ').replace(/\s+/g, ' ').trim();
}
// Trozos cortos: algunas voces se cortan pasados unos quince segundos
function trocear(t) {
  const o = []; let a = '';
  for (const f of t.match(/[^.;:!?]+[.;:!?]*\s*/g) || [t]) { if ((a + f).length > 180 && a) { o.push(a.trim()); a = ''; } a += f; while (a.length > 220) { const c = a.lastIndexOf(' ', 200) > 0 ? a.lastIndexOf(' ', 200) : 200; o.push(a.slice(0, c)); a = a.slice(c); } }
  if (a.trim()) o.push(a.trim()); return o;
}

let turno = 0, sonando = false, pausado = false, avisarCambio = null;
export const estado = () => (sonando ? (pausado ? 'pausa' : 'lee') : 'parado');
export function parar() { turno++; const era = sonando; sonando = pausado = false; if (S) S.cancel(); marcar(null); if (era) avisarCambio?.(); }
let marcado = null;
function marcar(el) { marcado?.classList.remove('leyendo'); marcado = el || null; if (marcado) { marcado.classList.add('leyendo'); const r = marcado.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 90) marcado.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }

// partes: [{ texto, el? }]. Devuelve una promesa que se cumple con true si ha llegado al final
export function leer(partes, alCambiar) {
  if (!S) { aviso('Este navegador no puede leer en voz alta.'); return Promise.resolve(false); }
  parar(); const mio = ++turno; sonando = true; avisarCambio = alCambiar || null; avisarCambio?.();
  const cola = partes.flatMap((p) => trocear(paraLeer(p.texto)).map((t) => ({ t, el: p.el }))).filter((c) => c.t);
  return new Promise((fin) => {
    let i = 0;
    const sigue = () => {
      if (mio !== turno) return fin(false);
      if (i >= cola.length) { sonando = false; marcar(null); avisarCambio?.(); return fin(true); }
      const c = cola[i++], u = new SpeechSynthesisUtterance(c.t), v = mejorVoz();
      u.lang = v ? v.lang : 'es-ES'; if (v) u.voice = v; u.rate = velocidad();
      if (c.el) marcar(c.el);
      u.onend = sigue; u.onerror = (ev) => { if (ev.error === 'interrupted' || ev.error === 'canceled') { if (mio !== turno) fin(false); return; } if (ev.error === 'not-allowed') { parar(); aviso('Pulsa el botón de escuchar para que empiece la lectura.'); return fin(false); } sigue(); };
      S.speak(u);
    };
    sigue();
  });
}
export function pausar() { if (!sonando) return; if (pausado) S.resume(); else S.pause(); pausado = !pausado; avisarCambio?.(); }

// Barra «Escuchar» de un texto ya pintado: lee párrafos, listas, tablas y recuadros en orden
export function barraVoz(raiz, { alAcabar } = {}) {
  if (!S) return null;
  const caja = h('div', { class: 'voz' });
  const partes = () => [...raiz.querySelectorAll('p,li,h2,h3,caption,tr,.caja')].filter((el) => !el.closest('.caja') || el.classList.contains('caja')).filter((el) => !el.closest('figure,.senal-mini'))
    .map((el) => ({ el, texto: el.matches('tr') ? [...el.children].map((c) => c.textContent.trim()).filter(Boolean).join(', ') + '.' : el.classList.contains('caja') ? [...el.childNodes].map((n) => n.textContent.trim()).join('. ') : el.textContent + (/^(H2|H3|CAPTION)$/.test(el.tagName) ? '.' : '') }));
  const pinta = () => {
    const e = estado();
    caja.replaceChildren(
      h('button', { class: 'btn chico', type: 'button', onclick: async () => { if (e === 'parado') { if (await leer(partes(), pinta)) alAcabar?.(); } else pausar(); } }, h('span', { html: e === 'lee' ? ico.pausa : ico.voz, style: 'display:contents' }), e === 'lee' ? 'Pausa' : e === 'pausa' ? 'Seguir' : 'Escuchar'),
      ...(e === 'parado' ? [] : [h('button', { class: 'btn chico fantasma', type: 'button', onclick: parar }, 'Parar')]),
      h('select', { 'aria-label': 'Velocidad de lectura', onchange: (ev) => ponVelocidad(Number(ev.target.value)) }, VELOCIDADES.map(([v, t]) => h('option', { value: v, selected: v === velocidad() }, t))));
  };
  pinta(); return caja;
}
if (typeof window !== 'undefined') { window.addEventListener('hashchange', parar); window.addEventListener('pagehide', parar); }
