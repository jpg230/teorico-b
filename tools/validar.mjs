// Validador del contenido. Uso: node tools/validar.mjs [--todo]    (--todo: lista completa de avisos)
// Comprueba esquema, duplicados, reparto de la letra correcta, señales citadas, cifras frente a normativa.json,
// puntos del mapa sin temario o sin pregunta (y dobles con menos de dos) y referencias a puntos inexistentes.
import { TRAMPAS, TIPOS, nn, leer, existe, norm, palabras, jaccard, textoApartado, num } from './lib.mjs';
import { dibujar } from '../js/escenas.js';
import { ETIQUETAS } from '../js/buscador.js';
const todo = process.argv.includes('--todo');
const E = {}, A = {};
const err = (g, m) => (E[g] ||= []).push(m), av = (g, m) => (A[g] ||= []).push(m);

const mapa = leer('data/mapa-contenidos.json'), N = leer('data/normativa.json');
const S = existe('data/senales.json') ? leer('data/senales.json') : { senales: [], familias: [] };
const esq = existe('data/esquemas.json') ? leer('data/esquemas.json') : {}, LAM = leer('data/laminas.json');
const exc = existe('tools/excepciones-cifras.json') ? leer('tools/excepciones-cifras.json') : {};
const senales = new Map(S.senales.map((s) => [s.id, s]));
const punto = new Map(), subt = new Map();
for (const b of mapa.bloques) for (const s of b.subtemas) subt.set(s.id, b.n);
for (const p of mapa.puntos) {
  if (punto.has(p.id)) err('mapa', 'punto repetido ' + p.id); punto.set(p.id, p);
  if (!subt.has(p.subtema)) err('mapa', `${p.id}: subtema inexistente ${p.subtema}`);
  if (!TIPOS.includes(p.tipo)) err('mapa', `${p.id}: tipo ${p.tipo}`);
  if (!p.texto || !p.norma || !p.articulo) err('mapa', `${p.id}: incompleto`);
  for (const c of p.cifras) if (!N.cifras[c]) err('mapa', `${p.id}: cifra inexistente ${c}`);
}
for (const [k, t] of Object.entries(N.tablas)) for (const f of t.filas) for (const c of f) if (typeof c === 'string' && c[0] === '@' && !N.cifras[c.slice(1)]) err('normativa', `${k}: ${c} no existe`);

// Cifras con unidad escritas en un texto: [valor, unidad]
const UNI = [['km/h', 'km/h'], ['mg/l', 'mg/l'], ['g/l', 'g/l'], ['kg', 'kg'], ['cm3|cm³|cc', 'cm³'], ['cm', 'cm'], ['mm', 'mm'], ['km', 'km'], ['m²', 'm²'], ['metros|metro|m', 'm'], ['euros|€', '€'], ['puntos|punto', 'puntos'], ['años|año', 'años'], ['meses|mes', 'meses'], ['días|día', 'días'], ['horas|hora|h', 'horas'], ['minutos|minuto|min', 'min'], ['segundos|segundo|s', 's'], ['%|por ciento', '%'], ['kW', 'kW'], ['plazas', 'plazas']];
const RE = new RegExp('(?<![\\d.,\\w-])(\\d{1,3}(?:\\.\\d{3})+|\\d+)(,\\d+)?\\s?(' + UNI.map((u) => u[0]).join('|') + ')(?![\\wáéíóúñ³²/])', 'g');
const canon = (u) => (UNI.find(([re]) => new RegExp('^(?:' + re + ')$').test(u)) || [, u])[1];
const cifrasDe = (t) => [...t.matchAll(RE)].map((m) => [Number(m[1].replace(/\./g, '') + (m[2] || '').replace(',', '.')), canon(m[3])]);
const conocidas = new Set();
for (const c of Object.values(N.cifras)) { if (typeof c.valor === 'number') { conocidas.add(c.valor + '|' + canon(c.unidad)); } else for (const [v, u] of cifrasDe(String(c.valor) + ' ' + (c.unidad || ''))) conocidas.add(v + '|' + u); conocidas.add('x' + c.valor); }
const textoMapa = new Set(); for (const p of mapa.puntos) for (const [v, u] of cifrasDe(p.texto)) textoMapa.add(v + '|' + u);
for (const t of Object.values(N.tablas)) for (const s of [t.titulo, ...t.columnas, ...t.filas.flat(), ...(t.notas || [])]) if (typeof s === 'string') for (const [v, u] of cifrasDe(s)) textoMapa.add(v + '|' + u);
const revisaCifras = (id, t) => { for (const [v, u] of cifrasDe(t)) { const k = v + '|' + u; if (!conocidas.has(k) && !textoMapa.has(k) && !(exc[id] || []).includes(k)) av('cifras que no están en normativa ni en el mapa', `${id}: ${num(v)} ${u}`); } };

