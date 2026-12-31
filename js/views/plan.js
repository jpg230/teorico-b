// Plan de estudio: con la fecha del examen reparte un objetivo diario de temario y preguntas, y lo recalcula cada día.
import { st, guardar, hoy } from '../store.js';
import * as D from '../data.js';
import { h, ico, barra, chip, cab, pct, fecha, aviso, pon, anade } from '../ui.js';
import { resumen, plan } from '../stats.js';
import { iniciar } from '../quiz.js';

export async function render(cont) {
  const x = await D.indice();
  const icono = (n) => h('span', { html: ico[n], style: 'display:contents' });
  const zona = h('div');
  const pintar = () => {
    const e = st(), r = resumen(x, e), p = plan(x, e, r);
    const inp = h('input', { type: 'date', min: hoy(), value: (e.plan && e.plan.fechaExamen) || '', 'aria-label': 'Fecha del examen' });
    const guardarFecha = () => { if (!inp.value) return; e.plan = { fechaExamen: inp.value, ts: Date.now() }; guardar(true); aviso('Fecha guardada'); pintar(); };
    const quitar = () => { e.plan = { fechaExamen: null, ts: Date.now() }; guardar(true); pintar(); };
    const formulario = h('div', { class: 'tarjeta' }, h('h2', null, 'Fecha del examen'),
      h('div', { class: 'fila' }, h('div', { class: 'crece' }, inp), h('button', { class: 'btn pri', type: 'button', onclick: guardarFecha }, 'Guardar')),
      p ? h('button', { class: 'btn chico fantasma', type: 'button', style: 'margin-top:8px', onclick: quitar }, 'Quitar la fecha') : h('p', { class: 'tenue peq', style: 'margin-top:8px' }, 'Pon la fecha y la app repartirá lo que te queda entre los días disponibles.'));
    if (!p) { pon(zona, formulario); return; }
    if (p.dias <= 0) {
      pon(zona, h('div', { class: 'tarjeta heroe' }, h('h2', null, p.hoyEs ? 'Hoy es el examen. ¡Mucha suerte!' : 'La fecha del examen ya ha pasado'),
        h('p', { class: 'tenue' }, p.hoyEs ? 'Repasa tus fallos con calma y descansa.' : 'Si tienes una fecha nueva, cámbiala abajo.')), formulario);
      return;
    }
    const sigApt = x.leer.find((a) => (!p.enEsencial || a.esencial) && !e.leidos[a.id]);
    const sinVer = x.preg.filter((q) => (!p.enEsencial || q.esencial) && !(e.preg[q.id] && e.preg[q.id].n));
    // Bloque con más preguntas sin ver, para proponer por dónde seguir
    const cuenta = new Map(); for (const q of sinVer) cuenta.set(q.bloque, (cuenta.get(q.bloque) || 0) + 1);
    const bSig = [...cuenta].sort((a, b) => a[0] - b[0])[0];
    const fila = (hecho, objetivo, titulo, sub, accion) => h('li', null, h('div', { class: 'item', style: 'cursor:default;flex-wrap:wrap' },
      h('span', { class: 'punto-estado' + (hecho >= objetivo ? ' leido' : ''), html: hecho >= objetivo ? ico.ok : '' }),
      h('span', { class: 'crece' }, h('div', { class: 'titulo' }, titulo), h('div', { class: 'sub' }, sub), objetivo > 0 ? barra([[pct(Math.min(hecho, objetivo), objetivo), '']]) : null), accion || null));
    pon(zona, 
      h('div', { class: 'tarjeta heroe' },
        h('div', { class: 'tenue peq' }, `Examen el ${fecha(p.fecha)}`),
        h('h2', { style: 'font-size:1.5rem;margin:.1em 0 .3em' }, p.dias === 1 ? 'Falta 1 día' : `Faltan ${p.dias} días`),
        h('p', { class: 'tenue' }, p.enReserva ? 'Recta final: ya no toca materia nueva, sino simulacros y repaso de fallos.' : `${p.utiles} ${p.utiles === 1 ? 'día' : 'días'} para ${p.enEsencial ? 'terminar la ruta esencial' : 'completar el resto del temario y del banco'}, y los últimos ${p.reserva} para simulacros y repaso.`)),
      p.exigente ? h('div', { class: 'caja trampa' }, h('span', { class: 'rot' }, 'Ritmo muy exigente'), `Con esta fecha tocan ${p.objPreg} preguntas nuevas y ${p.objApt} apartados al día. A un ritmo cómodo (60 preguntas y 6 apartados diarios) necesitarías unos ${p.diasComodos} días. Prioriza el temario de los bloques más flojos y los simulacros.`) : null,
      h('div', { class: 'tarjeta' }, h('h2', null, 'Objetivo de hoy'),
        h('ul', { class: 'lista' },
          fila(p.leidosHoy, p.objApt, p.objApt ? `Leer ${p.objApt} ${p.objApt === 1 ? 'apartado' : 'apartados'} del temario` : p.enEsencial ? 'Ruta esencial leída' : 'Temario leído entero', p.objApt ? `${p.leidosHoy} de ${p.objApt} hoy · quedan ${p.aptPend}${p.enEsencial ? ' de la ruta esencial' : ''}` : 'No te queda ningún apartado por leer',
            sigApt ? h('a', { class: 'btn chico', href: `#/temario/${sigApt.id}` }, 'Leer') : null),
          fila(p.nuevasHoy, p.objPreg, p.objPreg ? `Contestar ${p.objPreg} preguntas nuevas` : p.enEsencial ? 'Preguntas esenciales vistas' : 'Banco de preguntas visto entero', p.objPreg ? `${p.nuevasHoy} de ${p.objPreg} hoy · quedan ${p.pregPend}${p.enEsencial ? ' esenciales' : ''} sin ver` : 'Has contestado todas las preguntas al menos una vez',
            p.pregPend ? h('button', { class: 'btn chico', type: 'button', onclick: () => iniciar({ tipo: 'tema', bloque: bSig ? bSig[0] : undefined, nuevas: true }) }, 'Practicar') : null),
          fila(p.fallosPend ? 0 : 1, 1, p.fallosPend ? `Repasar tus fallos (${p.fallosPend})` : 'Sin fallos pendientes', 'Cada fallo sale del banco al acertarlo dos veces seguidas en sesiones distintas',
            p.fallosPend ? h('button', { class: 'btn chico', type: 'button', onclick: () => iniciar({ tipo: 'fallos' }) }, 'Repasar') : null),
          p.repaso ? fila(0, 1, `Repasos de hoy (${p.repaso})`, 'Preguntas que fallaste hace días y toca volver a ver', h('button', { class: 'btn chico', type: 'button', onclick: () => iniciar({ tipo: 'repaso' }) }, 'Repasar')) : null,
          p.tocaSim ? fila(p.actHoy.sim, 1, 'Hacer un simulacro de examen', p.enReserva ? 'Uno al día en la recta final' : 'Uno por semana mientras avanzas', h('a', { class: 'btn chico', href: '#/simulacro' }, 'Empezar')) : null),
        h('p', { class: 'peq tenue', style: 'margin-top:10px' }, 'Primero va la ruta esencial y después el resto. El objetivo se recalcula cada día con lo que te queda: si un día no llegas, lo pendiente se reparte entre los días restantes.')),
      formulario);
  };
  anade(cont, cab('Plan de estudio', { atras: '#/mas' }), zona);
  pintar();
}
export { chip };
