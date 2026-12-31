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
- Un dato sin respaldo legible en las fuentes guardadas se retira del mapa, del temario y del banco. Pasó con los colores del estado de la circulación, que volvieron al leer la página original del Manual.
- `.nojekyll`: GitHub Pages sirve los ficheros tal cual.

## Alcance y exámenes oficiales (22/12/2026)
- **Los test de la DGT no se publican en esta web.** El aviso legal de dgt.es solo autoriza la reproducción para uso personal y privado. La app los lee de un archivo que cada persona carga en su dispositivo (`js/oficiales.js` describe el formato); ese archivo no se sube nunca al repositorio.
- **No se han podido obtener los test.** El 22/12/2026 su servidor (sedeapl.dgt.gob.es) no respondía. No se han usado copias de otras webs.
- **Reparto de los simulacros.** No hay reparto oficial publicado por temas. Con al menos 90 preguntas oficiales cargadas, los simulacros siguen el reparto contado en ellas; mientras tanto, usan el de la app, y la pantalla «Qué cae en el examen» lo dice.
- **Tres grupos.** Entra: estudio normal. Ampliación (`docs/alcance.json`, 214 puntos): encaja en las materias, pero es un detalle poco probable; queda fuera de test, simulacros y estadísticas salvo que se active en Ajustes. Fuera: 20 puntos ajenos al permiso B, borrados. La clasificación es criterio propio a partir del Anexo V, a falta de los test oficiales.
- **Vídeos de percepción del riesgo.** La DGT los anunció el 15/10/2025 para el último trimestre de ese año. No consta comunicación oficial de que se apliquen, así que el simulacro sigue sin vídeo y la app lo avisa.

## Exámenes de la DGT, ruta esencial y material de repaso (23/12/2026)
- **Preguntas de la DGT por otra vía.** El servidor de los test (sedeapl.dgt.gob.es) sigue sin responder. La DGT publica test de la prueba común en su revista «Tráfico y Seguridad Vial»: se han reunido 391 preguntas de los números 240 y 257 a 279 (2017-2026). Sustituye, solo para este archivo privado y por petición expresa, la regla de no usar la revista. Nada de ese texto ni de sus fotos está en el repositorio ni en la web: van en `privado/` (ignorado por git), para uso personal, y se cargan en cada dispositivo.
- **Agrupación en exámenes.** La revista publica test de 14, 15 o 50 preguntas. Se han agrupado en 13 exámenes de 30; el último repite 4 para completar. No son, por tanto, exámenes tal como se pusieron en un aula.
- **Preguntas desfasadas.** Se excluyen 5 que hoy no tienen ninguna opción correcta. En otras 4 la app enseña un aviso, porque la norma ha cambiado o la revista tiene una errata.
- **Reparto de los simulacros.** Usan el recuento por bloque de esas 391 preguntas (`docs/reparto-dgt.json`, solo números), con al menos una pregunta de cada bloque. Es una orientación: la DGT no publica el reparto real.
- **Contenido añadido.** Al comparar esas preguntas con el mapa faltaban 30 detalles: tienen ya su punto, su explicación y su pregunta de redacción propia.
- **Ruta esencial.** 920 puntos (`docs/esencial.json`): lo que preguntan esos test y lo básico de cada materia, según `docs/ESPECIFICACION-ESENCIAL.md`. Un apartado es esencial si tiene al menos 4 de esos puntos o el 40 % de los suyos. Lo demás no se borra: queda para después.
- **«Listo para examen».** Cinco últimos simulacros aptos y el 90 % de la ruta esencial dominada, en vez del 90 % de todo el mapa.
- **Repaso con calendario.** Al salir del banco de fallos, la pregunta vuelve a los 3, 7, 16, 35 y 75 días. Si se falla, vuelve al banco.
- **Dibujos.** Solo donde ayudan a entender la situación, sin revelar la respuesta.
- **Voz.** Usa las voces en español del propio dispositivo; no se envía nada a ningún servicio desde la app.
- **Test rápido (31/12/2026).** Cuatro preguntas nuevas y una del banco de fallos, la que lleva más tiempo sin salir. Sin fallos pendientes, las cinco son nuevas; cuando se acaban las nuevas, se completa con las acertadas hace más tiempo. Los demás test conservan su reparto (hasta un 30 % de falladas).
- **Señales dibujadas en el temario (31/12/2026).** Agentes, balizas, semáforos, marcas viales, matrículas y señales V llevan su dibujo al lado. Son dibujos propios, hechos a partir de las figuras del anexo I del RGC y del anexo XI del RGV publicadas en el BOE. Son esquemas: no guardan las medidas oficiales. El texto revisado no cambia, solo pasa de tabla o lista a dibujo con texto.
- **Botón de atrás (31/12/2026).** Con una ventana abierta, atrás la cierra. En un test o un examen sin terminar, atrás pregunta antes de salir. No se añaden pantallas falsas al historial, porque el navegador las salta o las borra cuando está lleno. Salir del examen lo deja en pausa.
- **Claridad del temario (31/12/2026).** Ningún apartado puede remitir a algo que no se ve: o se muestra ahí o lleva un enlace que se abre encima. El validador lo comprueba. Se revisaron las 982 preguntas cuyo apartado se parecía menos a la respuesta y se aclararon los apartados con huecos reales, sin cambiar ninguna cifra ni regla.
- **Frase marcada.** Al abrir el temario desde una pregunta se marca la parte que más comparte con la respuesta correcta y su explicación. Es un cálculo automático: si no hay una clara, no se marca nada.
- **«En 10 segundos» (31/12/2026).** Cada apartado empieza con un resumen de una a tres frases, redactado a partir de su propio texto. El validador rechaza cifras que no estén en el apartado. En cada bloque, «Repasar solo los resúmenes» los enseña seguidos.
- **Dibujos del temario.** Usan el mismo dibujante que las preguntas (`js/escenas.js`), pero aquí el pie sí da la regla. Se dibuja lo que se entiende mejor viéndolo; los apartados sobre conceptos o trámites siguen en texto.
- **Buscador.** Busca lo escrito y sus equivalentes (carnet = permiso, porros = cannabis). Una lista corta (`ETIQUETAS`) sube el apartado que contesta a las búsquedas más normales. Si nada tiene todas las palabras, lo dice y enseña lo más cercano.
- **Texto corregido.** El apartado de señales de uso específico en poblado decía que marcan el comienzo y el final del poblado; indican calles y lugares de interés, como dice el catálogo.
- **Revisión general (31/12/2026).** Se releyeron las 3.404 preguntas contra `fuentes/`: 17 corregidas (matices, enunciados ambiguos o explicaciones incompletas) y el dibujo de q05-0100. Se corrigieron la V-8 de la Unión Europea y la regla de puntos en accesos a ciudades del temario.
- **Dos ventanas abiertas.** Antes de guardar se compara lo que hay en el disco con lo último visto; si lo escribió otra ventana, se fusiona. «Borrar mi progreso» deja una marca (`borrado`) para que la otra ventana no lo resucite.
- **Tablas en el móvil.** Las anchas o de celdas largas se ven como fichas, una por fila. Las cortas siguen siendo tablas porque así se comparan mejor.
- **Importar.** Un acierto suelto en otro dispositivo no saca una pregunta del banco de fallos: hacen falta los dos aciertos de siempre.
