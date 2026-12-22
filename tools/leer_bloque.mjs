// Vista compacta para revisar: node tools/leer_bloque.mjs preguntas|temario N
import fs from 'node:fs';
import { nn, leer } from './lib.mjs';
const [, , que, n] = process.argv, b = nn(Number(n));
if (que === 'temario') { for (const f of fs.readdirSync('_trabajo/temario').filter((x) => x.startsWith('b' + b) && !x.includes('senales'))) console.log(fs.readFileSync('_trabajo/temario/' + f, 'utf8')); }
else for (const q of leer(`data/preguntas/b${b}.json`).preguntas.filter((q) => !q.puntos[0].startsWith('ps-'))) console.log(`${q.id.slice(4)} ${q.enunciado}\n+ ${q.opciones[q.correcta]}\n${[0, 1, 2].filter((i) => i !== q.correcta).map((i) => `- ${q.opciones[i]} :: ${q.porque_no[i]}`).join('\n')}\n= ${q.explicacion} {${q.norma}}`);
