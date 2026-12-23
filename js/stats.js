// Cálculos de progreso a partir del índice de contenido y del estado guardado.
import { st, hoy, tocaRepaso } from './store.js';

// Estado de una pregunta: 'sin' (nunca contestada), 'dominada' (última respuesta correcta y fuera del banco de fallos), 'floja'
export function estadoPregunta(qid, e = st()) {
  const p = e.preg[qid];
  if (!p || !p.n) return 'sin';
  return p.bien && !e.fallos[qid] ? 'dominada' : 'floja';
}

// Estado de un punto del mapa: 'dominado' si tiene al menos una pregunta contestada y todas las contestadas están dominadas
export function estadoPunto(x, pid, e = st()) {
  const qs = x.pregDePunto.get(pid) || [];
  let vistas = 0, dom = 0;
  for (const q of qs) { const s = estadoPregunta(q, e); if (s !== 'sin') { vistas++; if (s === 'dominada') dom++; } }
  if (!vistas) return 'sin';
  return dom === vistas ? 'dominado' : 'visto';
}

export function resumen(x, e = st()) {
  const r = { preg: { total: x.preg.length, vistas: 0, dominadas: 0 }, resp: { n: 0, ok: 0 }, puntos: { total: x.puntos.length, dominados: 0, vistos: 0, sin: 0 },
    apartados: { total: x.leer.length, leidos: 0 }, esencial: { total: 0, dominados: 0, vistos: 0, sin: 0, preg: 0, vistas: 0, apartados: 0, leidos: 0 }, repaso: 0, fallos: Object.keys(e.fallos).filter((q) => x.pregPorId.has(q)).length, bloques: new Map(), subtemas: new Map() };
  const blo = (n) => { if (!r.bloques.has(n)) r.bloques.set(n, { n, preg: 0, vistas: 0, dominadas: 0, resp: 0, ok: 0, puntos: 0, pDom: 0, pVistos: 0, apartados: 0, leidos: 0 }); return r.bloques.get(n); };
  const sub = (id, n) => { if (!r.subtemas.has(id)) r.subtemas.set(id, { id, bloque: n, preg: 0, vistas: 0, dominadas: 0, resp: 0, ok: 0 }); return r.subtemas.get(id); };
  for (const b of x.bloques) blo(b.n);
  const finHoy = new Date(hoy() + 'T23:59:59').getTime();
  for (const q of x.preg) {
    const toca = tocaRepaso(q.id, e); if (toca && toca <= finHoy) r.repaso++;
    if (q.esencial) { r.esencial.preg++; if ((e.preg[q.id] || {}).n) r.esencial.vistas++; }
    const b = blo(q.bloque), s = sub(q.subtema, q.bloque); b.preg++; s.preg++;
    const p = e.preg[q.id];
    if (p && p.n) {
      r.preg.vistas++; b.vistas++; s.vistas++;
      r.resp.n += p.ok + p.ko; r.resp.ok += p.ok; b.resp += p.ok + p.ko; b.ok += p.ok; s.resp += p.ok + p.ko; s.ok += p.ok;
      if (p.bien && !e.fallos[q.id]) { r.preg.dominadas++; b.dominadas++; s.dominadas++; }
    }
  }
  for (const a of x.leer) {
    if (a.esencial) { r.esencial.apartados++; if (e.leidos[a.id]) r.esencial.leidos++; }
    const b = blo(a.bloque); b.apartados++; if (e.leidos[a.id]) { b.leidos++; r.apartados.leidos++; }
    for (const pid of a.puntos) {
      if (!x.cuenta(pid)) continue;
      b.puntos++; const s = estadoPunto(x, pid, e);
      if (x.esencial.has(pid)) { r.esencial.total++; r.esencial[s === 'dominado' ? 'dominados' : s === 'visto' ? 'vistos' : 'sin']++; }
      if (s === 'dominado') { r.puntos.dominados++; b.pDom++; } else if (s === 'visto') { r.puntos.vistos++; b.pVistos++; } else r.puntos.sin++;
    }
  }
  return r;
}

export function simulacros(e = st()) {
  const l = (e.simulacros || []).filter((s) => !s.oficial); // los exámenes oficiales llevan su propia cuenta
  const ult5 = l.slice(-5);
  return { total: l.length, aptos: l.filter((s) => s.apto).length, ultimos: l.slice(-12), ult5, cincoAptos: ult5.length === 5 && ult5.every((s) => s.apto) };
}

