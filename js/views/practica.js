// Práctica por temas, banco de fallos y modo trampas.
import { st, tocaRepaso, hoy } from '../store.js';
import * as D from '../data.js';
import { h, ico, barra, chip, cab, pct, vacio, anade } from '../ui.js';
import { resumen } from '../stats.js';
import { iniciar, TRAMPAS } from '../quiz.js';

const icono = (n) => h('span', { html: ico[n], style: 'display:contents' });
const CLAVE_NUEVAS = 'teorico-b:solo-nuevas';

// ---------- Práctica por temas ----------
export async function render(cont) {
  const x = await D.indice();
  const e = st();
  const r = resumen(x, e);
  let nuevas = false; try { nuevas = sessionStorage.getItem(CLAVE_NUEVAS) === '1'; } catch { /* nada */ }
  const sinVer = r.preg.total - r.preg.vistas;
  const lanzar = (d) => iniciar({ ...d, nuevas });

  const casilla = h('input', { type: 'checkbox', checked: nuevas, onchange: (ev) => { nuevas = ev.target.checked; try { sessionStorage.setItem(CLAVE_NUEVAS, nuevas ? '1' : '0'); } catch { /* nada */ } } });
  anade(cont, 
    cab('Practicar'),
    h('div', { class: 'tarjeta' },
      h('p', { class: 'tenue' }, 'Tests de 10 preguntas con corrección inmediata y explicación. Salen primero las que has fallado y las nuevas de la ruta esencial.'),
      h('label', { class: 'interruptor' }, casilla, h('span', null, 'Solo preguntas que no he visto nunca ', h('span', { class: 'tenue' }, `(quedan ${sinVer} de ${r.preg.total})`))),
      h('div', { class: 'rejilla dos', style: 'margin-top:10px' },
        h('button', { class: 'btn pri', type: 'button', onclick: () => lanzar({ tipo: 'tema' }) }, 'Test de todo'),
        h('button', { class: 'btn', type: 'button', onclick: () => iniciar({ tipo: 'rapido' }) }, icono('rayo'), 'Rápido (5)'))),
    h('div', { class: 'tarjeta' }, h('h2', null, 'Por bloque o subtema'),
      x.bloques.map((b) => {
        const s = r.bloques.get(b.n);
        return h('details', { class: 'pleg' },
          h('summary', null, h('span', { class: 'num' }, b.n),
            h('span', { class: 'crece' }, h('div', { class: 'titulo', style: 'font-weight:650' }, b.titulo),
              h('div', { class: 'sub peq tenue' }, `${s.vistas} de ${s.preg} vistas${s.resp ? ` · ${pct(s.ok, s.resp)} % de aciertos` : ''}`),
              barra([[pct(s.dominadas, s.preg), ''], [pct(s.vistas - s.dominadas, s.preg), 'b2']])),
            icono('flecha')),
          h('div', { style: 'padding:0 0 12px 48px' },
            h('button', { class: 'btn chico pri', type: 'button', style: 'margin-bottom:6px', onclick: () => lanzar({ tipo: 'tema', bloque: b.n }) }, 'Test de todo el bloque'),
            h('ul', { class: 'lista' }, b.subtemas.map((sub) => { const ss = r.subtemas.get(sub.id) || { preg: 0, vistas: 0, resp: 0, ok: 0, dominadas: 0 };
              return h('li', null, h('button', { class: 'item', type: 'button', disabled: !ss.preg, onclick: () => lanzar({ tipo: 'tema', subtema: sub.id }) },
                h('span', { class: 'crece' }, h('div', { class: 'titulo', style: 'font-weight:600' }, sub.titulo), h('div', { class: 'sub' }, `${ss.vistas} de ${ss.preg} vistas${ss.resp ? ` · ${pct(ss.ok, ss.resp)} % de aciertos` : ''}`)), icono('flecha'))); }))));
      })));
}

