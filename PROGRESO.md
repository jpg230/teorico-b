# PROGRESO

Última actualización: 22/12/2026 (Opus 5.6).
Al retomar: leer este fichero, `DECISIONES.md` y `docs/*.md`.

## Hecho
- App, mapa (2.579 puntos), temario (372 apartados), 3.374 preguntas, 457 señales y 36 esquemas. Validador a cero.
- Publicada: https://jpg230.github.io/teorico-b/
- Auditados los diez bloques y las 457 preguntas de señales (`AUDITORIA.md`). Pasada final de cobertura en todos (`COBERTURA.md`).
- Alcance revisado en tres grupos, sección «Exámenes DGT» y pantalla «Qué cae en el examen».

## Pendiente
1. Conseguir los test oficiales de https://sedeapl.dgt.gob.es/WEB_EXAM_AUTO/ cuando el servidor responda y preparar el archivo de uso privado (`_trabajo/`, nunca en git). Con ellos: contar qué cae, revisar `docs/alcance.json` y añadir lo que falte.
2. Vigilar si la DGT confirma los vídeos de percepción del riesgo.
3. Desde el 22/01/2027: quitar el aviso de los VMP sin certificar (b02 y b07).
4. Dudas menores: q02-0246 (seguro del VMP) y q05-0242 (cita de la señal R-307).

## Para publicar una versión
`node tools/fusionar_mapa.mjs` (si cambió el mapa), `importar_temario N`, `novedades`, `validar`, `construir`, `probar . _trabajo/capturas 380` y `1280`, commit y push.
