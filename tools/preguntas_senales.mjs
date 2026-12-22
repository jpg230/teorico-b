// Genera, desde el catálogo (data/senales.json), los apartados del temario y una pregunta de reconocimiento por señal.
// Uso: node tools/preguntas_senales.mjs [--ver]     --ver: lista cada señal con las dos opciones falsas elegidas, sin escribir.
// Las opciones falsas se eligen entre las señales de significado más parecido; docs/senales-distractores.json permite fijarlas a mano.
// OJO: tras la auditoría, las preguntas de señales se corrigieron a mano en data/preguntas/b03.json. Volver a generarlas pierde esas correcciones
// (_trabajo/auditoria/b03-senales-cambios.json): hay que aplicarlas otra vez con tools/auditoria.mjs corregir.
import fs from 'node:fs';
import { leer, existe, norm, palabras, jaccard } from './lib.mjs';
const S = leer('data/senales.json'), L = S.senales, de = new Map(L.map((s) => [s.id, s]));
const fijo = existe('docs/senales-distractores.json') ? leer('docs/senales-distractores.json') : {};
const nombre = (s) => (fijo[s.id]?.nombre || s.nombre).replace(/\.$/, '').replace(/carretera convencional o carretera multicarril/g, 'carretera convencional o multicarril').replace(/carreteras convencionales con elevada intensidad de tráfico y en todas las carreteras multicarril/, 'carreteras convencionales con mucho tráfico y en todas las multicarril');
const repetido = new Map(); for (const s of L) { const k = norm(nombre(s)); repetido.set(k, [...(repetido.get(k) || []), s.id]); }
const w = new Map(L.map((s) => [s.id, palabras(nombre(s))]));
const usos = new Map();
function falsas(s) {
  const f = fijo[s.id]?.falsas; if (f) return f.map((x) => { if (de.has(x)) return de.get(x); const [t, q] = x.split(' :: '); if (!q) throw new Error(`${s.id}: ${x}`); return { id: '—', nombre: t, porque: q }; });
  const len = nombre(s).length;
  const c = L.filter((x) => x.id !== s.id && norm(nombre(x)) !== norm(nombre(s)) && (x.familia === s.familia)).map((x) => {
    const lx = nombre(x).length;
    return [x, jaccard(w.get(s.id), w.get(x.id)) * 2 - Math.abs(lx - len) / Math.max(lx, len) - (usos.get(x.id) || 0) * 0.15];
  }).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
  const r = [c[0], c.find((x) => x !== c[0] && norm(nombre(x)) !== norm(nombre(c[0])))].filter(Boolean);
  for (const x of r) usos.set(x.id, (usos.get(x.id) || 0) + 1);
  return r;
}
const corto = (t, n = 330) => { if (t.length <= n) return t; const c = t.slice(0, n), i = c.lastIndexOf('. '); return i > 80 ? c.slice(0, i + 1) : c.slice(0, c.lastIndexOf(' ')) + '…'; };
const PREG = { peligro: ['¿De qué peligro advierte esta señal?', '¿Qué te anuncia esta señal?'], prioridad: ['¿Qué indica esta señal de prioridad?'], obligacion: ['¿Qué significa esta señal de obligación?'], fin: ['¿Qué señala esta señal?'], otras: ['¿Qué significa esta señal?', '¿Qué indica esta señal?'] };
const out = [], ver = process.argv.includes('--ver');
let i = 0;
for (const s of L) {
  const f = falsas(s); if (f.length < 2) { console.log('sin opciones', s.id); continue; }
  if (ver) { console.log(`${s.id} ${nombre(s)} // ${f.map((x) => x.id + ' ' + nombre(x)).join(' // ')}`); continue; }
  const P = PREG[s.familia] || PREG.otras;
  const rep = L.filter((x) => norm(nombre(x)) === norm(nombre(s))); // mismo significado con distinto dibujo: el enunciado lleva el código
  const enun = rep.length > 1 ? `¿Qué significa la señal ${s.id}, que ves en la imagen?` : s.svg ? P[i++ % P.length] : `¿Qué significa la señal ${s.id}?`;
  const porque = (x) => x.porque || `Ese es el significado de la señal ${x.id}, que tiene otro dibujo.`;
  out.push(`# ps-${s.id} | d | ${['presenalizacion', 'direccion', 'localizacion'].includes(s.familia) ? 3 : s.nueva === true ? 2 : 1} | - | ${s.id}\n${enun}\n+ ${nombre(s)}.\n${f.map((x) => `- ${nombre(x)}. :: ${porque(x)}`).join('\n')}\n= Es la señal ${s.id}. ${corto(s.significado)}\n`);
}
if (!ver) {
  fs.writeFileSync('_trabajo/preguntas/b03-senales.txt', out.join('\n'));
  const INTRO = leer('docs/senales-introducciones.json');
  const t = S.familias.map((fam) => {
    const mias = L.filter((s) => s.familia === fam.id); if (!mias.length) return '';
    const nuevas = mias.filter((s) => s.nueva === true).map((s) => s.id), mod = mias.filter((s) => s.nueva === 'modificada').map((s) => s.id);
    let x = `## ${fam.subtema} ${fam.titulo}\npuntos: ${mias.map((s) => 'ps-' + s.id).join(', ')}\n\n${INTRO[fam.id] || ''}\n\n`;
    if (nuevas.length || mod.length) x += `~ Catálogo vigente desde el 1 de julio de 2025.${nuevas.length ? ` Señales nuevas: ${nuevas.join(', ')}.` : ''}${mod.length ? ` Con cambios de nombre, código o contenido: ${mod.join(', ')}.` : ''}\n\n`;
    for (let k = 0; k < mias.length; k += 12) {
      const g = mias.slice(k, k + 12);
      x += `[senales ${g.map((s) => s.id).join(', ')}]\n\n${g.map((s) => `- **${s.id}. ${nombre(s)}.** ${s.significado}`).join('\n')}\n\n`;
    }
    return x;
  });
  fs.writeFileSync('_trabajo/temario/b03-senales.txt', t.join('\n'));
  console.log(`${out.length} preguntas y ${t.filter(Boolean).length} apartados de señales`);
}