// ---------- Banco de fallos ----------
export async function fallos(cont) {
  const x = await D.indice();
  const e = st();
  const ids = Object.keys(e.fallos).filter((q) => x.pregPorId.has(q)).sort((a, b) => (e.fallos[b].ts || 0) - (e.fallos[a].ts || 0));
  anade(cont, cab('Mis fallos', { atras: '#/mas' }));
  anade(cont, h('div', { class: 'tarjeta' },
    h('div', { class: 'datos', style: 'margin-bottom:12px' },
      h('div', { class: 'dato' }, h('b', null, ids.length), h('span', null, ids.length === 1 ? 'pregunta pendiente' : 'preguntas pendientes')),
      h('div', { class: 'dato' }, h('b', null, ids.filter((q) => e.fallos[q].aciertos >= 1).length), h('span', null, 'a un acierto de salir'))),
    h('p', { class: 'tenue peq' }, 'Toda pregunta que fallas entra aquí. Sale cuando la aciertas dos veces seguidas en sesiones distintas. Si la vuelves a fallar, el contador vuelve a cero.'),
    h('button', { class: 'btn pri bloque', type: 'button', disabled: !ids.length, onclick: () => iniciar({ tipo: 'fallos' }) }, ids.length > 20 ? 'Repasar mis fallos (20 de ' + ids.length + ')' : 'Repasar mis fallos')));
  // Repaso con calendario
  const fin = new Date(hoy() + 'T23:59:59').getTime(), dia = 86400000, tocan = x.preg.map((q) => tocaRepaso(q.id, e)).filter(Boolean);
  const hoyN = tocan.filter((t) => t <= fin).length, sem = tocan.filter((t) => t > fin && t <= fin + 7 * dia).length;
  anade(cont, h('div', { class: 'tarjeta' }, h('h2', null, 'Repasos con calendario'),
    h('p', { class: 'tenue peq' }, 'Lo que has fallado alguna vez no se olvida: al salir del banco vuelve a los 3, 7, 16, 35 y 75 días. Si la fallas, empieza otra vez.'),
    h('div', { class: 'datos', style: 'margin-bottom:12px' }, h('div', { class: 'dato' }, h('b', null, hoyN), h('span', null, 'para hoy')), h('div', { class: 'dato' }, h('b', null, sem), h('span', null, 'en los próximos 7 días')), h('div', { class: 'dato' }, h('b', null, tocan.length - hoyN - sem), h('span', null, 'más adelante'))),
    h('button', { class: 'btn bloque' + (hoyN ? ' pri' : ''), type: 'button', disabled: !hoyN, onclick: () => iniciar({ tipo: 'repaso' }) }, hoyN ? `Hacer los repasos de hoy (${Math.min(20, hoyN)})` : 'Hoy no toca ninguno')));
  if (!ids.length) { anade(cont, vacio('No tienes fallos pendientes. ¡Bien!')); return; }
  const lista = await D.preguntas(ids);
  const porBloque = new Map();
  for (const q of lista) { if (!porBloque.has(q.bloque)) porBloque.set(q.bloque, []); porBloque.get(q.bloque).push(q); }
  for (const [n, qs] of [...porBloque].sort((a, b) => a[0] - b[0])) {
    anade(cont, h('div', { class: 'tarjeta' }, h('h2', null, `${n}. ${x.bloquePorN.get(n).titulo} `, chip(String(qs.length), 'mal')),
      h('ul', { class: 'lista' }, qs.map((q) => h('li', null, h('div', { class: 'item', style: 'cursor:default' },
        h('span', { class: 'crece' }, h('div', null, q.enunciado)), chip(`${e.fallos[q.id].aciertos || 0} de 2`, e.fallos[q.id].aciertos ? 'duda' : 'mal')))))));
  }
}

// ---------- Modo trampas ----------
export async function trampas(cont) {
  const x = await D.indice();
  const e = st();
  const grupos = Object.keys(TRAMPAS).map((t) => {
    const qs = x.preg.filter((q) => q.trampa === t);
    const vistas = qs.filter((q) => e.preg[q.id] && e.preg[q.id].n).length;
    const dom = qs.filter((q) => e.preg[q.id] && e.preg[q.id].bien && !e.fallos[q.id]).length;
    return { t, total: qs.length, vistas, dom };
  });
  const total = grupos.reduce((a, g) => a + g.total, 0);
  anade(cont, cab('Modo trampas', { atras: '#/mas' }),
    h('div', { class: 'tarjeta' },
      h('p', { class: 'tenue' }, `${total} preguntas pensadas para los puntos en los que más se falla en el examen, agrupadas por tipo de trampa.`),
      h('button', { class: 'btn pri bloque', type: 'button', disabled: !total, onclick: () => iniciar({ tipo: 'trampa', trampa: 'todas' }) }, 'Test con todas las trampas mezcladas')),
    h('div', { class: 'tarjeta' }, h('h2', null, 'Por tipo de trampa'),
      h('ul', { class: 'lista' }, grupos.map((g) => h('li', null, h('button', { class: 'item', type: 'button', disabled: !g.total, onclick: () => iniciar({ tipo: 'trampa', trampa: g.t }) },
        h('span', { class: 'num' }, icono('trampa')),
        h('span', { class: 'crece' }, h('div', { class: 'titulo' }, TRAMPAS[g.t]), h('div', { class: 'sub' }, `${g.total} preguntas · ${g.dom} dominadas`), barra([[pct(g.dom, g.total), ''], [pct(g.vistas - g.dom, g.total), 'b2']])),
        icono('flecha')))))));
}
