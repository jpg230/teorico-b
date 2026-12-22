// Vista compacta del mapa de un bloque, para revisarlo sin leer el JSON entero.
// Uso: node tools/ver_mapa.mjs N [subtema]     p. ej. node tools/ver_mapa.mjs 8 b08-s03
// Línea: id tipo[*] texto {norma art} [cifras]     (* = doble)
import fs from 'node:fs';
const n = String(process.argv[2]).padStart(2, '0'), solo = process.argv[3];
const m = JSON.parse(fs.readFileSync(`_trabajo/mapa/b${n}.json`, 'utf8'));
for (const s of m.subtemas) {
  if (solo && s.id !== solo) continue;
  const ps = m.puntos.filter((p) => p.subtema === s.id);
  console.log(`\n## ${s.id} ${s.titulo} (${ps.length})`);
  for (const p of ps) console.log(`${p.id.slice(4)} ${p.tipo}${p.doble ? '*' : ''} ${p.texto} {${p.norma} ${p.articulo.replace('MANUAL-PERMISO-B-DGT-2023.txt', 'Manual')}}${p.cifras.length ? ' [' + p.cifras.map((c) => c.slice(4)).join(',') + ']' : ''}`);
}