// Indicador "listo para examen": los cinco últimos simulacros aptos y al menos el 90 % de la ruta esencial dominada
export function listo(x, e = st(), r = resumen(x, e)) {
  const s = simulacros(e);
  const pctPuntos = r.esencial.total ? (100 * r.esencial.dominados) / r.esencial.total : 0;
  return { listo: s.cincoAptos && pctPuntos >= 90, cincoAptos: s.cincoAptos, pctPuntos, aptosSeguidos: (() => { let n = 0; for (let i = s.ult5.length - 1; i >= 0 && s.ult5[i].apto; i--) n++; return n; })() };
}

export function bloqueMasFlojo(x, e = st(), r = resumen(x, e)) {
  // El de peor porcentaje de aciertos con un mínimo de respuestas; si no hay datos, el de menos preguntas vistas
  if (!r.resp.n) return null; // sin respuestas no hay bloque flojo que señalar
  let peor = null;
  for (const b of r.bloques.values()) { if (b.resp >= 10) { const p = b.ok / b.resp; if (!peor || p < peor.p) peor = { n: b.n, p, motivo: 'aciertos' }; } }
  if (peor && peor.p < 0.9) return peor;
  let menos = null;
  for (const b of r.bloques.values()) { if (!b.preg) continue; const p = b.vistas / b.preg; if (!menos || p < menos.p) menos = { n: b.n, p, motivo: 'sinver' }; }
  return menos && menos.p < 1 ? menos : peor;
}

// ---------- Plan de estudio ----------
export function diasHasta(fechaISO, desde = new Date()) {
  const a = new Date(hoy(desde) + 'T12:00:00'), b = new Date(fechaISO + 'T12:00:00');
  return Math.round((b - a) / 86400000);
}
export function plan(x, e = st(), r = resumen(x, e)) {
  const f = e.plan && e.plan.fechaExamen;
  if (!f) return null;
  const dias = diasHasta(f); // días que quedan sin contar el del examen
  const iniHoy = new Date(hoy() + 'T00:00:00').getTime();
  const actHoy = e.actividad[hoy()] || { preg: 0, ok: 0, leidos: 0, sim: 0 };
  let nuevasHoy = 0; for (const p of Object.values(e.preg)) if ((p.pri || 0) >= iniHoy) nuevasHoy++;
  const leidosHoy = Object.values(e.leidos).filter((t) => t >= iniHoy).length;
  // Primero se reparte la ruta esencial; cuando está vista, lo que quede del temario y del banco
  const es = r.esencial, enEsencial = es.apartados - es.leidos + es.preg - es.vistas > 0;
  const aptPend = enEsencial ? es.apartados - es.leidos : r.apartados.total - r.apartados.leidos, pregPend = enEsencial ? es.preg - es.vistas : r.preg.total - r.preg.vistas;
  if (dias <= 0) return { fecha: f, dias, pasado: dias < 0, hoyEs: dias === 0, aptPend, pregPend, actHoy, nuevasHoy, leidosHoy };
  // Se reservan los últimos días para simulacros y repaso (hasta 5, sin pasar de un tercio del plazo)
  const reserva = Math.min(5, Math.floor(dias / 3));
  const utiles = Math.max(1, dias - reserva);
  const objApt = Math.ceil((aptPend + leidosHoy) / utiles);
  const objPreg = Math.max(aptPend + pregPend > 0 ? 10 : 0, Math.ceil((pregPend + nuevasHoy) / utiles / 5) * 5);
  // Simulacros: en la reserva final, uno al día; antes, uno por semana cuando ya se ha visto parte del banco
  const enReserva = dias <= reserva;
  const haceSim = e.simulacros.length ? Math.floor((Date.now() - e.simulacros[e.simulacros.length - 1].ts) / 86400000) : Infinity;
  const tocaSim = enReserva ? actHoy.sim < 1 : (r.preg.vistas / Math.max(1, r.preg.total) > 0.25 && haceSim >= 7);
  const exigente = objPreg > 150 || objApt > 15;
  // Fecha en la que se acabaría a un ritmo sostenible (60 preguntas nuevas y 6 apartados al día)
  const diasComodos = Math.max(Math.ceil(pregPend / 60), Math.ceil(aptPend / 6)) + 5;
  return { fecha: f, dias, reserva, utiles, enReserva, objApt, objPreg, aptPend, pregPend, leidosHoy, nuevasHoy, actHoy, tocaSim, exigente, diasComodos, fallosPend: r.fallos, repaso: r.repaso, enEsencial };
}
