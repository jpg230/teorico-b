// Estadísticas: aciertos global, por bloque y por subtema; simulacros; cobertura; indicador "listo para examen".
import { st, racha } from '../store.js';
import * as D from '../data.js';
import { h, ico, barra, chip, cab, pct, dato, fecha, anade } from '../ui.js';
import { resumen, simulacros, listo } from '../stats.js';

function grafico(sims, ex) {
  // Evolución de los últimos simulacros: barras con el número de fallos y la línea del máximo admitido
  const W = 320, H = 140, m = { l: 26, r: 6, t: 10, b: 20 };
  const max = Math.max(ex.fallosMax + 2, ...sims.map((s) => s.fallos));
  const aw = (W - m.l - m.r) / Math.max(sims.length, 6), y = (v) => m.t + (H - m.t - m.b) * (1 - v / max);
  const barras = sims.map((s, i) => `<rect x="${(m.l + i * aw + aw * 0.15).toFixed(1)}" y="${y(s.fallos).toFixed(1)}" width="${(aw * 0.7).toFixed(1)}" height="${Math.max(2, y(0) - y(s.fallos)).toFixed(1)}" rx="3" fill="${s.apto ? 'var(--ok)' : 'var(--mal)'}"><title>${fecha(s.ts, true)}: ${s.fallos} fallos (${s.apto ? 'apto' : 'no apto'})</title></rect><text x="${(m.l + i * aw + aw / 2).toFixed(1)}" y="${(y(s.fallos) - 3).toFixed(1)}" text-anchor="middle" font-size="10" fill="currentColor">${s.fallos}</text>`).join('');
  return `<svg class="grafico" viewBox="0 0 ${W} ${H}" role="img" aria-label="Fallos en los últimos simulacros"><line x1="${m.l}" x2="${W - m.r}" y1="${y(0)}" y2="${y(0)}" stroke="var(--borde)"/><line x1="${m.l}" x2="${W - m.r}" y1="${y(ex.fallosMax + 0.5)}" y2="${y(ex.fallosMax + 0.5)}" stroke="var(--acento)" stroke-dasharray="4 3"/><text x="${m.l - 4}" y="${y(ex.fallosMax + 0.5) + 3}" text-anchor="end" font-size="10" fill="currentColor">${ex.fallosMax}</text><text x="${m.l - 4}" y="${y(0) + 3}" text-anchor="end" font-size="10" fill="currentColor">0</text>${barras}<text x="${W - m.r}" y="${H - 5}" text-anchor="end" font-size="10" fill="currentColor" opacity=".7">fallos por simulacro · línea: máximo para aprobar</text></svg>`;
}

