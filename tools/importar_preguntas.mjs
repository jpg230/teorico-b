// Convierte preguntas escritas en formato compacto (_trabajo/preguntas/bNN*.txt) y las añade a data/preguntas/bNN.json.
// Uso: node tools/importar_preguntas.mjs fichero.txt [--probar]     (formato en docs/ESPECIFICACION-CONTENIDO.md, apartado 9)
// Los ids se asignan al importar y no cambian. Si una pregunta ya importada (mismo enunciado) vuelve a aparecer, se actualiza con su mismo id.
import fs from 'node:fs';
import path from 'node:path';
import { TRAMPAS, nn, leer, existe, escribir, norm, num, cifraEnTexto, normaPunto } from './lib.mjs';
const f = process.argv[2], probar = process.argv.includes('--probar');
const n = Number(path.basename(f).match(/^b(\d\d)/)[1]), b = nn(n);
const mapa = leer('data/mapa-contenidos.json'), norma = leer('data/normativa.json');
const senales = existe('data/senales.json') ? new Set(leer('data/senales.json').senales.map((s) => s.id)) : new Set();
const punto = new Map(mapa.puntos.map((p) => [p.id, p]));
const dest = `data/preguntas/b${b}.json`, banco = existe(dest) ? leer(dest) : { bloque: n, ultimo: 0, preguntas: [] };
const porEnun = new Map(banco.preguntas.map((q) => [norm(q.enunciado) + '|' + (q.senal || ''), q]));
const errores = [], nuevas = [], actualizadas = [];
const trozos = fs.readFileSync(f, 'utf8').split(/\r?\n(?=# )/).filter((t) => t.trim().startsWith('# '));
const letras = [0, 0, 0]; for (const q of banco.preguntas) letras[q.correcta]++;
for (const t of trozos) {
  const ls = t.trim().split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
  const cab = ls[0].slice(2).split('|').map((x) => x.trim());
  const donde = `${path.basename(f)} «${(ls[1] || '').slice(0, 60)}»`;
  const pts = cab[0].split(',').map((x) => x.trim()).filter(Boolean).map((x) => (/^\d{3}$/.test(x) ? `p${b}-${x}` : x));
  for (const p of pts) if (!punto.has(p)) errores.push(`${donde}: no existe el punto ${p}`);
  const enfoque = { d: 'directa', s: 'situacion' }[cab[1]], dif = Number(cab[2]), trampa = cab[3] && cab[3] !== '-' ? cab[3] : null, senal = cab[4] && cab[4] !== '-' ? cab[4] : null;
  if (!enfoque) errores.push(`${donde}: enfoque debe ser d o s`);
  if (![1, 2, 3].includes(dif)) errores.push(`${donde}: dificultad 1 a 3`);
  if (trampa && !TRAMPAS.includes(trampa)) errores.push(`${donde}: trampa desconocida ${trampa}`);
  if (senal && !senales.has(senal)) errores.push(`${donde}: señal inexistente ${senal}`);
  const enun = ls.slice(1).filter((l) => !/^[+=-] /.test(l)).join(' ');
  const ok = ls.filter((l) => l.startsWith('+ ')).map((l) => l.slice(2)), mal = ls.filter((l) => l.startsWith('- ')).map((l) => l.slice(2).split('::').map((x) => x.trim())), exp = ls.filter((l) => l.startsWith('= ')).map((l) => l.slice(2)).join(' ');
  if (!enun || ok.length !== 1 || mal.length !== 2 || !exp) { errores.push(`${donde}: hace falta enunciado, una «+», dos «-» y «=»`); continue; }
  if (mal.some((m) => m.length !== 2 || !m[1])) { errores.push(`${donde}: cada opción falsa lleva «:: por qué falla»`); continue; }
  if (pts.some((p) => !punto.has(p))) continue;
  const p0 = punto.get(pts[0]);
  const previa = porEnun.get(norm(enun) + '|' + (senal || ''));
  // Letra de la correcta: la menos usada hasta ahora (desempate por el propio enunciado, para que no siga un patrón)
  let c;
  if (previa) c = previa.correcta;
  else { const min = Math.min(...letras), cand = [0, 1, 2].filter((i) => letras[i] <= min + 1); let h = 7; for (const ch of enun) h = (h * 31 + ch.charCodeAt(0)) >>> 0; c = cand[h % cand.length]; }
  const op = [], pq = []; let k = 0; for (let i = 0; i < 3; i++) { if (i === c) { op.push(ok[0]); pq.push(''); } else { op.push(mal[k][0]); pq.push(mal[k][1]); k++; } }
  const cifras = [...new Set(pts.flatMap((p) => punto.get(p).cifras))].filter((x) => cifraEnTexto(norma.cifras[x].valor, ok[0] + ' ' + exp));
  const q = { id: '', bloque: n, subtema: p0.subtema, puntos: pts, enunciado: enun, opciones: op, correcta: c, explicacion: exp, porque_no: pq, norma: [...new Set(pts.map((p) => normaPunto(punto.get(p))))].slice(0, 3).join('; '), dificultad: dif, enfoque, trampa, senal, cifras };
  if (previa) { q.id = previa.id; Object.assign(previa, q); actualizadas.push(q.id); } else { q.id = `q${b}-${String(++banco.ultimo).padStart(4, '0')}`; banco.preguntas.push(q); porEnun.set(norm(enun) + '|' + (senal || ''), q); letras[c]++; nuevas.push(q.id); }
}
// Cobertura del bloque
const cub = new Map(); for (const q of banco.preguntas) for (const p of q.puntos) { if (!cub.has(p)) cub.set(p, new Set()); cub.get(p).add(q.enfoque + q.id); }
const mios = mapa.puntos.filter((p) => p.bloque === n && p.tipo !== 'senal');
const sin = mios.filter((p) => !cub.has(p.id)).map((p) => p.id.slice(4)), una = mios.filter((p) => p.doble && cub.has(p.id) && cub.get(p.id).size < 2).map((p) => p.id.slice(4));
console.log(`${path.basename(f)}: ${nuevas.length} nuevas, ${actualizadas.length} actualizadas. Bloque ${b}: ${banco.preguntas.length} preguntas, letras ${letras.join('/')}`);
console.log(`Puntos del bloque sin pregunta (${sin.length}): ${sin.join(' ')}`);
console.log(`Puntos dobles con una sola pregunta (${una.length}): ${una.join(' ')}`);
if (errores.length) { console.log(`ERRORES (${errores.length}), no se guarda nada:\n` + errores.slice(0, 60).join('\n')); process.exitCode = 1; } else if (!probar) escribir(dest, banco, true);
