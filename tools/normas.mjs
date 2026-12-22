// Genera NORMATIVA.md y la lista de normas de data/normativa.json a partir de las cabeceras de /fuentes.
// La fecha de última modificación es la publicación de la última norma que cambió alguno de los preceptos consolidados.
import fs from 'node:fs';
import { leer, existe, escribir, VERIFICADA } from './lib.mjs';
const N = [['LSV', 'Ley sobre Tráfico, Circulación de Vehículos a Motor y Seguridad Vial (RDL 6/2015)'], ['RGC', 'Reglamento General de Circulación (RD 1428/2003), con su Anexo I'], ['RGCOND', 'Reglamento General de Conductores (RD 818/2009)'], ['RGV', 'Reglamento General de Vehículos (RD 2822/1998)'], ['ITV', 'Inspección técnica de vehículos (RD 920/2017)'], ['LRCSCVM', 'Ley sobre responsabilidad civil y seguro en la circulación de vehículos a motor (RDL 8/2004)'], ['RSO', 'Reglamento del seguro obligatorio (RD 1507/2008)'], ['AUXILIO', 'Servicios de auxilio en las vías públicas (RD 159/2021)'], ['ZBE', 'Zonas de bajas emisiones (RD 1052/2022)'], ['CP', 'Código Penal (LO 10/1995), delitos contra la seguridad vial']];
const f = (s) => `${s.slice(6, 8)}/${s.slice(4, 6)}/${s.slice(0, 4)}`;
const normas = N.map(([ab, titulo]) => {
  const t = fs.readFileSync(`fuentes/${ab}.md`, 'utf8'), id = t.match(/BOE-A-\d+-\d+/)[0];
  let u = ['', '']; for (const m of t.matchAll(/versión de (BOE-A-\d+-\d+) \(publicada (\d{8})/g)) if (m[2] > u[1]) u = [m[1], m[2]];
  return { abrev: ab, titulo, id, url: `https://www.boe.es/buscar/act.php?id=${id}`, consulta: VERIFICADA, ultimaModificacion: f(u[1]), modificadaPor: u[0] };
});
escribir('_trabajo/normas.json', normas.map(({ abrev, titulo, url, ultimaModificacion }) => ({ abrev, titulo, url, ultimaModificacion })));
if (existe('data/normativa.json')) { const d = leer('data/normativa.json'); d.normas = leer('_trabajo/normas.json'); escribir('data/normativa.json', d); }
const dia = f(VERIFICADA.replace(/-/g, ''));
fs.writeFileSync('NORMATIVA.md', `# Normativa utilizada

Textos consolidados descargados de boe.es (datos abiertos) el **${dia}**. «Última modificación» es la fecha de publicación de la última norma que cambió alguno de los preceptos descargados.

| Abrev. | Norma | Texto consolidado | Consulta | Última modificación |
|---|---|---|---|---|
${normas.map((n) => `| ${n.abrev} | ${n.titulo} | [${n.id}](${n.url}) | ${dia} | ${n.ultimaModificacion} ([${n.modificadaPor}](https://www.boe.es/buscar/doc.php?id=${n.modificadaPor})) |`).join('\n')}

## Reformas recientes comprobadas

| Norma | Qué cambia | En vigor |
|---|---|---|
| [Ley 18/2021](https://www.boe.es/buscar/doc.php?id=BOE-A-2021-21006) | Permiso por puntos, móvil en la mano, supresión del margen de 20 km/h para adelantar | 21/03/2022 |
| [RD 465/2025](https://www.boe.es/buscar/doc.php?id=BOE-A-2025-12199) | Nuevo catálogo de señales (Anexo I del RGC) y arts. 131 a 150 | 01/07/2025 |
| RD 1030/2022 y RD 159/2021 | Baliza V-16 conectada como única señalización válida del vehículo inmovilizado | 01/01/2026 |
| [RD 450/2026](https://www.boe.es/buscar/doc.php?id=BOE-A-2026-12035) | Retoques del RGC (arts. 37, 39 y 139 y Anexo II) | 06/06/2026 |
| [RD 518/2026](https://www.boe.es/buscar/doc.php?id=BOE-A-2026-13889) | Protección de usuarios vulnerables: adelantamiento, carril de emergencia, casco, ciclistas, VMP, zonas urbanas | 01/10/2026, con plazos transitorios |

## Anunciado y no publicado

A ${dia} no consta publicada en el BOE la rebaja de la tasa máxima de alcohol a 0,2 g/l para todos los conductores. No entra en las preguntas; en el temario figura como «en tramitación, no vigente».

## Material no normativo

Material divulgativo publicado por la DGT en www.dgt.es (Manual del permiso B, guía de conducción segura y eficiente, unidad sobre cómo actuar en un accidente y páginas de «Muévete con seguridad»). Cuando contradice al BOE, manda el BOE. El ${dia} varias páginas de www.dgt.es devolvían contenido ajeno (publicidad de apuestas); para esas se usó la copia archivada en web.archive.org.
`);
console.log(normas.map((n) => `${n.abrev} ${n.ultimaModificacion} ${n.modificadaPor}`).join('\n'));
