# DECISIONES

Decisiones tomadas sin consultar, con su motivo.

1. **Fuentes en formato de datos abiertos del BOE.** Los textos consolidados se descargan de la API de legislación consolidada de boe.es (XML) y se convierten a texto por artículo con `tools/fuentes_a_texto.py`, tomando la versión vigente de cada bloque y descartando los bloques caducados. Así cada artículo conserva la norma y la fecha de su última redacción.
2. **Normas añadidas a las cuatro pedidas.** Para cubrir materias del Anexo V que no están en ellas se han descargado también: RD 920/2017 (ITV), RDL 8/2004 y RD 1507/2008 (seguro obligatorio), RD 159/2021 (auxilio en vías públicas, V-16), RD 1052/2022 (zonas de bajas emisiones) y los artículos del Código Penal sobre seguridad vial.
3. **El permiso B solo tiene prueba común.** Según el Anexo V.A del Reglamento General de Conductores, el permiso B no tiene prueba de conocimientos específicos; el esqueleto del mapa son las 16 materias del Anexo V.B.1.
4. **Formato del examen.** Se aplica 30 preguntas, 30 minutos y 3 fallos como máximo (Anexo VI.B RGCOND: mínimo 30 preguntas, 1 minuto por pregunta, errores no superiores al 10 %; la DGT confirma 30 preguntas con 3 opciones). La DGT ha anunciado una pregunta con vídeo de percepción del riesgo que amplía el tiempo; la app no incluye vídeos.
5. **Material DGT para lo no normativo.** La sede electrónica de la DGT (manuales del curso de profesores de formación vial) no respondía el 22/12/2026. Se usa el material publicado en www.dgt.es: páginas de "Muévete con seguridad", el Manual del Permiso B en lectura fácil (dic. 2023), la guía de conducción segura y eficiente de turismos, la unidad "Saber actuar en caso de accidente", el manual básico de rescate y el argumentario de condiciones del vehículo. Las reglas y cifras de ese material anterior a las reformas se contrastan siempre con el BOE.
6. **Opciones sin barajar.** Las opciones A, B y C se muestran siempre en el mismo orden, como en el examen, y el reparto equilibrado de la letra correcta se garantiza en los datos.
7. **Explicación estructurada.** Cada pregunta lleva `explicacion` (por qué la correcta lo es) y `porque_no` (por qué falla cada una de las otras dos), para que el validador pueda comprobar que están las tres partes.
8. **Enlace pregunta-temario por puntos.** La pregunta no guarda el apartado del temario: se deduce de los puntos del mapa que cubre, porque cada punto pertenece a un único apartado.
9. **Preguntas sin responder en el simulacro.** Cuentan como fallo del examen, pero no entran en el banco de fallos: no se sabe si la persona la habría acertado.
10. **Reloj del simulacro.** Si la app queda suspendida (pantalla apagada, pestaña dormida), ese tiempo no corre; al volver, el simulacro sigue donde estaba.
11. **`/data` es la fuente única tras la fusión.** `_trabajo/` contiene los borradores por bloque y no se publica.
12. **Poda del mapa.** La primera extracción dio 3.713 puntos, con muchos fragmentos de una misma idea y divulgación no examinable. Se han fundido o quitado, siempre con informe por bloque, conservando todo lo normativo que afecta a quien se examina del permiso B.
13. **Una entrada por código de señal.** Si el catálogo enseña varios ejemplos de un mismo código (p. ej. R-301 con distintas cifras), se dibuja uno representativo.
14. **Web de la DGT con contenido ajeno.** El 22/12/2026 unas 56 páginas de www.dgt.es devolvían publicidad de apuestas. Se sustituyeron por su copia de web.archive.org y se descartaron las irrecuperables.
15. **Letra de la correcta.** La asigna la herramienta de importación, para que el reparto entre A, B y C sea equilibrado y no siga el orden de quien redacta.

## Cierre del 22/12/2026
- Se cambió a Opus 5.6 y se paró cerca del 40 % de la ventana de uso, por orden del usuario. Las auditorías de los bloques 1, 5, 8, 9 y 10 las hizo Sonnet para gastar menos; las de 2 y 4, Opus.
- Las señales de orientación (dificultad 3) salen poco en los simulacros, para que no desplacen al resto.
- Un dato sin respaldo legible en las fuentes guardadas se retira del mapa, del temario y del banco: colores del estado de la circulación y anulación del ISA.
- `.nojekyll`: GitHub Pages sirve los ficheros tal cual.
