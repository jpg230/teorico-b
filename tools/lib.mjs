// Utilidades comunes de las herramientas de contenido.
import fs from 'node:fs';
import path from 'node:path';

export const BLOQUES = [
  [1, 'Conceptos básicos'], [2, 'Conductor y documentación'], [3, 'Señalización'], [4, 'Velocidad y distancias'], [5, 'Maniobras'],
  [6, 'Prioridad de paso'], [7, 'Utilización de la vía'], [8, 'Factores de riesgo del conductor'], [9, 'El vehículo'], [10, 'Accidentes y responsabilidad'],
];
export const TRAMPAS = ['dps', 'obligacion', 'podra-debera', 'cifras', 'excepciones', 'adelantamiento', 'senales', 'definiciones'];
export const TIPOS = ['regla', 'cifra', 'excepcion', 'definicion', 'prioridad', 'prohibicion', 'obligacion', 'pauta', 'senal'];
export const VERIFICADA = '2026-12-22';
export const EXAMEN = { preguntas: 30, minutos: 30, fallosMax: 3 };

export const nn = (n) => String(n).padStart(2, '0');
export const leer = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
export const existe = (f) => fs.existsSync(f);
export function escribir(f, datos, compacto = false) {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  const txt = (compacto ? JSON.stringify(datos) : JSON.stringify(datos, null, 1)) + '\n';
  // OneDrive bloquea a veces el fichero un instante: se reintenta
  for (let i = 0; ; i++) { try { fs.writeFileSync(f, txt); return; } catch (e) { if (i >= 8) throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 250); } }
}
export const listar = (dir, re) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => re.test(f)).sort().map((f) => path.join(dir, f)) : []);

// Número a la española, igual que en la app: 3.500 · 0,25
export function num(n) {
  if (typeof n !== 'number' || !isFinite(n)) return String(n ?? '');
  let [ent, fr] = String(n).split('.');
  const neg = ent.startsWith('-'); if (neg) ent = ent.slice(1);
  if (ent.length >= 4) ent = ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (neg ? '−' : '') + ent + (fr ? ',' + fr : '');
}
// ¿Aparece la cifra en el texto? Admite 3.500 y 3500, y exige que no esté pegada a otros dígitos.
export function cifraEnTexto(valor, texto) {
  if (typeof valor !== 'number') return norm(texto).includes(norm(String(valor)));
  const formas = new Set([num(valor), String(valor).replace('.', ',')]);
  for (const f of formas) {
    const re = new RegExp('(^|[^\\d.,])' + f.replace(/[.]/g, '\\.') + '(?![\\d]|[.,]\\d)');
    if (re.test(texto)) return true;
  }
  return false;
}
export const norm = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
export const palabras = (s) => norm(s).replace(/[^a-z0-9ñ ]/g, ' ').split(/\s+/).filter((w) => w.length > 2);
export function jaccard(a, b) { const A = new Set(a), B = new Set(b); let i = 0; for (const x of A) if (B.has(x)) i++; return i / (A.size + B.size - i || 1); }

// Texto completo de un apartado del temario (para buscar cifras y para auditoría)
export function textoApartado(a, normativa) {
  const p = [a.titulo];
  for (const b of a.bloques || []) {
    if (b.x) p.push(b.x);
    if (b.items) p.push(...b.items.map((i) => i.x || i));
    if (b.cab) p.push(b.cab.join(' | '));
    if (b.filas) for (const f of b.filas) p.push(f.join(' | '));
    if (b.t === 'tabla' && normativa && normativa.tablas[b.ref]) {
      const t = normativa.tablas[b.ref];
      p.push(t.titulo, t.columnas.join(' | '));
      for (const f of t.filas) p.push(f.map((c) => (typeof c === 'string' && c.startsWith('@') ? (normativa.cifras[c.slice(1)] ? num(normativa.cifras[c.slice(1)].valor) : c) : typeof c === 'number' ? num(c) : c)).join(' | '));
      for (const n of t.notas || []) p.push(n);
    }
  }
  return p.join('\n').replace(/\[\[[\w-]+\|(.+?)\]\]/g, '$1');
}

// Cita de la norma tal como la ve quien estudia
export function normaPunto(p) {
  if (p.norma !== 'DGT') return `${p.norma} ${p.articulo}`;
  if (p.articulo.startsWith('revista')) return `DGT, ${p.articulo}`;
  return p.articulo.includes('MANUAL') || /^Manual/.test(p.articulo) ? 'DGT, Manual del permiso B' : p.articulo.includes('web/') ? 'DGT, web oficial' : 'DGT, guía de conducción segura y eficiente';
}
