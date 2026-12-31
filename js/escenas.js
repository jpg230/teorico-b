// Dibujo de situaciones de tráfico vistas desde arriba, a partir de una descripción breve (data/escenas.json).
// Se circula por la derecha. Formato y ejemplos en docs/ESPECIFICACION-ESCENAS.md.
const W = 320, H = 200;
const C = { asfalto: '#5b626c', arcen: '#7a818b', acera: '#c9c3b8', hierba: '#8fb07a', linea: '#fff', isla: '#7fa36b', bici: '#b5524a', bus: '#8a5a3c' };
const COLOR = { azul: '#2f6fdb', rojo: '#d23c3c', verde: '#2e9e5b', amarillo: '#e8b321', blanco: '#f2f4f7', gris: '#a9b0ba', naranja: '#e67a22', negro: '#30353c' };
const r = (x, y, w, h, f, extra = '') => `<rect x="${+x.toFixed(1)}" y="${+y.toFixed(1)}" width="${+w.toFixed(1)}" height="${+h.toFixed(1)}" fill="${f}" ${extra}/>`;
const li = (x1, y1, x2, y2, o = {}) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${o.c || C.linea}" stroke-width="${o.w || 2}" ${o.d ? `stroke-dasharray="${o.d}"` : ''} fill="none"/>`;
const esc = (t) => String(t).replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));