export async function render(cont) {
  const x = await D.indice();
  const e = st(), r = resumen(x, e), s = simulacros(e), li = listo(x, e, r), rc = racha();
  const icono = (n) => h('span', { html: ico[n], style: 'display:contents' });
  anade(cont, cab('Estadísticas', { atras: '#/mas' }),
    h('div', { class: 'tarjeta' },
      h('h2', null, h('span', { class: 'luz' + (li.listo ? ' si' : '') }), li.listo ? 'Listo para examen' : 'Todavía no estás listo para examen'),
      h('ul', { class: 'lista' },
        h('li', null, h('div', { class: 'item', style: 'cursor:default' }, h('span', { class: 'crece' }, 'Cinco últimos simulacros aptos', h('div', { class: 'sub' }, `${li.aptosSeguidos} de 5 seguidos`)), chip(li.cincoAptos ? 'Cumplido' : 'Pendiente', li.cincoAptos ? 'ok' : 'duda'))),
        h('li', null, h('div', { class: 'item', style: 'cursor:default' }, h('span', { class: 'crece' }, 'Al menos el 90 % de la ruta esencial dominada', h('div', { class: 'sub' }, `${r.esencial.dominados} de ${r.esencial.total} puntos (${Math.floor(li.pctPuntos)} %)`), barra([[li.pctPuntos, '']])), chip(li.pctPuntos >= 90 ? 'Cumplido' : 'Pendiente', li.pctPuntos >= 90 ? 'ok' : 'duda'))))),
    h('div', { class: 'tarjeta' }, h('h2', null, 'Global'),
      h('div', { class: 'datos' },
        dato(`${pct(r.resp.ok, r.resp.n)} %`, `aciertos (${r.resp.ok} de ${r.resp.n} respuestas)`),
        dato(`${s.aptos}/${s.total}`, 'simulacros aprobados'),
        dato(String(r.fallos), 'en el banco de fallos'),
        dato(String(rc.dias), `días de racha (mejor: ${rc.mejor})`))),
    h('div', { class: 'tarjeta' }, h('h2', null, 'Ruta esencial'),
      h('p', { class: 'peq tenue' }, 'Lo que más se pregunta. Estúdialo primero: es lo que decide si estás listo.'),
      barra([[pct(r.esencial.dominados, r.esencial.total), ''], [pct(r.esencial.vistos, r.esencial.total), 'b2']], true),
      h('div', { class: 'datos', style: 'margin-top:12px' }, dato(`${pct(r.esencial.dominados, r.esencial.total)} %`, 'puntos dominados'), dato(`${r.esencial.vistas}/${r.esencial.preg}`, 'preguntas vistas'), dato(`${r.esencial.leidos}/${r.esencial.apartados}`, 'apartados leídos'))),
    h('div', { class: 'tarjeta' }, h('h2', null, 'Todo el temario'),
      h('p', { class: 'peq tenue' }, 'Puntos del mapa de contenidos: un punto está dominado cuando has acertado la última vez todas sus preguntas contestadas y ninguna está en el banco de fallos.'),
      barra([[pct(r.puntos.dominados, r.puntos.total), ''], [pct(r.puntos.vistos, r.puntos.total), 'b2']], true),
      h('div', { class: 'datos', style: 'margin:12px 0' }, dato(String(r.puntos.dominados), 'puntos dominados'), dato(String(r.puntos.vistos), 'vistos sin dominar'), dato(String(r.puntos.sin), 'sin ver')),
      h('div', { class: 'peq tenue', style: 'margin-bottom:4px' }, `Banco de preguntas contestado: ${r.preg.vistas} de ${r.preg.total} (${pct(r.preg.vistas, r.preg.total)} %)`),
      barra([[pct(r.preg.vistas, r.preg.total), '']]),
      h('div', { class: 'peq tenue', style: 'margin:10px 0 4px' }, `Temario leído: ${r.apartados.leidos} de ${r.apartados.total} apartados (${pct(r.apartados.leidos, r.apartados.total)} %)`),
      barra([[pct(r.apartados.leidos, r.apartados.total), '']])),
    h('div', { class: 'tarjeta' }, h('h2', null, 'Simulacros'),
      s.total ? [h('div', { html: grafico(s.ultimos, x.examen) }), h('p', { class: 'peq tenue' }, `${s.total} hechos, ${s.aptos} aprobados. Últimos ${s.ultimos.length}: ${s.ultimos.map((y) => y.fallos).join(', ')} fallos.`)]
        : h('p', { class: 'tenue' }, 'Todavía no has hecho ningún simulacro.'),
      h('a', { class: 'btn chico', href: '#/simulacro' }, 'Ir a simulacros')),
    h('div', { class: 'tarjeta' }, h('h2', null, 'Por bloque y subtema'),
      x.bloques.map((b) => { const sb = r.bloques.get(b.n);
        return h('details', { class: 'pleg' },
          h('summary', null, h('span', { class: 'num' }, b.n),
            h('span', { class: 'crece' }, h('div', { style: 'font-weight:650' }, b.titulo),
              h('div', { class: 'sub peq tenue' }, sb.resp ? `${pct(sb.ok, sb.resp)} % de aciertos · ${sb.pDom} de ${sb.puntos} puntos dominados` : `Sin respuestas · ${sb.puntos} puntos`),
              barra([[pct(sb.pDom, sb.puntos), ''], [pct(sb.pVistos, sb.puntos), 'b2']])),
            icono('flecha')),
          h('ul', { class: 'lista', style: 'padding:0 0 10px 48px' }, b.subtemas.map((su) => { const ss = r.subtemas.get(su.id) || { preg: 0, vistas: 0, resp: 0, ok: 0 };
            return h('li', null, h('div', { class: 'item', style: 'cursor:default' }, h('span', { class: 'crece' }, h('div', null, su.titulo), h('div', { class: 'sub' }, `${ss.vistas} de ${ss.preg} preguntas vistas`)),
              ss.resp ? chip(`${pct(ss.ok, ss.resp)} %`, pct(ss.ok, ss.resp) >= 90 ? 'ok' : pct(ss.ok, ss.resp) >= 70 ? 'duda' : 'mal') : chip('—'))); }))); })));
}
