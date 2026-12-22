# PROGRESO

Última actualización: 22/12/2026 (Opus 5.6). Parado al 39 % de la ventana de 5 horas, por el tope del 40 % que puso el usuario.
Al retomar: leer este fichero, `DECISIONES.md` y `docs/*.md`.

## Hecho
- App, mapa (2.595 puntos), temario (372 apartados), 3.391 preguntas, 457 señales y 36 esquemas. Validador a cero; prueba automática correcta a 380 y 1280 px.
- Publicada: https://jpg230.github.io/teorico-b/
- Auditados los bloques 1, 2, 4, 5, 6, 8 y 10.

## Pendiente, en orden
1. Auditar los bloques 3, 7 y 9 (`docs/INSTRUCCIONES-AUDITORIA.md`; ficheros ciegos en `_trabajo/auditoria/`). En el 9 se cortó a medias: repetir la exportación.
2. Revisar por muestreo las 457 preguntas de señales, generadas por `tools/preguntas_senales.mjs`.
3. Pasada de cobertura que confirme 0 en 2, 3, 4, 7, 8, 9 y 10 (`COBERTURA.md`).
4. Desde el 22/01/2027: quitar el aviso de los VMP sin certificar (b02 y b07).

## Para publicar una versión
`node tools/fusionar_mapa.mjs` (si cambió el mapa), `importar_temario N`, `novedades`, `validar`, `construir`, `probar . _trabajo/capturas 380` y `1280`, commit y push.