// Vehículos dibujados mirando a la derecha y centrados en (0,0). [largo, ancho]
const MEDIDA = { coche: [32, 16], furgoneta: [38, 17], camion: [56, 19], bus: [58, 19], moto: [20, 8], bici: [19, 6], vmp: [13, 6], tractor: [28, 18], ambulancia: [38, 17], policia: [32, 16], bomberos: [52, 19], tranvia: [84, 17], remolque: [58, 16], peaton: [10, 10], animal: [16, 7], obras: [20, 14], obstaculo: [16, 16] };
function figura(t, color) {
  const [l, a] = MEDIDA[t] || MEDIDA.coche, x = -l / 2, y = -a / 2;
  const caja = (f, rx = 4) => `<rect x="${x}" y="${y}" width="${l}" height="${a}" rx="${rx}" fill="${f}" stroke="#1c2026" stroke-width="1"/>`;
  const cristal = (cx, w) => `<rect x="${cx}" y="${y + 2.5}" width="${w}" height="${a - 5}" rx="1.5" fill="#22303f"/>`;
  const luces = `<path d="M${l / 2 - 1} ${y + 3}v3M${l / 2 - 1} ${-y - 6}v3" stroke="#ffe9a0" stroke-width="2"/><path d="M${x + 1} ${y + 3}v3M${x + 1} ${-y - 6}v3" stroke="#ff5a4f" stroke-width="2"/>`;
  const cabeza = (cx, f = '#f0c9a4', rr = 3) => `<circle cx="${cx}" cy="0" r="${rr}" fill="${f}" stroke="#1c2026" stroke-width=".8"/>`;
  switch (t) {
    case 'moto': return `<rect x="-10" y="-1.8" width="20" height="3.6" rx="1.8" fill="#1c2026"/><rect x="-5" y="-4" width="9" height="8" rx="3" fill="${color}"/>${cabeza(0, '#fff')}`;
    case 'bici': return `<path d="M-9.5 0H9.5" stroke="#1c2026" stroke-width="2"/><path d="M5 -4V4" stroke="#1c2026" stroke-width="1.4"/><rect x="-4" y="-3.6" width="7" height="7.2" rx="2.6" fill="${color}"/>${cabeza(1)}`;
    case 'vmp': return `<rect x="-6.5" y="-1.6" width="13" height="3.2" rx="1.6" fill="#1c2026"/><path d="M5 -4V4" stroke="#1c2026" stroke-width="1.4"/><circle r="4.4" fill="${color}"/>${cabeza(0)}`;
    case 'peaton': return `<ellipse rx="3.4" ry="6" fill="${color}" stroke="#1c2026" stroke-width=".8"/>${cabeza(0)}`;
    case 'animal': return `<ellipse rx="7" ry="3.5" fill="#8a5b36" stroke="#1c2026" stroke-width=".8"/><circle cx="8" r="2.6" fill="#8a5b36" stroke="#1c2026" stroke-width=".8"/>`;
    case 'obras': return `<rect x="-10" y="-7" width="20" height="14" fill="#c9a26b" stroke="#1c2026"/><path d="M-10 -7L10 7M10 -7L-10 7" stroke="#d23c3c" stroke-width="2.4"/>`;
    case 'obstaculo': return `<path d="M-8 4l4-11 8-1 5 8-3 7-9 1z" fill="#8a7560" stroke="#1c2026"/>`;
    case 'camion': return `<rect x="${x}" y="${y}" width="${l - 15}" height="${a}" rx="1.5" fill="${color}" stroke="#1c2026"/><rect x="${l / 2 - 14}" y="${y + 1}" width="14" height="${a - 2}" rx="3" fill="#dfe4ea" stroke="#1c2026"/><rect x="${l / 2 - 6}" y="${y + 3}" width="4" height="${a - 6}" fill="#22303f"/>${luces}`;
    case 'bus': return caja(color, 3) + cristal(l / 2 - 7, 4) + `<path d="M${x + 5} ${y + 3}H${l / 2 - 10}M${x + 5} ${-y - 3}H${l / 2 - 10}" stroke="#22303f" stroke-width="2.4" stroke-dasharray="6 2"/>` + luces;
    case 'tranvia': return caja(color, 5) + cristal(l / 2 - 7, 4) + cristal(x + 3, 4) + `<path d="M0 ${y}V${-y}" stroke="#1c2026" stroke-width="2"/>`;
    case 'tractor': return `<rect x="-14" y="-9" width="11" height="4.5" rx="1" fill="#1c2026"/><rect x="-14" y="4.5" width="11" height="4.5" rx="1" fill="#1c2026"/><rect x="6" y="-7" width="6" height="3" fill="#1c2026"/><rect x="6" y="4" width="6" height="3" fill="#1c2026"/><rect x="-12" y="-5" width="26" height="10" rx="2" fill="${color}" stroke="#1c2026"/><rect x="-9" y="-4" width="10" height="8" fill="#22303f"/>`;
    case 'remolque': return `<rect x="-29" y="-7.5" width="21" height="15" rx="1.5" fill="#b9bfc8" stroke="#1c2026"/><path d="M-8 0H-3" stroke="#1c2026" stroke-width="2"/><g transform="translate(13 0)">${figura('coche', color)}</g>`;
    default: {
      let s = caja(color) + cristal(l / 2 - 13, 6) + cristal(x + 4, 4) + luces;
      if (t === 'ambulancia') s += '<path d="M-7 0H3M-2 -5V5" stroke="#d23c3c" stroke-width="3"/>';
      if (['ambulancia', 'policia', 'bomberos'].includes(t)) s += `<rect x="1" y="${y + 2}" width="3.5" height="${a / 2 - 2}" fill="#2f6fdb"/><rect x="1" y="0" width="3.5" height="${a / 2 - 2}" fill="${t === 'policia' ? '#d23c3c' : '#2f6fdb'}"/>`;
      return s;
    }
  }
}
const COLOR_DE = { camion: 'gris', bus: 'verde', moto: 'rojo', bici: 'naranja', vmp: 'verde', tractor: 'verde', ambulancia: 'blanco', policia: 'blanco', bomberos: 'rojo', tranvia: 'amarillo', peaton: 'amarillo', furgoneta: 'blanco' };
function vehiculo(v, x, y, ang) {
  const t = v.t || 'coche', color = COLOR[v.color] || COLOR[v.tu ? 'azul' : COLOR_DE[t] || 'rojo'], [l, a] = MEDIDA[t] || MEDIDA.coche;
  let s = `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang})">${figura(t, color)}`;
  const amb = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="3" fill="#ffa51f" stroke="#7a4300" stroke-width=".7"/>`;
  if (v.luz === 'izq' || v.luz === 'emergencia') s += amb(l / 2 - 2, -a / 2) + amb(-l / 2 + 2, -a / 2);
  if (v.luz === 'der' || v.luz === 'emergencia') s += amb(l / 2 - 2, a / 2) + amb(-l / 2 + 2, a / 2);
  if (v.luz === 'freno') s += `<path d="M${-l / 2 - 1} ${-a / 2 + 1}v4M${-l / 2 - 1} ${a / 2 - 5}v4" stroke="#ff2a1f" stroke-width="4"/>`;
  s += '</g>';
  const e = v.tu ? 'TÚ' : v.e;
  // En las figuras pequeñas la etiqueta va al lado, para no taparlas
  if (e && a <= 10) { const r = (ang * Math.PI) / 180, vert = Math.abs(Math.sin(r)) > 0.7, w = 7 + String(e).length * 6.1; return { s, e: vert ? etiqueta(e, x + w / 2 + 8, y, !!v.tu) : etiqueta(e, x, y - 14, !!v.tu) }; }
  return { s, e: e ? etiqueta(e, x, y, !!v.tu) : '' };
}
const etiqueta = (t, x, y, tu) => { const w = 7 + String(t).length * 6.1; return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><rect x="${-w / 2}" y="-6.5" width="${w}" height="13" rx="6.5" fill="${tu ? '#0b3f9e' : '#fff'}" stroke="${tu ? '#fff' : '#1c2026'}" stroke-width="1"/><text y="3.4" text-anchor="middle" font-size="9.5" font-weight="700" font-family="system-ui,sans-serif" fill="${tu ? '#fff' : '#1c2026'}">${esc(t)}</text></g>`; };
const flecha = (d, tu) => `<path d="${d}" fill="none" stroke="#1c2026" stroke-width="5.5" stroke-linecap="round" opacity=".55"/><path d="${d}" fill="none" stroke="${tu ? '#7fc0ff' : '#ffd84a'}" stroke-width="3.2" stroke-linecap="round" marker-end="url(#fl${tu ? 't' : 'o'})"/>`;
const DEFS = `<defs>${[['t', '#7fc0ff'], ['o', '#ffd84a']].map(([k, c]) => `<marker id="fl${k}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c}" stroke="#1c2026" stroke-width=".8"/></marker>`).join('')}</defs>`;
const cebra = (x, y, w, h, vert) => { let s = ''; if (vert) for (let i = y + 2; i < y + h - 2; i += 8) s += r(x, i, w, 4.5, C.linea); else for (let i = x + 2; i < x + w - 2; i += 8) s += r(i, y, 4.5, h, C.linea); return s; };
function semaforo(c, x, y) { const on = (k, col) => (c === k || c === k + '-int' ? col : '#3a3f46'); return `<g transform="translate(${x} ${y})"><rect x="-5.5" y="-14" width="11" height="28" rx="3" fill="#15181c" stroke="#fff" stroke-width=".8"/><circle cy="-8.5" r="3.5" fill="${on('rojo', '#ff4136')}"/><circle r="3.5" fill="${on('amarillo', '#ffc21a')}"/><circle cy="8.5" r="3.5" fill="${on('verde', '#2ecc71')}"/>${/-int$/.test(c) ? '<path d="M-10 0h-3M10 0h3M-9 -4l-3 -2M9 -4l3 -2" stroke="#ffc21a" stroke-width="1.4"/>' : ''}</g>`; }
function agente(x, y) { return `<g transform="translate(${x} ${y})"><circle r="6.5" fill="#1d3a6e" stroke="#fff"/><path d="M-13 0H13" stroke="#1d3a6e" stroke-width="4.5" stroke-linecap="round"/><path d="M-13 0h4M9 0h4" stroke="#f3e500" stroke-width="4.5"/><circle r="3.4" fill="#f0c9a4" stroke="#1c2026" stroke-width=".7"/></g>`; }
function senalEn(id, x, y, sen, tam = 27) {
  const s = sen && sen.porId.get(id); if (!s || !s.svg) return '';
  const inner = s.svg.replace(/^[\s\S]*?<svg([^>]*)>/, (_, at) => `<svg ${at.replace(/\s(width|height|x|y|class|style)="[^"]*"/g, '')} x="${x - tam / 2}" y="${y - tam / 2}" width="${tam}" height="${tam}">`);
  return `<rect x="${x - tam / 2 - 2}" y="${y - tam / 2 - 2}" width="${tam + 4}" height="${tam + 4}" rx="4" fill="#fff" opacity=".88"/>${inner}`;
}

