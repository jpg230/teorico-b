// Auditoría a ciegas.
//   node tools/auditoria.mjs exportar N            → _trabajo/auditoria/bNN-ciego.txt (enunciado y opciones, sin respuesta, explicación ni artículo)
//   node tools/auditoria.mjs comparar N            → lee bNN-respuestas.txt (líneas «0001 A LSV 63.1») y escribe bNN-discrepancias.txt
//   node tools/auditoria.mjs corregir fichero.json → {"editar":{"q06-0001":{campo:valor}},"eliminar":{"q06-0002":"motivo"}}  (en `correcta` se usa 0, 1 o 2)
import fs from 'node:fs';
import { nn, leer, escribir } from './lib.mjs';
const [, , que, arg, solo] = process.argv; fs.mkdirSync('_trabajo/auditoria', { recursive: true });
const D = '_trabajo/auditoria/';
if (que === 'exportar') {
  const b = nn(Number(arg)), qs = leer(`data/preguntas/b${b}.json`).preguntas.filter((q) => !(solo === '--sin-senales' && q.puntos[0].startsWith('ps-')));
  fs.writeFileSync(`${D}b${b}-ciego.txt`, qs.map((q) => `${q.id.slice(4)}${q.senal ? ` [señal ${q.senal}]` : ''} ${q.enunciado}\nA ${q.opciones[0]}\nB ${q.opciones[1]}\nC ${q.opciones[2]}`).join('\n'));
  console.log(`${qs.length} preguntas en ${D}b${b}-ciego.txt`);
} else if (que === 'comparar') {
  const b = nn(Number(arg)), qs = new Map(leer(`data/preguntas/b${b}.json`).preguntas.map((q) => [q.id.slice(4), q]));
  const r = new Map(); for (const l of fs.readFileSync(`${D}b${b}-respuestas.txt`, 'utf8').split(/\r?\n/)) { const m = l.match(/^(\d{4})\s+([ABC?])\s*(.*)$/); if (m) r.set(m[1], [m[2], m[3]]); }
  const ciego = new Set([...fs.readFileSync(`${D}b${b}-ciego.txt`, 'utf8').matchAll(/^(\d{4}) /gm)].map((m) => m[1]));
  const out = []; let ok = 0;
  for (const k of ciego) { const q = qs.get(k), x = r.get(k); if (!x) { out.push(`${k} SIN RESPONDER`); continue; } const c = 'ABC'[q.correcta]; if (x[0] === c && !/\?/.test(x[1])) { ok++; continue; } out.push(`${q.id} ${q.enunciado}\n  A ${q.opciones[0]}\n  B ${q.opciones[1]}\n  C ${q.opciones[2]}\n  clave ${c} (${q.norma}) · auditor ${x[0]} (${x[1]})\n  puntos ${q.puntos.join(',')} · ${q.explicacion}`); }
  fs.writeFileSync(`${D}b${b}-discrepancias.txt`, out.join('\n\n')); console.log(`coinciden ${ok} de ${ciego.size}; ${out.length} por revisar en ${D}b${b}-discrepancias.txt`);
} else if (que === 'corregir') {
  const c = leer(arg), porB = {}; for (const id of [...Object.keys(c.editar || {}), ...Object.keys(c.eliminar || {})]) (porB[id.slice(1, 3)] ||= []).push(id);
  for (const b in porB) {
    const f = `data/preguntas/b${b}.json`, d = leer(f);
    for (const id of porB[b]) {
      const i = d.preguntas.findIndex((q) => q.id === id); if (i < 0) { console.log('no existe', id); process.exitCode = 1; continue; }
      if (c.eliminar?.[id]) d.preguntas.splice(i, 1); else for (const [k, v] of Object.entries(c.editar[id])) { if (!(k in d.preguntas[i])) { console.log('campo desconocido', id, k); process.exitCode = 1; } else d.preguntas[i][k] = v; }
    }
    escribir(f, d, true);
  }
  const reg = `${D}registro.jsonl`; fs.appendFileSync(reg, JSON.stringify(c) + '\n');
  console.log(`editadas ${Object.keys(c.editar || {}).length}, eliminadas ${Object.keys(c.eliminar || {}).length}`);
}
