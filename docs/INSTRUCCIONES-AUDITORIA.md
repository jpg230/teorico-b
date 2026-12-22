# Auditoría independiente de un bloque (N, con dos cifras NN)

La hace quien no ha escrito ese contenido. Las respuestas salen de `fuentes/` (índice de artículos en `fuentes/INDICE.md`), nunca de memoria. Las líneas que empiezan por `>` en las normas son texto anterior o notas: no vigentes. Python: `python -I -X utf8`. No lances subagentes.

## 1. A ciegas
1. **No abras** `data/preguntas/`, `_trabajo/preguntas/`, `data/temario/`, `_trabajo/temario/` ni `data/mapa-contenidos.json` hasta terminar este apartado.
2. Lee de una vez los artículos del bloque (los que te indique el encargo) y después `_trabajo/auditoria/bNN-ciego.txt` entero.
3. Escribe `_trabajo/auditoria/bNN-respuestas.txt`: una línea por pregunta, `0001 A RGC 58.2`. Si dudas entre dos opciones, si más de una es defendible o si ninguna lo es, escribe `0001 A ? motivo breve`. Busca en `fuentes/` lo que no hayas leído; no respondas por intuición.
4. `node tools/auditoria.mjs comparar N` y lee `bNN-discrepancias.txt`.

## 2. Resolver
Cada discrepancia o duda se resuelve con el texto legal. Prepara `_trabajo/auditoria/bNN-cambios.json` (`{"editar":{"qNN-0001":{"campo":valor}},"eliminar":{"qNN-0002":"motivo"}}`) y aplícalo con `node tools/auditoria.mjs corregir _trabajo/auditoria/bNN-cambios.json`.
- Mejor corregir que eliminar: enunciado ambiguo, opción falsa que también es cierta, clave equivocada, artículo mal citado. Campos: enunciado, opciones, correcta (0, 1, 2), explicacion, porque_no (vacío en la correcta), norma, dificultad.
- Si no se puede salvar, elimínala y escribe otra para ese punto en `_trabajo/preguntas/bNN-auditoria.txt` (formato: apartado 9 de `docs/ESPECIFICACION-CONTENIDO.md`) e impórtala con `node tools/importar_preguntas.mjs`. Ningún punto puede quedar sin pregunta ni un punto doble con una sola.

## 3. Explicaciones y temario
1. Con las claves ya confirmadas, lee una vez las explicaciones y los `porque_no` (`node tools/leer_bloque.mjs preguntas N`) y corrige lo que no se ajuste a la norma. No retoques estilo.
2. Lee el temario (`node tools/leer_bloque.mjs temario N`) y contrasta cada cifra y cada regla con su artículo. Los errores se corrigen en `_trabajo/temario/bNN.txt` y se reimporta con `node tools/importar_temario.mjs N`.

## 4. Informe
`_trabajo/auditoria/bNN-informe.md`: preguntas auditadas, coincidentes a la primera, corregidas (id y motivo en una línea), eliminadas (id, motivo y sustituta) y correcciones del temario. Mensaje final de 5 a 8 líneas con esos números y las dudas que queden.
Escribe solo en `_trabajo/auditoria/bNN-*`, `_trabajo/preguntas/bNN-auditoria.txt` y `_trabajo/temario/bNN.txt`.