// ---------- Cruce (y cruce en T): brazos N, S, E, O. Cada vehículo entra por «de» ----------
const DIR = { S: [0, -1], N: [0, 1], O: [1, 0], E: [-1, 0] }; // sentido de avance al entrar por ese brazo
const ANG = { S: -90, N: 90, O: 0, E: 180 };
const SALE = { S: { recto: 'N', der: 'E', izq: 'O', cambio: 'S' }, N: { recto: 'S', der: 'O', izq: 'E', cambio: 'N' }, O: { recto: 'E', der: 'S', izq: 'N', cambio: 'O' }, E: { recto: 'O', der: 'N', izq: 'S', cambio: 'E' } };
function cruce(z, sen) {
  const n = z.carriles || 1, a = 24 * n, cx = W / 2, cy = H / 2, br = (z.brazos || 'NSEO').split(''), p = [], enc = [], et = [];
  const fondo = z.fuera ? C.hierba : C.acera; p.push(r(0, 0, W, H, fondo));
  const hay = (b) => br.includes(b);
  if (hay('N')) p.push(r(cx - a, 0, 2 * a, cy, C.asfalto)); if (hay('S')) p.push(r(cx - a, cy, 2 * a, cy, C.asfalto));
  if (hay('O')) p.push(r(0, cy - a, cx, 2 * a, C.asfalto)); if (hay('E')) p.push(r(cx, cy - a, cx, 2 * a, C.asfalto));
  p.push(r(cx - a, cy - a, 2 * a, 2 * a, C.asfalto));
  const m = a + 4;
  const eje = { d: z.eje === 'continua' ? '' : '9 7' };
  const tr = { N: [cx, 0, cx, cy - m], S: [cx, cy + m, cx, H], O: [0, cy, cx - m, cy], E: [cx + m, cy, W, cy] };
  for (const b of br) { p.push(li(...tr[b], eje));
    for (let k = 1; k < n; k++) for (const s of [-1, 1]) { const q = [...tr[b]]; if (b === 'N' || b === 'S') { q[0] += s * 24 * k; q[2] += s * 24 * k; } else { q[1] += s * 24 * k; q[3] += s * 24 * k; } p.push(li(...q, { d: '5 6', w: 1.4 })); } }
  if (z.rejilla) p.push(`<g stroke="#ffd21f" stroke-width="1.6">${[...Array(7)].map((_, i) => `<path d="M${cx - a + (i * 2 * a) / 6} ${cy - a}L${cx - a} ${cy - a + (i * 2 * a) / 6}M${cx + a - (i * 2 * a) / 6} ${cy + a}L${cx + a} ${cy + a - (i * 2 * a) / 6}"/>`).join('')}</g>`);
  const pasos = z.pasos || '';
  for (const b of pasos) p.push(b === 'N' ? cebra(cx - a, cy - a - 17, 2 * a, 12) : b === 'S' ? cebra(cx - a, cy + a + 5, 2 * a, 12) : b === 'O' ? cebra(cx - a - 17, cy - a, 12, 2 * a, 1) : cebra(cx + a + 5, cy - a, 12, 2 * a, 1));
  // Posición de entrada: d = distancia al cruce, c = carril contado desde la derecha
  const desde = (b, d, c = 0) => { const [ux, uy] = DIR[b], lat = 24 * (n - 1 - c) + 12; return [cx - ux * (a + d) - uy * lat, cy - uy * (a + d) + ux * lat]; };
  const hacia = (b, d, c = 0) => { const [ux, uy] = DIR[b], lat = 24 * (n - 1 - c) + 12; return [cx - ux * (a + d) + uy * lat, cy - uy * (a + d) - ux * lat]; };
  for (const v of z.v || []) {
    if (v.t === 'peaton' && v.cruza) { const b = v.cruza, k = (v.x ?? 25) / 100, q = b === 'N' ? [cx - a + 2 * a * k, cy - a - 11] : b === 'S' ? [cx - a + 2 * a * k, cy + a + 11] : b === 'O' ? [cx - a - 11, cy - a + 2 * a * k] : [cx + a + 11, cy - a + 2 * a * k];
      const o = vehiculo(v, ...q, b === 'N' || b === 'S' ? 0 : 90); enc.push(o.s); et.push(o.e); continue; }
    const b = v.de || 'S', l = (MEDIDA[v.t || 'coche'] || MEDIDA.coche)[0], atras = pasos.includes(b) ? 20 : 5;
    let x, y, ang = ANG[b];
    if (v.en === 'dentro') [x, y] = desde(b, -a * 0.75, v.c); else [x, y] = desde(b, atras + l / 2 + (v.d || 0), v.c);
    if (v.dx) x += v.dx; // corrimiento lateral dentro del carril
    const o = vehiculo(v, x, y, ang); enc.push(o.s); et.push(o.e);
    if (v.va) { const s = SALE[b][v.va], [ux, uy] = DIR[b], [vx, vy] = DIR[s] || [0, 0], x0 = x + ux * (l / 2 + 3), y0 = y + uy * (l / 2 + 3), cs = v.va === 'izq' || v.va === 'cambio' ? n - 1 : v.c || 0, [x1, y1] = hacia(s, v.va === 'recto' ? 16 : 20, cs);
      const e = desde(b, 0, v.c), f = hacia(s, 0, cs);
      if (v.va === 'recto') p.push(flecha(`M${x0} ${y0}L${x1 + (v.dx || 0)} ${y1}`, v.tu));
      else if (v.va === 'cambio') p.push(flecha(`M${x0} ${y0}L${e[0]} ${e[1]}C${e[0] + ux * a * 1.3} ${e[1] + uy * a * 1.3} ${f[0] + ux * a * 1.3} ${f[1] + uy * a * 1.3} ${x1} ${y1}`, v.tu));
      else { const qx = ux ? f[0] : e[0], qy = ux ? e[1] : f[1]; p.push(flecha(`M${x0} ${y0}L${e[0]} ${e[1]}Q${qx} ${qy} ${f[0]} ${f[1]}L${x1} ${y1}`, v.tu)); } void vx; void vy; }
  }
  const lado = { S: [cx + a + 19, cy + a + 22], N: [cx - a - 19, cy - a - 22], O: [cx - a - 22, cy + a + 19], E: [cx + a + 22, cy - a - 19] };
  for (const [b, id] of Object.entries(z.senales || {})) p.push(senalEn(id, ...lado[b], sen));
  for (const [b, c] of Object.entries(z.semaforos || {})) { const q = lado[b]; p.push(semaforo(c, q[0] + ((z.senales || {})[b] ? (b === 'S' ? 26 : b === 'N' ? -26 : 0) : 0), q[1])); }
  for (const b of br) { const id = (z.senales || {})[b], sem = (z.semaforos || {})[b]; if (id !== 'R-2' && id !== 'R-1' && !sem) continue; // línea de detención o de ceda el paso
    const [ux, uy] = DIR[b], q = pasos.includes(b) ? 21 : 3, x = cx - ux * (a + q), y = cy - uy * (a + q); p.push(li(x - uy * 1, y + ux * 1, x - uy * (a - 1), y + ux * (a - 1), id === 'R-1' ? { d: '5 4', w: 3.4 } : { w: 4 })); }
  if (z.agente) enc.push(agente(cx, cy));
  return p.join('') + enc.join('') + et.join('');
}

