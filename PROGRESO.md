# PROGRESO

Última actualización: 22/12/2026, 17:10 (Opus 5.6). **Tope de consumo pedido por el usuario: parar al llegar al 40 % de la ventana de 5 horas** y dejar todo guardado.
Al retomar: leer este fichero, `DECISIONES.md`, `docs/*.md` y `_trabajo/cobertura/notas-coordinacion.md`.

## Hecho
- Fuentes, `NORMATIVA.md`, especificaciones en `docs/`, app completa y probada con datos simulados.
- Mapa podado de los 10 bloques, con cobertura cerrada (0 añadidos) en b01, b05 y b06.
- Señales: peligro, prioridad, prohibición, restricción, obligación, fin, indicación, carriles, servicio y paneles.
- Temario escrito de b02 a b10. Bloque 6 completo (168 preguntas).

## En marcha
- Preguntas de b02, b03, b04, b05, b07, b08, b09 y b10 (`_trabajo/preguntas/bNN-parteK.txt`; lo importado está en `data/preguntas/`).
- Temario y preguntas de b01; señales de orientación (S-200 a S-700); esquemas (`data/esquemas.json`); auditoría de b06.

## Pendiente, en orden
1. `node tools/fusionar_mapa.mjs`; revisar opciones de las señales de orientación en `docs/senales-distractores.json`; `node tools/preguntas_senales.mjs`; importar `_trabajo/preguntas/b03-senales.txt` y `importar_temario 3`.
2. Auditoría de cada bloque según `docs/INSTRUCCIONES-AUDITORIA.md` → `AUDITORIA.md`.
3. `node tools/novedades.mjs`, `node tools/validar.mjs --todo`, `node tools/construir.mjs`, `node tools/probar.mjs . _trabajo/capturas 380` y `1280`.
4. Pasada final de cobertura de b02, b03, b04, b07, b08, b09 y b10 (la última que se hizo añadió algún punto) → `COBERTURA.md`.
5. Publicar en GitHub Pages (`teorico-b`, público) e informe final.
