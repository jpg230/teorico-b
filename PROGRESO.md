# PROGRESO

Última actualización: 24/12/2026 (Opus 5.6).
Al retomar: leer este fichero, `DECISIONES.md` y `docs/*.md`.

## Hecho
- App, mapa (2.609 puntos), temario (380 apartados), 3.404 preguntas, 457 señales, 36 esquemas y 259 dibujos de situación. Validador a cero.
- Publicada: https://jpg230.github.io/teorico-b/
- Auditados los diez bloques y las preguntas de señales (`AUDITORIA.md`). Cobertura cerrada (`COBERTURA.md`).
- 13 exámenes con preguntas de la DGT en `privado/examenes-oficiales-dgt.json` (nunca en git). Se regenera con `node _trabajo/oficiales/empaquetar.mjs`.
- Revisión general del 31/12/2026: 17 preguntas, unos 20 fallos de código y accesibilidad de todas las pantallas (detalle en DECISIONES.md).
- «En 10 segundos»: resumen de cada apartado (`breve`), señales junto a su texto, 34 dibujos de situación (`escena`) y 12 esquemas nuevos, buscador con sinónimos (`js/buscador.js`).
- Enlaces entre apartados (`[[t06-11|texto]]`), pasos numerados y frase marcada al abrir el temario desde una pregunta (`js/pista.js`).
- 142 señales dibujadas junto a su explicación en el temario (`data/laminas.json`, se regenera con `node tools/laminas.mjs`).
- El botón de atrás del móvil cierra la ventana abierta y pregunta antes de salir de un test o de un examen (`js/ui.js`).
- 20 tablas esenciales con modo «tapar» (`data/esenciales.json`, `js/views/esenciales.js`).
- Ruta esencial, repaso con calendario, resúmenes, entrenador de cifras, comparador y lectura en voz alta.

## Pendiente
1. Si https://sedeapl.dgt.gob.es/WEB_EXAM_AUTO/ vuelve a responder, ampliar el archivo privado con sus test.
2. Vigilar si la DGT confirma los vídeos de percepción del riesgo.
3. Desde el 22/01/2027: quitar el aviso de los VMP sin certificar (b02 y b07).
4. Dudas menores: q02-0246 (seguro del VMP) y q05-0242 (cita de la señal R-307).
5. Ideas no hechas: tamaño de letra ajustable y reto con otra persona por código.

## Para publicar una versión
`node tools/fusionar_mapa.mjs` (si cambió el mapa), `novedades`, `construir`, `validar`, `probar . _trabajo/capturas 380` y `1280` a la vez, `node _trabajo/oficiales/probar_paquete.mjs 380` y `1280`, commit y push.