// ---------- Glorieta: «de» = brazo por el que se espera; «en» = brazo a cuya altura se circula dentro ----------
function glorieta(z, sen) {
  const cx = W / 2, cy = H / 2, R = 74, r0 = 26, a = 21, p = [r(0, 0, W, H, z.fuera ? C.hierba : C.acera)], enc = [], et = [], br = (z.brazos || 'NSEO').split('');
  for (const b of br) p.push(b === 'N' ? r(cx - a, 0, 2 * a, cy, C.asfalto) : b === 'S' ? r(cx - a, cy, 2 * a, cy, C.asfalto) : b === 'O' ? r(0, cy - a, cx, 2 * a, C.asfalto) : r(cx, cy - a, cx, 2 * a, C.asfalto));
  p.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${C.asfalto}"/><circle cx="${cx}" cy="${cy}" r="${(R + r0) / 2}" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="7 7"/><circle cx="${cx}" cy="${cy}" r="${r0}" fill="${C.isla}" stroke="#e9e6df" stroke-width="3"/>`);
  for (const b of br) { if (b === 'O') p.push(li(0, cy, cx - R - 2, cy, { d: '9 7' }), li(cx - R + 1, cy + 2, cx - R + 1, cy + a, { d: '4 3', w: 2.5 })); if (b === 'E') p.push(li(cx + R + 2, cy, W, cy, { d: '9 7' }), li(cx + R - 1, cy - 2, cx + R - 1, cy - a, { d: '4 3', w: 2.5 })); if (b === 'S') p.push(li(cx, cy + R + 2, cx, H, { d: '9 7' })); if (b === 'N') p.push(li(cx, 0, cx, cy - R - 2, { d: '9 7' })); }
  const GR = { E: 0, N: 90, O: 180, S: 270 }, rad = (g) => (g * Math.PI) / 180, pt = (g, q) => [cx + q * Math.cos(rad(g)), cy - q * Math.sin(rad(g))];
  const ext = R - 12, int = r0 + 12;
  const arco = (g0, g1, q0, q1) => { let d = ''; const nn = Math.max(4, Math.round(Math.abs(g1 - g0) / 9)); for (let i = 0; i <= nn; i++) { const [x, y] = pt(g0 + ((g1 - g0) * i) / nn, q0 + (q1 - q0) * Math.min(1, i / (nn * 0.6))); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } return d; };
  for (const v of z.v || []) {
    const l = (MEDIDA[v.t || 'coche'] || MEDIDA.coche)[0], q = v.carril === 'int' ? int : ext; let x, y, ang, g0;
    if (v.en) { g0 = GR[v.en] + (v.g || 0); [x, y] = pt(g0, q); ang = -(g0 + 90); } else { const b = v.de || 'O', dist = R + 2 + l / 2 + (v.d || 0), [ux, uy] = DIR[b]; x = cx - ux * dist - uy * 10.5; y = cy - uy * dist + ux * 10.5; ang = ANG[b]; g0 = GR[b] + 20; }
    const o = vehiculo(v, x, y, ang); enc.push(o.s); et.push(o.e);
    if (v.sale) { let g1 = GR[v.sale] - 17; while (g1 <= g0 + 12) g1 += 360; const s = v.sale, [ux, uy] = DIR[s], fin = [cx - ux * (R + 15) + uy * 10.5, cy - uy * (R + 15) - ux * 10.5];
      const [hx, hy] = v.en ? pt(g0 + (l / 2 + 4) * 57.3 / q, q) : [x + DIR[v.de || 'O'][0] * (l / 2 + 2), y + DIR[v.de || 'O'][1] * (l / 2 + 2)];
      const g2 = v.en ? g0 + (l / 2 + 4) * 57.3 / q : g0 + 6; p.push(flecha(`M${hx.toFixed(1)} ${hy.toFixed(1)}` + arco(g2, g1, q, v.salePor === 'int' ? int : ext).replace('M', 'L') + `L${fin[0]} ${fin[1]}`, v.tu)); }
  }
  const lado = { S: [cx + a + 20, cy + R + 8], N: [cx - a - 20, cy - R - 8], O: [cx - R - 24, cy + a + 18], E: [cx + R + 24, cy - a - 18] };
  for (const [b, id] of Object.entries(z.senales || {})) p.push(senalEn(id, ...lado[b], sen));
  return p.join('') + enc.join('') + et.join('');
}

