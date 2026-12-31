// Dibuja data/laminas.json: señales que no están en el catálogo vertical (agentes, balizas, semáforos,
// marcas viales y señales V de los vehículos), a partir de las figuras del RGC, anexo I, y del RGV, anexo XI.
import fs from 'node:fs';
const SEN = new Map(JSON.parse(fs.readFileSync('data/senales.json', 'utf8')).senales.map((s) => [s.id, s.svg]));
const n = (v) => +(+v).toFixed(1);
const R = (x, y, w, h, f, e = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${f}" ${e}/>`;
const C = (x, y, r, f, e = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${f}" ${e}/>`;
const P = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const L = (d, c = '#fff', w = 2, e = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${e}/>`;
const D = (d, c, w, dash) => L(d, c, w, `stroke-dasharray="${dash}"`);
const T = (t, x, y, s, f = '#111', e = '') => `<text x="${x}" y="${y}" font-size="${s}" font-family="Arial, Helvetica, sans-serif" font-weight="700" text-anchor="middle" fill="${f}" ${e}>${t}</text>`;
const G = (t, x) => `<g transform="${t}">${x}</g>`;
const rep = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join('');
const luz = '#eaeef4', asf = '#59616b', noche = '#1a2230', cielo = '#dcebf7', hier = '#93b67e', azul = '#1559b0', rojo = '#d3202a', verde = '#12884a', ama = '#f6c21c', amb = '#ffab1a', piel = '#e9ba94';
const redon = 'stroke-linecap="round" stroke-linejoin="round"';
const claro = (x) => R(0, 0, 120, 90, luz) + x, calle = (x) => R(0, 0, 120, 90, asf) + x, campo = (x) => R(0, 0, 120, 90, cielo) + R(0, 62, 120, 28, hier) + x, oscuro = (x) => R(0, 0, 120, 90, noche) + x;

// Vehículos
const coche = (x, y, c = '#2f7fd1', giro = 0) => G(`translate(${x} ${y}) rotate(${giro})`, R(-7, -12.5, 14, 25, c, 'rx="4"') + R(-5, -6.5, 10, 5, '#cfe3f5', 'rx="1.5"') + R(-5, 6, 10, 3, '#cfe3f5', 'rx="1"'));
const frente = (c, extra = '') => P('M36 44L44 24Q45 21 49 21H71Q75 21 76 24L84 44Z', c) + P('M42 42L48 27H72L78 42Z', '#cfe3f5') + R(28, 42, 64, 26, c, 'rx="7"') + R(33, 66, 11, 10, '#15181d', 'rx="2"') + R(76, 66, 11, 10, '#15181d', 'rx="2"') + C(38, 52, 5, '#fff6cf', 'stroke="#8d96a3"') + C(82, 52, 5, '#fff6cf', 'stroke="#8d96a3"') + R(50, 58, 20, 6, '#fff', 'stroke="#333" stroke-width=".8"') + extra;
const rueda = (x, y = 72) => C(x, y, 7, '#15181d') + C(x, y, 3, '#c9d0d9');
const furgon = (c, extra = '') => P('M14 70V28Q14 24 18 24H76Q80 24 83 27L98 44Q106 46 106 52V70Z', c, 'stroke="#8d96a3" stroke-width="1.2"') + P('M80 29L93 44H76V29Z', '#cfe3f5') + rueda(32) + rueda(88) + extra;
const camion = (caja, extra = '') => R(10, 24, 66, 42, caja, 'stroke="#8d96a3" stroke-width="1.2"') + P('M79 66V34H94Q98 34 100 38L106 50V66Z', '#4c78ad') + P('M85 38H94L100 50H85Z', '#cfe3f5') + rueda(26) + rueda(42) + rueda(92) + extra;
const rayos = (x, y, r, c) => L(`M${x - r} ${y - r * 0.7}Q${x - r - 4} ${y} ${x - r} ${y + r * 0.7}M${x - r - 5} ${y - r}Q${x - r - 10} ${y} ${x - r - 5} ${y + r}M${x + r} ${y - r * 0.7}Q${x + r + 4} ${y} ${x + r} ${y + r * 0.7}M${x + r + 5} ${y - r}Q${x + r + 10} ${y} ${x + r + 5} ${y + r}`, c, 2.2, redon);

// Agente de frente
const brazo = (d, mx, my, e = '') => `<g ${e}>${L(d, '#1f3a68', 7.5, redon)}${C(mx, my, 4, piel)}</g>`;
const agente = (brazos) => R(50, 56, 8.5, 28, '#16294a') + R(61.500, 56, 8.5, 28, '#16294a') + R(49, 29, 22, 30, '#1f3a68', 'rx="6"') + R(50, 33, 20, 20, '#d9e23a', 'rx="2"') + R(50, 42, 20, 4, '#e9edf2') + R(57, 24, 6, 7, piel) + C(60, 19, 7.5, piel) + P('M51 15.500H69L67.500 8Q60 4.500 52.500 8Z', '#16294a') + R(51, 13, 18, 3, '#fff') + brazos;
const caido = brazo('M51 34L45 55', 45, 58);
const silbo = (x) => claro(G('translate(16 8)', C(58, 27, 15, '#30353c') + R(20, 12, 34, 11, '#30353c', 'rx="2"') + C(58, 27, 5.500, luz) + R(38, 12, 5, 6, luz)) + x);
// Motorista de policía por detrás
const moto = (x) => claro(R(55, 60, 10, 25, '#15181d', 'rx="4"') + R(36, 48, 13, 18, '#f7f9fb', 'rx="3" stroke="#8d96a3"') + R(71, 48, 13, 18, '#f7f9fb', 'rx="3" stroke="#8d96a3"') + R(50, 50, 20, 14, '#2b3340', 'rx="3"') + R(54, 53, 12, 5, rojo) + P('M46 52L48 32Q60 24 72 32L74 52Z', '#1f3a68') + R(48, 38, 24, 5, '#d9e23a') + C(60, 19, 9, '#fff', 'stroke="#8d96a3"') + R(51.500, 17, 17, 4, azul) + L('M38 48V32', '#555', 2) + R(35, 24, 6, 9, '#2f6fdb', 'rx="2"') + x);
const bandera = (c) => moto(L('M71 36L80 46L98 30', '#1f3a68', 6, redon) + L('M78 50L104 24', '#555', 2) + P('M86 20Q95 26 103 20L114 32Q104 38 96 32Z', c, 'stroke="#555" stroke-width=".6"'));

// Semáforos
const caja = (x) => R(42, 4, 36, 82, '#20262e', 'rx="9"') + x;
const foco = (y, c, x = '') => C(60, y, 11, c || '#3b434d') + x;
const semaforo = (cual, extra = '', d = '') => claro(caja(foco(18, cual === 'r' ? '#ff3b36' : '', cual === 'r' ? d : '') + foco(45, cual === 'a' ? amb : '', cual === 'a' ? d : '') + foco(72, cual === 'v' ? '#2fd06f' : '', cual === 'v' ? d : '')) + extra);
const flecha = (x, y, c, giro = 0, k = 1) => G(`translate(${x} ${y}) rotate(${giro}) scale(${k})`, P('M-8 -2.500H1V-7L9 0L1 7V2.500H-8Z', c));
const quieto = (c) => C(0, -11, 3.300, c) + R(-4, -7, 8, 11, c, 'rx="2"') + R(-3.600, 3, 3, 10, c) + R(0.600, 3, 3, 10, c);
const anda = (c) => C(1, -11, 3.300, c) + L('M0 -6L-1 3M0 -5L6 0M0 -5L-6 -1M-1 3L5 12M-1 3L-6 12', c, 3.400, redon);
const bici = (c, w = 2) => L('M-9 5L-4 -4H5L-1 5H-9M5 -4L10 5M5 -4L3 -8H7M-4 -4L-1 5M-6.500 -5.500H-2', c, w, redon) + C(-9, 5, 5, 'none', `stroke="${c}" stroke-width="${w}"`) + C(10, 5, 5, 'none', `stroke="${c}" stroke-width="${w}"`);
const doble = (arriba, abajo) => claro(R(40, 6, 40, 78, '#20262e', 'rx="9"') + C(60, 26, 16, '#0f141a') + C(60, 64, 16, '#0f141a') + (arriba ? G('translate(60 26)', arriba) : '') + (abajo ? G('translate(60 64)', abajo) : ''));
const cuadro = (x) => claro(R(28, 13, 64, 64, '#12161c', 'rx="4" stroke="#59616b" stroke-width="3"') + x);
const franja = (giro, extra = '') => claro(C(60, 45, 34, '#12161c', 'stroke="#59616b" stroke-width="3"') + G(`rotate(${giro} 60 45)`, R(37, 40, 46, 10, '#fff', 'rx="2"')) + extra);

// Calzada vista desde arriba: tu coche es el azul y sube
const bordes = L('M20 0V90M100 0V90', '#fff', 1.500);
const sentidos = (eje, x = '') => calle(bordes + eje + x);
const eje = (dash, w = 2) => D('M60 90V0', '#fff', w, dash);
const cabeza = (x, y, giro = 0, c = '#fff') => G(`translate(${x} ${y}) rotate(${giro})`, P('M0 -10L7 5H-7Z', c));
const punta = (x, y, giro = 0, k = 0.6, c = '#7fe0a0') => G(`translate(${x} ${y}) rotate(${giro}) scale(${k})`, P('M0 -8L7 5H-7Z', c));
const ruta = (d, c = '#7fe0a0') => D(d, c, 2.400, '5 3');
const alto = (t, x, y, k = 2, s = 15) => G(`translate(${x} ${y}) scale(1 ${k})`, T(t, 0, 0, s, '#fff'));
const acera = R(0, 0, 120, 26, '#c9c3b8') + D('M0 13H120', '#b3ac9f', 1, '1 9') + R(0, 26, 120, 4, '#9a948a');
const junto = (x) => calle(acera + x);
const cebra = (y, h) => rep(7, (i) => R(23.500 + i * 11, y, 6, h, '#fff'));

// Señales del catálogo recoloreadas y placas de vehículo
const senal = (id, x, y, t, fondo) => { const s = SEN.get(id); return s.replace('<svg ', `<svg x="${x}" y="${y}" width="${t}" height="${t}" `).replace(/#FFFFFF/i, fondo || '#FFFFFF'); };
const placa = (fondo, tinta, t, banda = true) => claro(R(6, 30, 108, 30, fondo, 'rx="4" stroke="#222" stroke-width="2"') + (banda ? R(7, 31, 11, 28, '#1c449b') + T('E', 12.500, 55, 9, '#fff') + D('M12.500 36V44', '#ffd617', 5, '1.500 1.500') : '') + `<text x="${banda ? 65 : 60}" y="52" font-size="19" font-family="Arial, Helvetica, sans-serif" font-weight="700" text-anchor="middle" fill="${tinta}" textLength="${banda ? 86 : 98}" lengthAdjust="spacingAndGlyphs">${t}</text>`);
const panelL = (c, x = 0, ancho = 44) => G(`translate(${x} 0)`, R(0, 10, ancho, 70, c, 'rx="4" stroke="#fff" stroke-width="2"') + P('M11 16H19V46H34V54H11Z', '#fff') + `<text x="22" y="72" font-size="9" font-family="Arial, Helvetica, sans-serif" font-weight="700" text-anchor="middle" fill="#fff" textLength="39" lengthAdjust="spacingAndGlyphs">PRÁCTICAS</text>`);
const silla = (c) => C(0, -15, 3.800, c) + L('M0 -10V3H10L15 14H20M0 -4H9', c, 3.600, redon) + L('M-3.500 -3A11 11 0 1 0 11 10', c, 3, redon);
const galones = (x, y, w, h, c, k) => R(x, y, w, h, '#fff', `stroke="#59616b" stroke-width="1"`) + rep(k, (i) => { const p = w / k, a = x + i * p; return P(`M${n(a + p * 0.5)} ${y + 1.500}H${n(a + p * 0.97)}L${n(a + p * 0.52)} ${y + h / 2}L${n(a + p * 0.97)} ${y + h - 1.500}H${n(a + p * 0.5)}L${n(a + p * 0.05)} ${y + h / 2}Z`, c); });
const listas = (x, y, w, h, c, paso = 12, id = '') => `<clipPath id="k${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>` + R(x, y, w, h, '#fff', 'stroke="#59616b" stroke-width="1"') + `<g clip-path="url(#k${id})">${rep(Math.ceil((w + h) / paso) + 1, (i) => P(`M${x + i * paso - h} ${y + h}L${x + i * paso} ${y}H${x + i * paso + paso / 2}L${x + i * paso - h + paso / 2} ${y + h}Z`, c))}</g>`;
const cono = (x, y, k = 1) => G(`translate(${x} ${y}) scale(${k})`, P('M-2.500 -22H2.500L8 0H-8Z', '#e8452c') + P('M-4.500 -14H4.500L6 -8H-6Z', '#fff') + R(-11, 0, 22, 3.500, '#e8452c'));
const eti = (c1, c2, t, s, extra = '') => claro(C(60, 45, 39, c1) + (c2 ? P('M60 6A39 39 0 0 1 60 84Z', c2) : '') + (Array.isArray(t) ? t.map((l, i) => T(l, 47, 34 + i * 19, 19)).join('') : T(t, 47, s === 46 ? 61 : 60, s)) + R(66, 24, 22, 19, '#fff') + R(66, 46, 22, 15, '#f3e9c9') + extra);

const O = {
  // Agentes
  'ag-alto': claro(agente(caido + brazo('M69 34L72 8', 72, 6))),
  'ag-brazos': claro(agente(brazo('M51 34H20', 17, 34) + brazo('M69 34H100', 103, 34))),
  'ag-luz': claro(agente(caido + brazo('M69 34L84 26', 87, 24) + L('M88 22L80 5', '#ff9d98', 5, redon) + L('M88 22L106 9', '#ff9d98', 5, redon) + L('M88 22L93 3', rojo, 6, redon) + L('M76 9Q92 -5 110 14', '#8d96a3', 1.500, 'stroke-dasharray="3 3"'))),
  'ag-despacio': claro(agente(caido + brazo('M69 34L96 58', 98, 60, 'opacity=".35"') + brazo('M69 34L100 47', 103, 48, 'opacity=".6"') + brazo('M69 34H101', 104, 34) + L('M113 30Q120 46 109 62M113 30L108.500 33M113 30L117 34M109 62L109 56M109 62L114.500 60', '#4b5563', 2, redon))),
  'ag-cortos': silbo(rep(6, (i) => R(16 + i * 15, 64, 8, 9, rojo, 'rx="2"'))),
  'ag-largo': silbo(R(16, 64, 83, 9, verde, 'rx="2"')),
  'ag-roja': bandera(rojo), 'ag-verde': bandera('#2aa455'), 'ag-amarilla': bandera('#ffd617'),
  'ag-derecha': moto(L('M71 36L98 58', '#1f3a68', 7, redon) + C(101, 60, 4, piel)),
  'ag-coche': claro(frente('#f7f9fb', P('M34 46H86L80 60H40Z', azul) + T('POLICÍA', 60, 55.500, 8, '#fff') + R(44, 15, 32, 6, '#2f6fdb', 'rx="2"') + R(46, 14, 8, 7, '#ff3b36', 'rx="2"') + R(66, 14, 8, 7, '#ff3b36', 'rx="2"') + L('M42 12L36 7M50 10V4M70 10V4M78 12L84 7', '#ff3b36', 2.400, redon))),
  'ag-paletas': claro(R(31, 50, 8, 34, '#fff', 'stroke="#333"') + R(81, 50, 8, 34, '#fff', 'stroke="#333"') + P('M24 8H46L60 22V40L46 54H24L10 40V22Z', rojo, 'stroke="#fff" stroke-width="2"') + R(18, 26, 34, 10, '#fff', 'rx="2"') + C(85, 31, 24, azul, 'stroke="#fff" stroke-width="2"') + P('M85 12L96 27H89V49H81V27H74Z', '#fff')),
  // Paneles y colores
  'panel-variable': campo(R(18, 40, 5, 50, '#59616b') + R(97, 40, 5, 50, '#59616b') + R(8, 10, 104, 40, '#12161c', 'rx="3"') + C(29, 30, 14, '#12161c', `stroke="#ff3b36" stroke-width="4"`) + T('80', 29, 35.500, 15, '#fff') + T('NIEBLA', 78, 27, 14, amb) + T('MODERE', 78, 42, 13, amb)),
  'fondo-obras': claro(senal('P-1', 4, 17, 56, '#ffcf1f') + senal('R-301', 62, 19, 52, '#ffcf1f')),
  'fondo-naranja': claro(senal('P-1', 4, 17, 56, '#ff8a1f') + senal('R-301', 62, 19, 52, '#ff8a1f')),
  'obras-carriles': claro(R(16, 8, 88, 74, '#ffcf1f', 'rx="5" stroke="#111" stroke-width="2.500"') + R(34, 24, 7, 50, '#111') + P('M37.500 12L47 27H28Z', '#111') + L('M82 74V58L62 42V24', '#111', 7) + P('M62 12L71.500 27H52.500Z', '#111')),
  'obras-cartel': claro(R(8, 20, 104, 38, '#ffcf1f', 'rx="4" stroke="#111" stroke-width="2.500"') + `<text x="15" y="45" font-size="17" font-family="Arial, Helvetica, sans-serif" font-weight="700" fill="#111">Toledo</text>` + G('translate(94 39) scale(1.300)', P('M-8 -2.500H1V-7L9 0L1 7V2.500H-8Z', '#111')) + R(24, 58, 5, 28, '#8d96a3') + R(91, 58, 5, 28, '#8d96a3')),
  'obras-marcas': calle(L('M22 0V90M98 0V90', '#fff', 2) + D('M60 90V0', '#fff', 2, '12 10') + L('M30 90V62Q30 40 12 24V0', ama, 4) + D('M68 90V60Q68 38 48 22V0', ama, 4, '12 8') + coche(49, 70)),
  // Balizas que cierran el paso
  'bal-movil': campo(P('M20 90L46 62H74L100 90Z', asf) + R(18, 34, 6, 40, '#8d96a3') + R(96, 34, 6, 40, '#8d96a3') + rep(6, (i) => R(18 + i * 14, 40, 14, 9, i % 2 ? '#fff' : rojo)) + C(21, 27, 6, '#12161c') + C(21, 27, 3.500, '#ff3b36') + C(99, 27, 6, '#12161c') + C(99, 27, 3.500, '#ff3b36')),
  'bal-prov': campo(P('M0 90L40 62H80L120 90Z', asf) + R(24, 50, 5, 32, '#8d96a3') + R(91, 50, 5, 32, '#8d96a3') + galones(10, 22, 100, 30, rojo, 4)),
  'bal-perm': campo(P('M0 90Q60 74 60 62H80Q86 78 60 90Z', asf) + R(24, 50, 5, 32, '#8d96a3') + R(91, 50, 5, 32, '#8d96a3') + galones(10, 22, 100, 30, azul, 4)),
  'bal-conos': calle(L('M20 0V90', '#fff', 1.500) + D('M28 84L96 12', '#ffd617', 2, '4 4') + cono(30, 84, 1.100) + cono(53, 60, 1) + cono(74, 38, 0.85) + cono(93, 18, 0.7)),
  'bal-roja': oscuro(P('M10 90L40 52H80L110 90Z', '#343d4a') + R(26, 48, 5, 30, '#8d96a3') + R(89, 48, 5, 30, '#8d96a3') + galones(14, 22, 92, 24, rojo, 4) + rep(3, (i) => C(22 + i * 38, 53, 10, '#ff3b36', 'opacity=".35"') + C(22 + i * 38, 53, 5.500, '#ff5b52'))),
  'bal-amarillas': calle(L('M14 0V90', '#fff', 1.500) + D('M30 78L98 40', '#ffd617', 2, '4 4') + [[30, 84, 1], [64, 64, 0.85], [95, 45, 0.7]].map(([x, y, k], i) => G(`translate(${x} ${y}) scale(${k})`, listas(-7, -44, 14, 42, rojo, 16, 'am' + i) + R(-10, -2, 20, 4, '#30353c') + C(0, -52, 11, amb, 'opacity=".35"') + C(0, -52, 6, amb))).join('')),
  // Balizas de guía
  'hito-arista': campo(P('M0 90L52 62H64L40 90Z', asf) + P('M66 82V12L86 8V82Z', '#fff', 'stroke="#8d96a3"') + P('M66 32L86 20V46L66 54Z', '#15181d') + R(72.500, 29, 7, 16, amb, 'rx="1"')),
  'hito-vertice': campo(P('M22 78V40Q26 18 60 8Q94 18 98 40V78Q60 90 22 78Z', '#0f8a5a') + P('M52 24V78L30 51Z', '#fff') + P('M68 24V78L90 51Z', '#fff')),
  captafaros: oscuro(P('M8 90L52 28H68L112 90Z', '#343d4a') + D('M60 90V30', '#aeb7c4', 1.500, '8 7') + [[18, 82, 3.200], [28, 66, 2.600], [37, 53, 2.100], [44, 43, 1.700], [49, 35, 1.300]].map(([x, y, r]) => C(x, y, r * 1.900, '#fff', 'opacity=".3"') + C(x, y, r, '#fff') + C(120 - x, y, r * 1.900, amb, 'opacity=".3"') + C(120 - x, y, r, amb)).join('')),
  'panel-vertical': campo(P('M0 90L40 62H54L34 90Z', asf) + R(74, 66, 6, 22, '#8d96a3') + listas(64, 10, 26, 58, azul, 22, 'pv')),
  'baliza-cilindrica': calle(L('M26 0L14 90M40 0L118 90', '#fff', 2) + [[84, 84, 0.95], [57, 60, 0.7], [41, 37, 0.5]].map(([x, y, k]) => G(`translate(${x} ${y}) scale(${k})`, R(-9, -44, 18, 46, '#12a06a', 'rx="4"') + R(-9, -36, 18, 8, '#fff') + R(-9, -21, 18, 8, '#fff'))).join('')),
  // Niebla, nieve y viento
  'niebla-ambar': R(0, 0, 120, 90, '#b9c1ca') + P('M0 90L48 34H72L120 90Z', '#7d8791') + [[12, 70, 1], [30, 50, 0.7], [41, 38, 0.5], [108, 70, 1], [90, 50, 0.7], [79, 38, 0.5]].map(([x, y, k]) => G(`translate(${x} ${y}) scale(${k})`, R(-2, 0, 4, 20, '#4b5563') + R(-7, -14, 14, 16, '#20262e', 'rx="2"') + C(0, -6, 10, amb, 'opacity=".4"') + C(0, -6, 5, amb))).join(''),
  'niebla-roja': R(0, 0, 120, 90, '#b9c1ca') + P('M0 90L48 34H72L120 90Z', '#7d8791') + G('translate(70 44) scale(.42)', `<g opacity=".55">${R(-18, -14, 36, 22, '#4c78ad', 'rx="5"')}${R(-13, -25, 26, 13, '#4c78ad', 'rx="4"')}</g>` + R(-17, -8, 8, 6, '#ff3b36') + R(9, -8, 8, 6, '#ff3b36')) + [[12, 70, 1], [30, 50, 0.7], [108, 70, 1], [90, 50, 0.7]].map(([x, y, k]) => G(`translate(${x} ${y}) scale(${k})`, R(-2, 0, 4, 20, '#4b5563') + R(-7, -14, 14, 16, '#20262e', 'rx="2"') + C(0, -6, 10, '#ff3b36', 'opacity=".4"') + C(0, -6, 5, '#ff3b36'))).join(''),
  'luces-suelo': oscuro(R(6, 0, 108, 90, '#343d4a') + [[33, '#2fd06f'], [60, '#ff8a1f'], [87, '#ff3b36']].map(([x, c]) => rep(6, (i) => C(x, 9 + i * 14.500, 4.500, c, 'opacity=".35"') + C(x, 9 + i * 14.500, 2.600, c))).join('') + L('M16 58Q33 52 48 36', '#7fe0a0', 2.600, redon) + punta(50, 33, 45, 0.8)),
  'jalon-nieve': R(0, 0, 120, 90, '#d7e4ee') + P('M0 52Q30 44 60 52T120 50V90H0Z', '#fff') + P('M40 90L56 54H70L92 90Z', '#e6ebf0') + [[24, 80, 1], [44, 60, 0.6], [102, 80, 1], [80, 60, 0.6]].map(([x, y, k]) => G(`translate(${x} ${y}) scale(${k})`, rep(7, (i) => R(-3, -70 + i * 10, 6, 10, i % 2 ? '#fff' : rojo, 'stroke="#8d96a3" stroke-width=".5"')))).join(''),
  'guia-sonora': calle(L('M78 0V90', '#fff', 5) + rep(13, (i) => R(86, 3 + i * 6.800, 16, 3, '#2f353d')) + coche(70, 56, '#2f7fd1', 8) + L('M84 34Q88 30 92 34T100 34M84 26Q88 22 92 26T100 26', '#ffd617', 2.400, redon)),
  'manga-viento': campo(R(28, 12, 4, 74, '#8d96a3') + P('M32 14L58 18V38L32 42Z', rojo) + P('M58 18L74 21V36L58 38Z', '#fff') + P('M74 21L90 24V34L74 36Z', rojo) + P('M90 24L104 26.500V32.500L90 34Z', '#fff') + L('M8 54H22M4 62H18', '#6b7a8c', 2.400, redon)),
  'portico-galibo': campo(P('M20 90L46 62H74L100 90Z', asf) + rep(8, (i) => R(14, 14 + i * 9, 6, 9, i % 2 ? '#fff' : rojo) + R(100, 14 + i * 9, 6, 9, i % 2 ? '#fff' : rojo)) + rep(10, (i) => R(14 + i * 9.200, 10, 9.200, 6, i % 2 ? '#fff' : rojo)) + L('M34 16V28M86 16V28', '#555', 1.200) + rep(8, (i) => R(28 + i * 8, 28, 8, 5, i % 2 ? '#fff' : rojo)) + T('4 m', 60, 52, 13, '#111') + L('M42 36V56M42 36L39 40M42 36L45 40M42 56L39 52M42 56L45 52', '#111', 1.600, redon)),
  // Contención
  'cont-barrera': campo(R(0, 74, 120, 16, asf) + L('M0 78H120', '#fff', 1.500) + rep(4, (i) => R(14 + i * 29, 44, 5, 28, '#6b7a8c')) + R(0, 36, 120, 16, '#c3cbd5', 'stroke="#6b7a8c"') + L('M0 42H120M0 47H120', '#8d96a3', 1.500)),
  'cont-pretil': R(0, 0, 120, 90, cielo) + P('M0 90Q60 58 120 90Z', '#7fb2d6') + R(0, 58, 120, 18, asf) + R(0, 76, 120, 6, '#9a948a') + rep(6, (i) => R(8 + i * 20, 24, 5, 34, azul)) + R(0, 24, 120, 4, azul) + R(0, 36, 120, 4, azul) + R(0, 48, 120, 4, azul),
  'cont-motos': campo(R(0, 78, 120, 12, asf) + rep(4, (i) => R(14 + i * 29, 34, 5, 42, '#6b7a8c')) + R(0, 30, 120, 14, '#c3cbd5', 'stroke="#6b7a8c"') + L('M0 37H120', '#8d96a3', 1.500) + R(0, 54, 120, 20, '#e4e9ef', 'stroke="#6b7a8c"') + G('translate(60 64) scale(.7)', L('M-10 6L-4 -4H6L10 6M6 -4L4 -9H9', '#30353c', 3, redon) + C(-10, 6, 5, 'none', 'stroke="#30353c" stroke-width="2.500"') + C(11, 6, 5, 'none', 'stroke="#30353c" stroke-width="2.500"'))),
  'cont-atenuador': campo(P('M0 90L46 62H74L120 90Z', asf) + P('M52 62L40 90H80L68 62Z', hier) + P('M48 52H72L80 34H40Z', '#aab4c0') + R(38, 34, 44, 44, ama, 'rx="5"') + P('M38 58L60 40L82 58V70L60 52L38 70Z', '#15181d')),
  // Semáforos
  'sem-peaton': doble(G('scale(.95)', quieto('#ff3b36'))), 'sem-peaton-v': doble('', G('scale(.95)', anda('#2fd06f'))),
  'sem-peaton-i': doble('', G('scale(.95)', anda('#2fd06f'))).concat(rayos(60, 64, 22, verde)),
  'sem-circular': claro(caja(foco(18, '#ff3b36') + foco(45, amb) + foco(72, '#2fd06f'))),
  'sem-rojo': semaforo('r'), 'sem-rojo-i': semaforo('r', rayos(60, 18, 20, rojo)), 'sem-ambar': semaforo('a'), 'sem-ambar-i': semaforo('a', rayos(60, 45, 20, '#d98600')), 'sem-verde': semaforo('v'),
  'sem-flecha-negra': semaforo('r', '', flecha(60, 18, '#111', 180)),
  'sem-flecha-verde': claro(R(30, 4, 34, 82, '#20262e', 'rx="9"') + R(66, 56, 32, 30, '#20262e', 'rx="7"') + C(47, 18, 11, '#ff3b36') + C(47, 45, 11, '#3b434d') + C(47, 72, 11, '#3b434d') + C(82, 71, 12, '#0f141a') + flecha(82, 71, '#2fd06f', 0, 1.050)),
  'sem-aspa': cuadro(L('M42 27L78 63M78 27L42 63', '#ff3b36', 9, 'stroke-linecap="round"')),
  'sem-abajo': cuadro(L('M60 24V58', '#2fd06f', 8, 'stroke-linecap="round"') + L('M44 48L60 64L76 48', '#2fd06f', 8, redon)),
  'sem-oblicua': cuadro(L('M43 28L74 59', '#fff', 8, 'stroke-linecap="round"') + L('M51 62H77V36', '#fff', 8, redon)),
  'sem-ciclo': doble(G('scale(.75)', bici('#ff3b36', 3)), G('scale(.75)', bici('#2fd06f', 3))),
  'sem-f-h': franja(0), 'sem-f-v': franja(90), 'sem-f-o': franja(-45), 'sem-f-i': franja(90, rayos(60, 45, 38, '#6b7a8c')),
  // Líneas longitudinales
  'm-discontinua': sentidos(eje('12 14'), coche(80, 66) + coche(40, 22, '#e9b83a', 180)),
  'm-especial': calle(L('M12 0V90M112 0V90', '#fff', 1.500) + D('M42 90V0', '#fff', 1.800, '12 14') + D('M76 90V0', '#fff', 5.500, '7 7') + coche(94, 64) + coche(59, 30, '#eee')),
  'm-bus': calle(L('M12 0V90M112 0V90', '#fff', 1.500) + D('M42 90V0', '#fff', 1.800, '12 14') + D('M76 90V0', '#fff', 5, '7 7') + alto('BUS', 95, 40, 1.900, 12) + coche(59, 62)),
  'm-bifurca': calle(D('M60 90V40', '#fff', 7, '8 7') + P('M60 38L38 0H82Z', '#fff') + P('M60 30L45 3H75Z', asf) + L('M50 6L56 16M60 4V20M70 6L64 16', '#fff', 3) + L('M16 90V40L2 0M104 90V40L118 0', '#fff', 1.500) + coche(82, 70)),
  'm-preaviso': sentidos(D('M60 90V38', '#fff', 2.500, '12 5') + L('M60 36V0', '#fff', 2.500), coche(80, 70)),
  'm-reversible': calle(L('M8 0V90M112 0V90', '#fff', 1.500) + D('M40 90V0M44 90V0M76 90V0M80 90V0', '#fff', 1.800, '9 4') + L('M60 28V62', '#fff', 4) + cabeza(60, 26) + cabeza(60, 64, 180) + coche(96, 62) + coche(24, 28, '#e9b83a', 180)),
  'm-interrumpe': calle(R(0, 30, 24, 30, '#6d7680') + L('M20 0V28M20 62V90M100 0V90', '#fff', 1.500) + L('M60 0V28M60 62V90', '#fff', 2.500) + D('M60 62V28', '#fff', 2.500, '2.500 2.500') + ruta('M80 58Q80 45 62 45H34') + punta(30, 45, -90) + coche(80, 74)),
  'm-guia': calle(P('M0 0H18V22H0ZM102 0H120V22H102ZM0 68H18V90H0ZM102 68H120V90H102Z', hier) + D('M60 90V68', '#fff', 2, '8 6') + D('M78 68Q78 44 120 40', '#fff', 2, '2.500 2.500') + D('M60 68Q60 26 120 22', '#fff', 2, '2.500 2.500') + ruta('M70 62Q70 38 104 31') + punta(108, 30, 80) + coche(70, 77)),
  'm-eje': sentidos(D('M60 90V0', '#fff', 2.400, '2.400 9'), coche(80, 66) + coche(40, 22, '#e9b83a', 180)),
  'm-continua': sentidos(L('M60 0V90', '#fff', 2.500), coche(80, 66) + coche(40, 22, '#e9b83a', 180)),
  'm-doble': sentidos(L('M57.500 0V90M62.500 0V90', '#fff', 2.200), coche(80, 66) + coche(40, 22, '#e9b83a', 180)),
  'm-borde': calle(D('M26 90V0', '#fff', 1.800, '12 14') + L('M82 0V90', '#fff', 3) + R(83.500, 0, 22, 90, '#6d7680') + R(105, 0, 15, 90, hier) + coche(54, 58) + T('arcén', 94, 48, 9, '#fff', 'transform="rotate(-90 94 45)"')),
  // Transversales y pasos
  'm-detencion': sentidos(L('M60 26V90', '#fff', 2) + R(62, 26, 37, 7, '#fff'), coche(80, 58)),
  'm-ceda-linea': sentidos(L('M60 26V90', '#fff', 2) + D('M63 29.500H99', '#fff', 7, '6.500 3.600'), coche(80, 58)),
  'm-cebra': sentidos(L('M60 0V16M60 60V90', '#fff', 2) + cebra(18, 28) + R(62, 56, 37, 5, '#fff'), coche(80, 76)),
  'm-paso-bici': calle(R(0, 26, 120, 24, '#a8483f') + D('M0 26H120M0 50H120', '#fff', 6, '6 6') + L('M20 0V20M20 56V90M100 0V20M100 56V90', '#fff', 1.500) + G('translate(40 37)', bici('#fff', 2)) + coche(80, 74)),
  'm-lomo': sentidos(R(20, 20, 80, 12, '#7b838d') + R(20, 32, 80, 14, '#6b737d') + R(20, 6, 80, 14, '#6b737d') + rep(3, (i) => P(`M${64 + i * 12} 32H${74 + i * 12}L${69 + i * 12} 46Z`, '#fff') + P(`M${23 + i * 12} 20H${33 + i * 12}L${28 + i * 12} 6Z`, '#fff')), coche(80, 68)),
  'm-elevado': sentidos(R(20, 14, 80, 40, '#6b737d') + rep(7, (i) => { const x = 23.500 + i * 11; return R(x, 22, 6, 24, '#fff') + (i > 3 ? P(`M${x} 46H${x + 6}L${x + 3} 55Z`, '#fff') : i < 3 ? P(`M${x} 22H${x + 6}L${x + 3} 13Z`, '#fff') : ''); }), coche(80, 74)),
  // Flechas
  'f-doble': calle(L('M34 0V90M86 0V90', '#fff', 1.800, 'stroke-dasharray="9 5"') + L('M60 28V62', '#fff', 5) + G('translate(60 24) scale(1.300)', cabeza(0, 0)) + G('translate(60 66) scale(1.300)', cabeza(0, 0, 180))),
  'f-fin': calle(L('M22 90V52L58 8V0', '#fff', 2) + L('M100 0V90', '#fff', 1.500) + D('M62 90V40', '#fff', 1.800, '8 8') + G('translate(28 34) scale(.44)', P('M0 106V69L28 36V14L61 0L28 89V60Z', '#fff')) + ruta('M45 78Q70 60 80 30') + punta(81, 26, 14)),
  'f-retorno': sentidos(D('M60 90V78M60 46V40', '#fff', 2.500, '12 2') + L('M60 12V0', '#fff', 2.500) + [62, 28].map((y) => L(`M56 ${y + 14}Q56 ${y} 61 ${y - 6}`, '#fff', 4) + G(`translate(63 ${y - 9}) rotate(24) scale(.85)`, cabeza(0, 0))).join(''), coche(80, 70) + coche(80, 32, '#8d96a3')),
  'f-glorieta': calle(L('M34 0V90M86 0V90', '#fff', 1.800, 'stroke-dasharray="12 8"') + L('M60 86V66A12 12 0 0 0 60 42V28', '#fff', 5) + G('translate(60 20) scale(1.250)', cabeza(0, 0)) + L('M61 42Q50 42 50 53', '#fff', 4.500) + G('translate(45 55) rotate(-100) scale(.95)', cabeza(0, 0))),
  'f-mini': calle(P('M0 0H30Q26 26 0 30ZM120 0H90Q94 26 120 30ZM0 90H30Q26 64 0 60ZM120 90H90Q94 64 120 60Z', hier) + C(60, 45, 9, '#fff') + rep(3, (i) => G(`rotate(${-120 * i} 60 45)`, L('M85 52A26 26 0 0 0 79 27', '#fff', 5) + G('translate(75 23) rotate(-48) scale(.85)', cabeza(0, 0))))),
  // Señales pintadas
  's-stop': sentidos(L('M60 12V90', '#fff', 2) + R(62, 12, 37, 6, '#fff') + alto('STOP', 80.500, 58, 2.300, 12.500)),
  's-ceda': sentidos(L('M60 12V90', '#fff', 2) + D('M63 15H99', '#fff', 6, '6.500 3.600') + P('M69 28H92L80.500 74ZM74 32L80.500 58L87 32Z', '#fff', 'fill-rule="evenodd"')),
  's-numero': sentidos(eje('12 14'), `<ellipse cx="80" cy="45" rx="14.500" ry="33" fill="none" stroke="#fff" stroke-width="4"/>` + alto('40', 80, 57, 2.300, 15)),
  's-bus': sentidos(eje('12 14'), alto('BUS', 80.500, 40, 1.900, 15) + alto('TAXI', 80.500, 78, 1.900, 14)),
  's-rombo': sentidos(eje('12 14'), P('M80 8L93 45L80 82L67 45Z', 'none', 'stroke="#fff" stroke-width="4"')),
  's-pmr': junto(R(28, 34, 64, 52, azul) + L('M28 30V88M92 30V88M22 88H98', '#fff', 2.500) + G('translate(56 62) scale(1.050)', silla('#fff'))),
  's-farmacia': junto(L('M28 30V88M92 30V88M22 88H98', '#fff', 2.500) + P('M52 40H68V52H80V68H68V80H52V68H40V52H52Z', '#fff')),
  's-bici': sentidos(eje('12 14'), G('translate(79.500 45) scale(1.100)', bici('#fff', 2.200))),
  's-nombre': sentidos(eje('12 14'), alto('A-1', 80.500, 62, 2.300, 17)),
  's-pk': calle(L('M0 14H120M0 76H120', '#fff', 1.500) + T('250', 60, 57, 34, '#fff') + P('M8 34L24 45L8 56ZM96 34L112 45L96 56Z', '#fff')),
  // Zonas y marcas amarillas
  'm-cebreado': calle(L('M12 90V0M108 90V60L120 30', '#fff', 1.500) + `<clipPath id="kceb"><path d="M66 88L46 0H96Z"/></clipPath><g clip-path="url(#kceb)">${rep(9, (i) => L(`M30 ${i * 14 + 4}L70 ${i * 14 - 16}L110 ${i * 14 + 4}`, '#fff', 5))}</g>` + P('M66 88L46 0H96Z', 'none', 'stroke="#fff" stroke-width="2.500"') + coche(34, 64)),
  'm-plazas': junto(L('M14 30V72M37 30V72M60 30V72M83 30V72M106 30V72M9 72H19M32 72H42M55 72H65M78 72H88M101 72H111', '#fff', 2.200) + coche(48.500, 49) + coche(94.500, 49, '#e9b83a')),
  'a-discontinua': junto(D('M4 38H120', ama, 5.500, '18 16') + G('translate(60 62)', '')), 'a-continua': junto(L('M0 38H120', ama, 5.500)),
  'a-zigzag': junto(L('M8 36V64L25 38L42 64L59 38L76 64L93 38L112 64V36', ama, 4.500, 'stroke-linejoin="miter"')),
  'm-cuadricula': calle(P('M0 0H26V16H0ZM94 0H120V16H94ZM0 74H26V90H0ZM94 74H120V90H94Z', hier) + `<clipPath id="kcua"><rect x="26" y="16" width="68" height="58"/></clipPath><g clip-path="url(#kcua)">${rep(16, (i) => L(`M${i * 11 - 40} 16L${i * 11 + 18} 74M${i * 11 - 40} 74L${i * 11 + 18} 16`, ama, 1.800))}</g>` + R(26, 16, 68, 58, 'none', `stroke="${ama}" stroke-width="2.500"`)),
  'm-damero-rojo': calle(P('M72 0L120 0V90H84Z', '#cdb78b') + L('M12 0V90M66 0L78 90', '#fff', 1.500) + rep(20, (i) => R(80 + (i % 4) * 9, 38 + Math.floor(i / 4) * 9, 9, 9, (i + Math.floor(i / 4)) % 2 ? '#fff' : rojo)) + coche(44, 58, '#8d96a3')),
  'm-nivel': sentidos(L('M60 0V90', '#fff', 2) + L('M65 6L96 84M96 6L65 84', '#fff', 3) + alto('P', 69, 53, 1.700, 13) + alto('N', 92, 53, 1.700, 13)),
  'm-reservado': calle(L('M16 0V90', '#fff', 1.500) + L('M104 0V90', '#fff', 1.500) + L('M60 0V10', '#fff', 5) + `<clipPath id="kres"><path d="M58 10H103V84Z"/></clipPath><g clip-path="url(#kres)">${rep(11, (i) => L(`M50 ${i * 13 - 2}L110 ${i * 13 - 32}`, '#fff', 6))}</g>` + L('M59 10L102 82', '#fff', 4) + coche(38, 62)),
  'm-separacion': sentidos(eje('12 14'), [60, 26].map((y) => L(`M72 ${y + 14}L80 ${y - 6}L88 ${y + 14}`, '#fff', 4)).join('')),
  'm-avanza': sentidos(L('M60 8V90', '#fff', 2) + R(62, 8, 37, 5, '#fff') + R(62, 50, 37, 5, '#fff') + G('translate(80 31) scale(1.050)', bici('#fff', 2)), coche(80, 74)),
  // Marcas para reducir
  'r-dragon': sentidos(eje('12 14'), rep(5, (i) => P(`M100 ${8 + i * 18}V${20 + i * 18}L88 ${14 + i * 18}Z`, '#fff') + P(`M62 ${8 + i * 18}V${20 + i * 18}L74 ${14 + i * 18}Z`, '#fff'))),
  'r-quebradas': calle(cebra(6, 20) + L('M20 0V6M100 0V6M60 0V4', '#fff', 1.500) + L('M100 32L96 44L100 56L96 68L100 80L98 90M20 32L24 44L20 56L24 68L20 80L22 90M60 32L63 44L60 56L63 68L60 80L62 90', '#fff', 2.500) + coche(80, 66)),
  'r-damero': sentidos(eje('12 14'), [16, 54].map((y) => [[66, 0], [82, 0], [74, 8], [66, 16], [82, 16]].map(([x, d]) => R(x + 2, y + d, 8, 8, '#fff')).join('')).join('')),
  'r-motos': R(0, 0, 120, 90, hier) + L('M44 96Q44 20 126 20', asf, 62) + L('M12 96Q12 -11 126 -11M76 96Q76 51 126 51', '#fff', 1.800) + L('M44 96Q44 20 126 20', '#fff', 2.500) + [[46.500, 74, 8], [53, 52, 28], [67, 35, 48], [88, 25, 66]].map(([x, y, g]) => G(`translate(${x} ${y}) rotate(${g})`, R(3, -5, 9, 3, '#fff') + R(3, 2, 9, 3, '#fff'))).join(''),
  // Señales V
  'V-1': claro(frente('#f7f9fb', P('M34 46H86L80 60H40Z', azul) + R(44, 14, 32, 7, '#2f6fdb', 'rx="2"') + rayos(60, 14, 20, '#2f6fdb'))),
  'V-2': claro(camion('#f4a41f', R(34, 34, 20, 20, '#fff') + T('✕', 44, 50, 16, rojo) + R(84, 26, 10, 8, amb, 'rx="2"') + rayos(89, 25, 9, '#d98600'))),
  'V-3': claro(furgon('#f7f9fb', R(14, 46, 92, 10, azul) + T('POLICÍA', 46, 42, 13, azul))),
  'V-4': claro(C(60, 45, 36, '#fff', 'stroke="#111" stroke-width="3"') + T('50', 60, 60, 42)),
  'V-5': claro(P('M52 6H68L112 74L104 84H16L8 74Z', rojo) + P('M60 23L92 72H28Z', '#ff5a1f')),
  'V-6': claro(R(6, 32, 108, 26, rojo, 'rx="2"') + R(12, 38, 96, 14, '#ffd617')),
  'V-7': claro(`<ellipse cx="60" cy="45" rx="50" ry="33" fill="#fff" stroke="#111" stroke-width="2"/>` + T('E', 60, 61, 46)),
  'V-8': claro(`<ellipse cx="60" cy="45" rx="50" ry="33" fill="#fff" stroke="#111" stroke-width="2"/>` + T('GB', 60, 60, 42)),
  'V-9': claro(R(14, 18, 92, 54, '#fff', 'rx="6" stroke="#111" stroke-width="2.500"') + T('S.P.', 60, 59, 40)),
  'V-10': claro(R(30, 3, 60, 58, '#ffd617', 'stroke="#111" stroke-width="2.500"') + G('translate(50 40) scale(1.350)', C(0, -13, 3.600, '#111') + L('M0 -8V3M0 3L4 12M0 3L-4 12M0 -6L8 0', '#111', 4, redon)) + G('translate(71 45) scale(1)', C(0, -13, 3.800, '#111') + L('M0 -8V3M0 3L4 11M0 3L-4 11M0 -6L-8 -1', '#111', 4, redon)) + R(24, 61, 72, 26, '#fff', 'stroke="#111" stroke-width="2.500"') + T('TRANSPORTE', 60, 72, 9.500) + T('ESCOLAR', 60, 83, 9.500)),
  'V-11': claro(R(14, 10, 92, 70, '#ff8000', 'stroke="#111" stroke-width="4"') + L('M14 45H106', '#111', 4) + T('33', 60, 38, 30) + T('1088', 60, 74, 30)),
  'V-12': claro(R(14, 18, 92, 54, rojo, 'rx="6" stroke="#111" stroke-width="2.500"') + T('F.V.', 60, 59, 40, '#fff')),
  'V-13': claro(R(33, 5, 54, 80, '#0f9a4c', 'rx="6" stroke="#fff" stroke-width="3"') + P('M45 16H57V60H78V72H45Z', '#fff')),
  'V-14': claro(panelL(azul, 12) + panelL(rojo, 64)),
  'V-15': claro(R(22, 6, 76, 78, azul, 'rx="7" stroke="#fff" stroke-width="3"') + G('translate(55 44) scale(1.650)', silla('#fff'))),
  'V-16': claro(frente('#5d86b8', P('M53 21Q53 12 60 12Q67 12 67 21Z', amb) + rayos(60, 15, 11, '#d98600'))),
  'V-17': claro(frente('#f7f9fb', R(48, 13, 24, 8, '#30353c', 'rx="2"') + T('TAXI', 60, 19.500, 7, '#fff') + C(41, 17, 4.500, '#1fbf62') + L('M33 12L29 9M32 17H27M33 22L29 25', verde, 2, redon))),
  'V-19': claro(R(16, 8, 88, 74, '#ffe35c', 'stroke="#555"') + rep(12, (i) => R(16 + i * 7.330, 8, 7.330, 12, '#fff', 'stroke="#555" stroke-width=".7"') + (i === 5 ? R(17 + i * 7.330, 9, 5.400, 10, rojo) : '')) + T('itv', 42, 42, 20, azul) + T('Válido hasta', 76, 36, 7) + T('28', 78, 62, 26) + R(28, 52, 22, 18, '#fff', 'stroke="#555"')),
  'V-20': claro(listas(24, 9, 72, 72, rojo, 34, 'v20') + R(24, 9, 72, 72, 'none', 'stroke="#59616b" stroke-width="2"')),
  'V-21': claro(furgon('#f7f9fb', '') + R(14, 4, 74, 19, '#fff', 'rx="2" stroke="#111" stroke-width="2.500"') + T('ESPECIAL', 51, 18, 14)),
  'V-22': claro(furgon('#f7f9fb', '') + R(8, 3, 88, 20, '#fff', 'rx="2" stroke="#111" stroke-width="2.500"') + senal('P-22a', 11, 4, 18) + T('CICLISTAS', 62, 17.500, 11.500)),
  'V-23': claro(camion('#dfe5ec', R(13, 27, 60, 36, 'none', 'stroke="#ffd617" stroke-width="3.500"'))),
  'V-24': claro(R(10, 6, 100, 58, azul, 'rx="7"') + R(17, 12, 86, 32, '#fff') + T('AUXILIO EN VÍAS PÚBLICAS', 60, 21, 5.800, azul) + P('M66 40V31H73L77 27H80V40ZM40 40V35L45 31H54L60 36V40Z', azul) + L('M72 32L62 25V30', azul, 1.800) + R(17, 48, 86, 11, '#fff') + T('REAV N.º  -  MATRÍCULA', 60, 56, 5.800, azul) + galones(10, 69, 100, 15, rojo, 6)),
  'V-25-0': eti('#4c78b8', '', '0', 46, T('emisiones', 46, 73, 8)), 'V-25-eco': eti('#86b545', '#4c78b8', ['E', 'C', 'O'], 19), 'V-25-c': eti('#86b545', '', 'C', 44), 'V-25-b': eti('#f7e92c', '', 'B', 44),
  'V-26': claro(C(60, 45, 39, '#4479a3') + R(41, 16, 38, 6, '#fff') + [[60, 29], [47, 34], [73, 34], [36, 45], [84, 45]].map(([x, y]) => C(x, y, 3.600, '#fff') + R(x - 3.600, y + 4.500, 7.200, 14, '#fff', 'rx="2"')).join('') + P('M44 66V56L49 45H71L76 56V66Z', '#fff', 'stroke="#4479a3" stroke-width="1.500"') + P('M51 48H69L72 55H48Z', '#4479a3') + C(50, 60, 2.200, '#4479a3') + C(70, 60, 2.200, '#4479a3')),
  'V-27': claro(R(8, 12, 104, 66, '#20262e', 'rx="8"') + R(14, 18, 92, 54, '#f4f7fa', 'rx="3"') + P('M50 24L69 66H31Z', '#fff', `stroke="${rojo}" stroke-width="6" stroke-linejoin="round"`) + R(48.500, 37, 3, 14, '#111') + C(50, 56, 2, '#111') + L('M70 38Q74 33 70 28M76 41Q82 33 76 25M82 44Q90 33 82 22', '#111', 2.600, redon)),
  parabrisas: claro(P('M14 72L26 14Q60 6 94 14L106 72Q60 62 14 72Z', '#cfe3f5', 'stroke="#30353c" stroke-width="4" stroke-linejoin="round"') + P('M4 90V76Q60 64 116 76V90Z', '#30353c') + `<ellipse cx="36" cy="83" rx="17" ry="13" fill="none" stroke="#8d96a3" stroke-width="4"/>` + R(83, 18, 13, 11, '#ffe35c', 'stroke="#555"') + T('V-19', 78, 38, 8) + C(95, 58, 6.500, '#86b545') + T('V-25', 78, 60, 8) + C(32, 23, 6.500, '#4479a3') + T('V-26', 48, 27, 8)),
  // Matrículas
  'mat-coche': placa('#fff', '#111', '1234 BCD'), 'mat-taxi': placa('#1f6fd0', '#fff', '1234 BCD'), 'mat-remolque': placa('#e0262e', '#111', 'R 1234 BBB'), 'mat-especial': placa('#fff', '#d3202a', 'E 1234 BBB'), 'mat-ciclomotor': placa('#ffd617', '#111', 'C 1234 BBB', false),
};
const sal = {}; for (const [k, v] of Object.entries(O)) sal[k] = `<svg viewBox="0 0 120 90" xmlns="http://www.w3.org/2000/svg">${v.replace(/(\d\.\d*?)0+(?=[^\d.])/g, '$1')}</svg>`;
if (process.argv[1].endsWith('laminas.mjs')) { fs.writeFileSync('data/laminas.json', JSON.stringify(sal)); console.log(Object.keys(sal).length, 'láminas,', (fs.statSync('data/laminas.json').size / 1024).toFixed(0), 'KB'); }
