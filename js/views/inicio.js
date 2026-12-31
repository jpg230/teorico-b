// Inicio: qué toca hoy, racha y accesos directos.
import { st, racha } from '../store.js';
import * as D from '../data.js';
import { h, ico, barra, chip, dato, pct, fecha, anade } from '../ui.js';
import { resumen, bloqueMasFlojo, listo, plan } from '../stats.js';
import { iniciar } from '../quiz.js';

export async function render(cont) {
  const x = await D.indice();
  const e = st();
  const r = resumen(x, e);
  const rc = racha();
  const flojo = bloqueMasFlojo(x, e, r);
  const li = listo(x, e, r);
  const pl = plan(x, e, r);
  const sigApt = x.leer.find((a) => a.esencial && !e.leidos[a.id]) || x.leer.find((a) => !e.leidos[a.id]);
  const nada = !r.resp.n && !r.apartados.leidos;
  const sinLeer = r.apartados.total - r.apartados.leidos;
  const icono = (n) => h('span', { html: ico[n], style: 'display:contents' });

  const tareas = [];
  if (e.simulacroEnCurso) tareas.push(h('a', { class: 'item', href: '#/simulacro' }, h('span', { class: 'num' }, icono('reloj')), h('span', { class: 'crece' }, h('div', { class: 'titulo' }, 'Tienes un simulacro a medias'), h('div', { class: 'sub' }, 'Puedes reanudarlo donde lo dejaste')), icono('flecha')));
  if (r.fallos > 0) tareas.push(h('button', { class: 'item', type: 'button', onclick: () => iniciar({ tipo: 'fallos' }) }, h('span', { class: 'num' }, icono('fallo')), h('span', { class: 'crece' }, h('div', { class: 'titulo' }, `Repasar mis fallos (${r.fallos})`), h('div', { class: 'sub' }, 'Salen del banco al acertarlas dos veces seguidas en sesiones distintas')), icono('flecha')));
  if (r.repaso > 0) tareas.push(h('button', { class: 'item', type: 'button', onclick: () => iniciar({ tipo: 'repaso' }) }, h('span', { class: 'num' }, icono('plan')), h('span', { class: 'crece' }, h('div', { class: 'titulo' }, `Repasos de hoy (${r.repaso})`), h('div', { class: 'sub' }, 'Preguntas que fallaste y toca volver a ver')), icono('flecha')));
  if (flojo) { const b = x.bloquePorN.get(flojo.n);
    tareas.push(h('button', { class: 'item', type: 'button', onclick: () => iniciar({ tipo: 'tema', bloque: flojo.n }) }, h('span', { class: 'num' }, flojo.n), h('span', { class: 'crece' }, h('div', { class: 'titulo' }, `Tu bloque más flojo: ${b.titulo}`), h('div', { class: 'sub' }, flojo.motivo === 'aciertos' ? `${Math.round(flojo.p * 100)} % de aciertos` : `Has visto el ${Math.round(flojo.p * 100)} % de sus preguntas`)), icono('flecha'))); }
  if (sigApt) tareas.push(h('a', { class: 'item', href: `#/temario/${sigApt.id}` }, h('span', { class: 'num' }, icono('libro')), h('span', { class: 'crece' }, h('div', { class: 'titulo' }, `${nada ? 'Empieza por aquí' : 'Seguir leyendo'}: ${sigApt.titulo}`), h('div', { class: 'sub' }, sigApt.esencial ? `Ruta esencial: ${r.esencial.leidos} de ${r.esencial.apartados} apartados leídos` : `${sinLeer} ${sinLeer === 1 ? 'apartado' : 'apartados'} del temario sin leer`)), icono('flecha')));
  if (!tareas.length) tareas.push(h('div', { class: 'item' }, h('span', { class: 'crece' }, h('div', { class: 'titulo' }, 'Todo al día'), h('div', { class: 'sub' }, 'Haz un simulacro para mantenerte en forma'))));

  let heroe;
  if (pl && pl.dias > 0) {
    heroe = h('div', { class: 'tarjeta heroe' },
      h('div', { class: 'tenue peq' }, `Examen el ${fecha(pl.fecha)}`),
      h('h2', { style: 'font-size:1.5rem;margin:.1em 0 .4em' }, pl.dias === 1 ? 'Falta 1 día' : `Faltan ${pl.dias} días`),
      h('p', null, pl.enReserva ? 'Recta final: simulacros y repaso de fallos.' : `Hoy: ${pl.objApt ? `${Math.min(pl.leidosHoy, pl.objApt)}/${pl.objApt} apartados` : 'temario leído'} y ${pl.objPreg ? `${Math.min(pl.nuevasHoy, pl.objPreg)}/${pl.objPreg} preguntas nuevas` : 'banco visto'}.`),
      h('a', { class: 'btn', href: '#/plan' }, 'Ver mi plan'));
  } else {
    heroe = h('div', { class: 'tarjeta heroe' },
      h('h2', { style: 'font-size:1.4rem' }, 'Prepara el teórico del permiso B'),
      h('p', { class: 'tenue' }, `${x.leer.length} apartados de temario y ${x.preg.length} preguntas con explicación. ${x.examen.preguntas} preguntas, ${x.examen.minutos} minutos y ${x.examen.fallosMax} fallos como máximo en el examen.`),
      h('a', { class: 'btn', href: '#/plan' }, pl ? 'Actualizar la fecha del examen' : 'Poner fecha de examen'));
  }

  anade(cont, 
    h('div', { class: 'cab' }, h('h1', null, 'Hoy'),
      h('span', { class: 'chip ' + (rc.hoyActivo ? 'ok' : ''), title: `Mejor racha: ${rc.mejor} días` }, icono('fuego'), rc.dias === 1 ? '1 día de racha' : `${rc.dias} días de racha`)),
    heroe,
    h('div', { class: 'rejilla dos', style: 'margin-bottom:14px' },
      h('a', { class: 'btn pri', href: '#/simulacro' }, icono('reloj'), 'Simulacro'),
      h('button', { class: 'btn', type: 'button', onclick: () => iniciar({ tipo: 'rapido' }) }, icono('rayo'), 'Test rápido (5)'),
      h('a', { class: 'btn', style: 'grid-column:1/-1', href: '#/esenciales' }, icono('tabla'), 'Tablas esenciales')),
    h('div', { class: 'tarjeta' }, h('h2', null, 'Qué toca hoy'), h('ul', { class: 'lista' }, tareas.map((t) => h('li', null, t)))),
    h('div', { class: 'tarjeta' },
      h('div', { class: 'fila entre' }, h('h2', { style: 'margin:0' }, 'Tu progreso'), h('a', { href: '#/estadisticas', class: 'peq enlace-suelto' }, 'Ver estadísticas')),
      h('div', { class: 'datos', style: 'margin:12px 0' },
        dato(`${pct(r.resp.ok, r.resp.n)} %`, 'aciertos'),
        dato(`${pct(r.esencial.dominados, r.esencial.total)} %`, 'ruta esencial dominada'),
        dato(`${pct(r.apartados.leidos, r.apartados.total)} %`, 'temario leído')),
      barra([[pct(r.esencial.dominados, r.esencial.total), ''], [pct(r.esencial.vistos, r.esencial.total), 'b2']], true),
      h('p', { class: 'peq tenue', style: 'margin-top:10px' }, h('span', { class: 'luz' + (li.listo ? ' si' : '') }),
        li.listo ? 'Listo para examen: cinco últimos simulacros aptos y más del 90 % de la ruta esencial dominada.' : `Listo para examen: aún no (${li.aptosSeguidos} de 5 simulacros aptos seguidos; ${Math.round(li.pctPuntos)} % de la ruta esencial dominada, de 90 %).`)));
}
export { chip };