// ---------- Tramo recto: tú circulas hacia la derecha. c = 0 carril derecho propio, 1 el siguiente…; -1 sentido contrario ----------
function recta(z, sen) {
  const pr = z.propios ?? 1, op = z.contrarios ?? 1, an = 25, arc = z.arcen ? 15 : 0, bic = z.bici ? 14 : 0, med = z.mediana ? 12 : 0, ac = z.acera ? 24 : 0, ace = z.aceleracion || z.deceleracion ? an : 0;
  const alto = (pr + op) * an + med + arc * 2 + bic + ace, y0 = Math.max(6, (H - alto) / 2 - (ace ? 6 : 0)), p = [r(0, 0, W, H, z.acera ? C.acera : C.hierba)], enc = [], et = [];
  void ac;
  p.push(r(0, y0, W, (pr + op) * an + med + arc * 2, C.asfalto));
  if (arc) p.push(r(0, y0, W, arc, C.arcen), r(0, y0 + alto - arc - bic - ace, W, arc, C.arcen));
  const yc = y0 + arc + op * an, yp = yc + med, bajo = yp + pr * an; // yc: borde del sentido contrario; yp: comienzo del propio
  if (bic) p.push(r(0, bajo + arc, W, bic, C.bici), li(0, bajo + arc, W, bajo + arc, { w: 1.6 }));
  if (ace) { if (z.deceleracion) p.push(`<g transform="translate(${W} 0) scale(-1 1)">`); p.push(`<path d="M0 ${bajo + arc + 46}L70 ${bajo + arc}H200L236 ${bajo}V${bajo - 1}H0V${bajo + arc + 20}z" fill="${C.asfalto}"/><path d="M0 ${bajo + arc + 20}L52 ${bajo + 2}H0z" fill="${C.hierba}"/>`, li(60, bajo, 232, bajo, { d: '5 5', w: 3 })); if (z.deceleracion) p.push('</g>'); }
  if (arc) p.push(li(0, y0 + arc, W, y0 + arc, { w: 1.8 }), li(ace && !z.deceleracion ? 236 : 0, bajo, z.deceleracion ? 84 : W, bajo, { w: 1.8 }));
  if (med) p.push(r(0, yc + 2, W, med - 4, C.isla));
  else if (op && pr) { const e = z.eje || 'discontinua';
    if (e === 'discontinua') p.push(li(0, yc, W, yc, { d: '16 11', w: 2.4 })); else if (e === 'continua') p.push(li(0, yc, W, yc, { w: 2.6 })); else if (e === 'doble') p.push(li(0, yc - 2.6, W, yc - 2.6), li(0, yc + 2.6, W, yc + 2.6));
    else if (e !== 'ninguna') p.push(li(0, yc - 2.6, W, yc - 2.6, { d: e === 'mixta-propia' ? '' : '16 11' }), li(0, yc + 2.6, W, yc + 2.6, { d: e === 'mixta-propia' ? '16 11' : '' })); }
  if (z.central) p.push(li(0, yc, W, yc, { d: '9 11', w: 1.7 })); // tres carriles: el central es de los dos sentidos
  for (let k = 1; k < op; k++) p.push(li(0, yc - k * an, W, yc - k * an, { d: '9 11', w: 1.7 }));
  if (z.reversible) for (const y of [yc, yp + an]) p.push(r(0, y - 4, W, 8, C.asfalto), li(0, y - 2.6, W, y - 2.6, { d: '16 11' }), li(0, y + 2.6, W, y + 2.6, { d: '16 11' })); // el segundo carril, reversible
  else for (let k = 1; k < pr; k++) p.push(li(0, yp + k * an, W, yp + k * an, { d: '9 11', w: 1.7 }));
  if (z.paso !== undefined) p.push(cebra(W * z.paso / 100 - 9, y0 + arc, 18, alto - 2 * arc - bic - ace, 1));
  if (z.linea !== undefined) p.push(li(W * z.linea / 100, yp + 1, W * z.linea / 100, bajo - 1, { w: 4 }));
  const estr = z.estrecha; if (estr !== undefined) { const x = W * estr / 100; p.push(`<path d="M${x - 22} ${bajo + arc}L${x} ${bajo - an + 4}H${x + 74}L${x + 96} ${bajo + arc}z" fill="${z.acera ? C.acera : C.hierba}" stroke="#fff" stroke-width="2"/>`); }
  const yDe = (v) => { const c = v.c ?? 0; if (c === 'arcen') return bajo + arc / 2; if (c === 'arcen-op') return y0 + arc / 2; if (c === 'acera') return Math.min(H - 9, y0 + alto + 12); if (c === 'acera-op') return Math.max(9, y0 - 11); if (c === 'bici') return bajo + arc + bic / 2; if (c === 'aceleracion') return bajo + arc / 2 + 11; return c >= 0 ? bajo - an * (c + 0.5) : yc - an * (-c - 0.5); };
  if (z.noche) p.push(`<rect x="0" y="0" width="${W}" height="${H}" fill="#0a1024" opacity=".62"/>`);
  for (const v of z.v || []) {
    const x = W * (v.x ?? 30) / 100, y = yDe(v) + (v.dy || 0), contra = typeof v.c === 'number' ? v.c < 0 : v.c === 'arcen-op', sg = contra !== !!v.contra ? -1 : 1, l = (MEDIDA[v.t || 'coche'] || MEDIDA.coche)[0];
    if (v.t === 'peaton' && v.cruza !== undefined) { const yy = y0 + arc + (alto - 2 * arc - bic - ace) * v.cruza / 100; const o = vehiculo(v, x, yy, 90); enc.push(o.s); et.push(o.e); continue; }
    const o = vehiculo(v, x, y, (sg < 0 ? 180 : 0) + (v.gira || 0)); enc.push(o.s); et.push(o.e);
    const xa = x + sg * (l / 2 + 3);
    if (v.haz) { const L = v.haz === 'larga' ? 135 : 62, a = v.haz === 'larga' ? 21 : 13, q = x + sg * (l / 2); p.push(`<path d="M${q} ${y - 5}L${q + sg * L} ${y - a}V${y + a}L${q} ${y + 5}z" fill="#ffe9a0" opacity=".5"/>`); }
    if (v.va === 'recto') p.push(flecha(`M${xa} ${y}H${xa + sg * (v.largo || 34)}`, v.tu));
    if (v.va === 'atras') p.push(flecha(`M${x - sg * (l / 2 + 3)} ${y}h${-sg * 30}`, v.tu));
    if (v.va === 'adelanta') { const y1 = y - sg * an, L = v.largo || 130; p.push(flecha(`M${xa} ${y}c${sg * 16} 0 ${sg * 14} ${y1 - y} ${sg * 32} ${y1 - y}h${sg * (L - 68)}c${sg * 16} 0 ${sg * 16} ${y - y1} ${sg * 34} ${y - y1}`, v.tu)); }
    if (v.va === 'izq' || v.va === 'der') { const y1 = y + (v.va === 'izq' ? -sg : sg) * an; p.push(flecha(`M${xa} ${y}c${sg * 18} 0 ${sg * 16} ${y1 - y} ${sg * 36} ${y1 - y}h${sg * 12}`, v.tu)); }
    if (v.va === 'cambio') { const y1 = yc - an / 2; p.push(flecha(`M${xa} ${y}h${sg * 10}c${sg * 26} 0 ${sg * 26} ${y1 - y} 0 ${y1 - y}h${-sg * 26}`, v.tu)); }
  }
  let i = 0; for (const id of [].concat(z.senales || [])) p.push(senalEn(id, W * (z.xsenal ?? 72) / 100 + 34 * i++, Math.min(H - 16, y0 + alto + 18), sen));
  if (z.semaforo) p.push(semaforo(z.semaforo, W * (z.xsenal ?? 72) / 100 + 34 * i, Math.min(H - 17, y0 + alto + 18)));
  // Se recorta el terreno que sobra por arriba y por abajo
  const abajo = [].concat(z.senales || []).length || z.semaforo ? 38 : ace ? 34 : 22, v0 = Math.max(0, y0 - 24), v1 = Math.min(H, y0 + alto + abajo);
  if (z.nota) p.push(etiqueta(z.nota, W - 8 - (7 + z.nota.length * 6.1) / 2, v0 + 11, false));
  return { cuerpo: p.join('') + enc.join('') + et.join(''), y: v0, alto: v1 - v0 };
}

const TIPOS = { cruce, glorieta, recta };
export function dibujar(z, sen) {
  if (!z || !TIPOS[z.via]) return '';
  const d = TIPOS[z.via](z, sen), o = typeof d === 'string' ? { cuerpo: d, y: 0, alto: H } : d;
  return `<svg viewBox="0 ${o.y} ${W} ${o.alto}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(z.alt || 'Dibujo de la situación')}">${DEFS}${o.cuerpo}</svg>`;
}