// Temario
const enTemario = new Map(); let nApt = 0; const aptIds = new Set(); const usadas = new Set(); const porBloque = {};
for (const b of mapa.bloques) {
  porBloque[b.n] = { puntos: 0, apartados: 0, preguntas: 0 };
  const f = `data/temario/b${nn(b.n)}.json`; if (!existe(f)) { err('temario', 'falta ' + f); continue; }
  for (const a of leer(f).apartados) {
    nApt++; porBloque[b.n].apartados++;
    if (aptIds.has(a.id)) err('temario', 'apartado repetido ' + a.id); aptIds.add(a.id);
    if (subt.get(a.subtema) !== b.n) err('temario', `${a.id}: subtema ${a.subtema}`);
    if (!a.titulo || !a.articulos.length || !a.bloques.length) err('temario', `${a.id}: incompleto`);
    const texto = textoApartado(a, N);
    for (const p of a.puntos) {
      if (!punto.has(p)) { err('temario', `${a.id}: punto inexistente ${p}`); continue; }
      if (enTemario.has(p)) err('temario', `${p} está en ${enTemario.get(p)} y ${a.id}`); enTemario.set(p, a.id);
      for (const c of punto.get(p).cifras) { const v = N.cifras[c].valor; const ok = typeof v === 'number' ? new RegExp('(^|[^\\d.,])' + num(v).replace(/\./g, '\\.') + '(?![\\d]|[.,]\\d)').test(texto) : norm(texto).includes(norm(String(v))); if (!ok) av('cifra del punto que no aparece en su apartado', `${a.id} ${p}: ${c} = ${typeof v === 'number' ? num(v) : v}`); }
    }
    for (const x of a.bloques) {
      if (x.t === 'tabla' && !N.tablas[x.ref]) err('temario', `${a.id}: tabla ${x.ref}`);
      if (x.t === 'escena') { let d = ''; try { d = dibujar(x.z, { porId: senales }); } catch (e) { d = 'NaN ' + e.message; } if (!d || /NaN|undefined/.test(d) || !x.pie) err('dibujos del temario', `${a.id}: ${x.pie || 'sin pie'}`); }
      if (x.t === 'esquema' && !esq[x.ref]) err('esquemas', `${a.id}: esquema sin dibujar ${x.ref}`);
      if (x.t === 'laminas') for (const i of x.items) { if (!i.x || (i.d ? !LAM[i.d] : !(i.s || []).length)) err('láminas', `${a.id}: ${i.d || 'sin dibujo'}`); if (/undefined|NaN/.test(LAM[i.d] || '')) err('láminas', i.d); for (const s of i.s || []) { usadas.add(s); if (!senales.has(s)) err('señales', `${a.id}: señal inexistente ${s}`); } }
      if (x.t === 'senales') for (const s of x.ids) { usadas.add(s); if (!senales.has(s)) err('señales', `${a.id}: señal inexistente ${s}`); }
    }
    revisaCifras(a.id, texto);
    // Resumen «En 10 segundos»: corto y sin cifras que no estén en el apartado
    const br = a.breve || [], cifrasDe = (s) => String(s).match(/\d+(?:[.,]\d+)*/g) || [], hay = new Set(cifrasDe(texto));
    if (!br.length || br.length > 3 || br.join(' ').split(/\s+/).length > 45) err('en 10 segundos', `${a.id}: falta o es largo`);
    for (const c of cifrasDe(br.join(' '))) if (!hay.has(c)) err('en 10 segundos', `${a.id}: cifra ${c} que no está en el apartado`);
  }
}
for (const id of Object.keys(ETIQUETAS)) if (!aptIds.has(id)) err('buscador', 'apartado inexistente ' + id);
// Enlaces entre apartados y textos que remiten a algo que quien estudia no ve
{
  const apts = new Set(), T = [];
  for (const b of mapa.bloques) for (const a of leer(`data/temario/b${nn(b.n)}.json`).apartados) { apts.add(a.id); T.push([a.id, JSON.stringify(a.bloques)]); }
  for (const b of mapa.bloques) for (const q of leer(`data/preguntas/b${nn(b.n)}.json`).preguntas) T.push([q.id, q.explicacion]);
  for (const [id, t] of T) { for (const m of t.matchAll(/\[\[([^\]|]*)\|?([^\]]*)\]\]/g)) if (!apts.has(m[1]) || !m[2] || m[1] === id) err('enlaces', `${id}: ${m[0]}`); if (/verás más adelante|siguiente apartado|tema siguiente|apartado anterior|en el bloque \d/i.test(t)) err('enlaces', `${id}: remite a algo sin enlace`); }
}
// Preguntas
const enPreg = new Map(), qids = new Set(), senPreg = new Set(), trampas = {}, todas = [];
for (const b of mapa.bloques) {
  const f = `data/preguntas/b${nn(b.n)}.json`; if (!existe(f)) { err('preguntas', 'falta ' + f); continue; }
  const l = [0, 0, 0]; let larga = 0; const Q = leer(f).preguntas;
  for (const q of Q) {
    porBloque[b.n].preguntas++;
    const id = q.id;
    if (!/^q\d\d-\d{4}$/.test(id) || qids.has(id)) err('preguntas', 'id incorrecto o repetido ' + id); qids.add(id);
    if (q.bloque !== b.n || subt.get(q.subtema) !== b.n) err('preguntas', `${id}: bloque o subtema`);
    if (!q.enunciado || !q.explicacion || !q.norma || ![1, 2, 3].includes(q.dificultad) || !['directa', 'situacion'].includes(q.enfoque)) err('preguntas', `${id}: campos incompletos`);
    if (!Array.isArray(q.opciones) || q.opciones.length !== 3 || q.opciones.some((o) => !o) || new Set(q.opciones.map(norm)).size !== 3) err('preguntas', `${id}: opciones`);
    if (![0, 1, 2].includes(q.correcta)) err('preguntas', `${id}: correcta`);
    if (!Array.isArray(q.porque_no) || q.porque_no.some((x, i) => (i === q.correcta ? !!x : !x))) err('preguntas', `${id}: porque_no`);
    if (q.trampa && !TRAMPAS.includes(q.trampa)) err('preguntas', `${id}: trampa ${q.trampa}`);
    if (q.trampa) trampas[q.trampa] = (trampas[q.trampa] || 0) + 1;
    if (q.senal) { if (!senales.has(q.senal)) err('señales', `${id}: señal inexistente ${q.senal}`); else if (!senales.get(q.senal).svg && !norm(q.enunciado).includes(norm(q.senal))) av('pregunta con señal sin dibujo', id); }
    const t = [q.enunciado, ...q.opciones, q.explicacion, ...q.porque_no].join(' ');
    if (/todas (las anteriores )?son correctas|ninguna (es|de las)|las dos anteriores|ambas (respuestas )?son/i.test(q.opciones.join(' '))) err('preguntas', `${id}: opción prohibida`);
    if (/(opci[oó]n|respuesta|alternativa) [ABC]\b|la (primera|segunda|tercera) opci[oó]n/.test(t)) err('preguntas', `${id}: menciona letras u orden`);
    for (const p of q.puntos) { if (!punto.has(p)) { err('preguntas', `${id}: punto inexistente ${p}`); continue; } if (!enPreg.has(p)) enPreg.set(p, []); enPreg.get(p).push(q); if (punto.get(p).senal) senPreg.add(punto.get(p).senal); }
    if (!q.puntos.length) err('preguntas', `${id}: sin puntos`);
    for (const c of q.cifras) if (!N.cifras[c]) err('preguntas', `${id}: cifra ${c}`);
    revisaCifras(id, [q.opciones[q.correcta], q.explicacion].join(' '));
    l[q.correcta]++;
    const L = q.opciones.map((o) => o.length), otra = Math.max(...L.filter((_, i) => i !== q.correcta));
    if (L[q.correcta] > otra * 1.15 && L[q.correcta] - otra > 8) larga++;
    if (Math.max(...L) > 60 && Math.max(...L) > 2.6 * Math.min(...L)) av('opciones de longitud muy distinta', `${id}: ${L.join('/')}`);
    todas.push({ id, q, w: palabras(q.enunciado), o: palabras(q.opciones[q.correcta]), s: q.senal });
  }
  if (Q.length >= 30) { for (let i = 0; i < 3; i++) if (l[i] / Q.length < 0.28 || l[i] / Q.length > 0.39) err('letras', `b${nn(b.n)}: ${l.join('/')}`); if (larga / Q.length > 0.45) av('la correcta es la más larga demasiadas veces', `b${nn(b.n)}: ${Math.round(100 * larga / Q.length)} %`); }
}
// Duplicados: solo se comparan preguntas con la misma señal (o ninguna). Mismo criterio que la comparación de todas con todas,
// pero contando palabras comunes con un índice: enunciado con índice de Jaccard > 0,8 y respuesta correcta > 0,6.
const vistos = new Map(), indice = new Map();
todas.forEach((a, i) => {
  a.we = new Set(a.w); a.oe = new Set(a.o); const s = a.s || '';
  const clave = `${s}|${norm(a.q.enunciado)}|${norm(a.q.opciones[a.q.correcta])}`;
  const igual = vistos.get(clave); if (igual) err('duplicados', `${igual} = ${a.id}`); else vistos.set(clave, a.id);
  const comunes = new Map();
  for (const w of a.we) { const k = s + '|' + w; const l = indice.get(k); if (l) for (const j of l) comunes.set(j, (comunes.get(j) || 0) + 1); }
  for (const [j, c] of comunes) { const b = todas[j], e = c / (a.we.size + b.we.size - c); if (e > 0.8 && jaccard(b.oe, a.oe) > 0.6 && !(igual === b.id)) av('casi duplicadas', `${b.id} ~ ${a.id} (${e.toFixed(2)})`); }
  for (const w of a.we) { const k = s + '|' + w; if (!indice.has(k)) indice.set(k, []); indice.get(k).push(i); }
});
// Dibujos de situación, ruta esencial y material de repaso
{ const sen = { porId: new Map(S.senales.map((s) => [s.id, s])) }, porQ = new Map(todas.map((t) => [t.q.id, t.q])), ptos = new Set(mapa.puntos.map((p) => p.id));
  const z = existe('data/escenas.json') ? leer('data/escenas.json').escenas : {};
  for (const [id, e] of Object.entries(z)) { const q = porQ.get(id); if (!q) { err('dibujos', id + ': pregunta inexistente'); continue; } if (q.senal) err('dibujos', id + ': ya lleva señal'); try { if (/NaN|undefined/.test(dibujar(e, sen))) err('dibujos', id + ': dibujo con datos vacíos'); } catch (x) { err('dibujos', `${id}: ${x.message}`); } }
  const am = existe('docs/alcance.json') ? leer('docs/alcance.json').ampliacion : {}, es = existe('docs/esencial.json') ? leer('docs/esencial.json').esencial : [];
  for (const p of es) if (!ptos.has(p) || am[p]) err('ruta esencial', p);
  const R = leer('data/resumenes.json').resumenes; for (const b of mapa.bloques) if (!R[b.n]) err('resúmenes', 'falta el bloque ' + b.n);
  for (const [n, r] of Object.entries(R)) { for (const p of r.puntos) if (!ptos.has(p)) err('resúmenes', `${n}: ${p}`); for (const b of r.bloques) { if (b.t === 'senales') for (const i of b.ids) if (!sen.porId.has(i)) err('resúmenes', `${n}: señal ${i}`); if (b.t === 'tabla' && !N.tablas[b.ref]) err('resúmenes', `${n}: tabla ${b.ref}`); } }
  const C = leer('data/cifras.json'), vistasC = new Set(); for (const c of C.cifras) { const v = N.cifras[c.clave]; if (vistasC.has(c.id)) err('cifras de repaso', 'repetida ' + c.id); vistasC.add(c.id); if (!v) err('cifras de repaso', `${c.id}: ${c.clave}`); else if (c.mal.length !== 2 || c.mal[0] === c.mal[1] || c.mal.some((m) => String(m) === String(v.valor))) err('cifras de repaso', `${c.id}: opciones`); if (!C.grupos.some((g) => g.id === c.g)) err('cifras de repaso', `${c.id}: grupo ${c.g}`); if (!ptos.has(c.p)) err('cifras de repaso', `${c.id}: punto ${c.p}`); }
  const vp = new Set(); for (const p of leer('data/comparador.json').pares) { if (vp.has(p.id) || !/^[\w-]+$/.test(p.id)) err('comparador', 'id ' + p.id); vp.add(p.id); for (const c of p.cols) if (c.senal && !sen.porId.has(c.senal)) err('comparador', `${p.id}: señal ${c.senal}`); for (const f of p.filas) if (f.length !== p.cols.length + 1) err('comparador', `${p.id}: fila «${f[0]}»`); for (const i of p.p || []) if (!ptos.has(i)) err('comparador', `${p.id}: ${i}`); }
  const TE = leer('data/esenciales.json'), idsE = new Set(); for (const f of TE.fichas) { const x = JSON.stringify(f); if (idsE.has(f.id) || !/^[\w-]+$/.test(f.id) || !TE.grupos.some((g) => g.id === f.g)) err('tablas esenciales', f.id); idsE.add(f.id);
    for (const k of [...[...x.matchAll(/\{(b\d\d[\w.]+)\}/g)].map((m) => m[1]), ...[...x.matchAll(/"[dmv]":"(b\d\d\.[\w.]+)"/g)].map((m) => m[1])]) if (!N.cifras[k]) err('tablas esenciales', `${f.id}: cifra ${k}`);
    for (const m of x.matchAll(/"(?:senal|id)":"([A-Z][\w-]+)"/g)) if (!sen.porId.has(m[1])) err('tablas esenciales', `${f.id}: señal ${m[1]}`);
    for (const p of f.p) if (!ptos.has(p)) err('tablas esenciales', `${f.id}: punto ${p}`);
    for (const p of f.partes) if (p.tipo === 'matriz') for (const y of p.filas) if (y.c.length !== p.cols.length) err('tablas esenciales', `${f.id}: fila «${y.n}»`); }
  console.log(`Dibujos ${Object.keys(z).length} · ruta esencial ${es.length} · cifras ${C.cifras.length} · comparaciones ${vp.size} · tablas esenciales ${idsE.size}`);
}
// Cobertura
const sinT = [], sinP = [], una = [];
for (const p of mapa.puntos) { porBloque[p.bloque].puntos++; if (!enTemario.has(p.id)) sinT.push(p.id); const l = enPreg.get(p.id) || []; if (!l.length) sinP.push(p.id); else if (p.doble && l.length < 2) una.push(p.id); }
if (sinT.length) err('puntos sin temario', `${sinT.length}: ${sinT.slice(0, todo ? 1e9 : 40).join(' ')}`);
if (sinP.length) err('puntos sin pregunta', `${sinP.length}: ${sinP.slice(0, todo ? 1e9 : 40).join(' ')}`);
if (una.length) err('puntos dobles con una sola pregunta', `${una.length}: ${una.slice(0, todo ? 1e9 : 40).join(' ')}`);
const sinS = S.senales.filter((s) => !senPreg.has(s.id)).map((s) => s.id); if (sinS.length) err('señales sin pregunta', `${sinS.length}: ${sinS.slice(0, 40).join(' ')}`);
for (const t of TRAMPAS) if (!trampas[t]) err('trampas', 'sin preguntas del tipo ' + t);

console.table(porBloque);
console.log(`Puntos ${mapa.puntos.length} · apartados ${nApt} · preguntas ${todas.length} · señales ${S.senales.length} (${S.senales.filter((s) => !s.svg).length} sin dibujo) · cifras ${Object.keys(N.cifras).length}`);
console.log('Trampas:', JSON.stringify(trampas));
const pinta = (T, o) => { for (const [g, l] of Object.entries(o)) { console.log(`\n${T} · ${g} (${l.length})`); for (const m of l.slice(0, todo ? 1e9 : 15)) console.log('  ' + m); } };
pinta('AVISO', A); pinta('ERROR', E);
const nE = Object.values(E).reduce((s, l) => s + l.length, 0);
console.log(nE ? `\n${nE} errores` : '\nVALIDACIÓN CORRECTA: 0 errores'); process.exitCode = nE ? 1 : 0;
