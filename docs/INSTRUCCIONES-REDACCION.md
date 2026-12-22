# Redacción del temario y de las preguntas de un bloque

Lee de `docs/ESPECIFICACION-CONTENIDO.md` los apartados 0, 5, 6, 8 y 9 (reglas, temario, preguntas y formatos compactos). Trabaja sobre el mapa, que ya está contrastado con las fuentes.

## Material
- Puntos del bloque: `node tools/ver_mapa.mjs N` (el `*` tras el tipo = `doble`). Es tu fuente principal: cada punto trae la regla completa y su artículo.
- Tablas disponibles: `node -e "const t=JSON.parse(require('fs').readFileSync('data/normativa.json')).tablas;for(const k in t)if(k.startsWith('bNN.'))console.log(k,t[k].titulo,JSON.stringify(t[k].columnas),t[k].filas.length+' filas')"`.
- Fuentes (`fuentes/*.md`, líneas en `fuentes/INDICE.md`): ve al artículo solo cuando el punto no te baste para explicar o para hacer un distractor seguro. Nada de memoria. Las líneas con `>` no están en vigor.
- Señales que puedes mostrar en el temario con `[senales …]`: códigos del Anexo I vigente (R-1, R-2, P-25…), solo si estás seguro del código porque sale en las fuentes.

## Temario → `_trabajo/temario/bNN.txt`
- Explica todos los puntos, desde cero, tuteando, con frases cortas. No copies el texto de los puntos: ordénalos en una explicación. Une los que van juntos. Sin relleno ni introducciones vacías.
- Entre 3 y 12 puntos por apartado; cada punto en un único apartado, con su contenido y sus cifras.
- Al menos un ejemplo (`>`) cada dos apartados y una trampa (`!`) donde haya algo que se confunde. Tablas del bloque: todas colocadas en algún apartado.
- Esquemas: `[esquema nombre: descripción]` solo donde un dibujo ayude de verdad (dos a cuatro por bloque como mucho), con una descripción precisa de lo que debe verse.
- Comprueba: `node tools/importar_temario.mjs N` hasta que no falte ni se repita ningún punto y no haya errores.

## Preguntas → `_trabajo/preguntas/bNN-parteK.txt` (unas 60 a 80 por fichero)
- Cada punto con al menos una; los `doble`, con dos de enfoque distinto (una `d` y otra `s`). Una pregunta puede cubrir dos o tres puntos si de verdad los pone a prueba: así no se infla el banco. Tampoco repitas la misma pregunta con otras palabras.
- Distractores: el error típico, la cifra próxima, la regla del caso vecino. Verosímiles y claramente falsos según la norma. Si un distractor pudiera defenderse, cámbialo.
- Las tres opciones de longitud parecida. La correcta no puede ser la más larga por sistema: recorta matices en la correcta o añádelos en las falsas.
- El enunciado contiene todos los datos para que solo una opción sea cierta (tipo de vía, vehículo, poblado o no, si hay señales).
- Explicación de una o dos frases con el porqué; motivo de fallo de cada falsa en una frase concreta (no «es incorrecto»).
- Etiqueta la trampa cuando la haya. Reparte dificultades.
- Comprueba con `node tools/importar_preguntas.mjs fichero --probar` y, sin errores, impórtalo sin `--probar`. Al terminar no puede quedar ningún punto sin pregunta ni doble con una sola.

## Gasto
Escribe cada fichero de una vez. No releas lo que has escrito ni hagas scripts de análisis. No lances subagentes. Python: `python -I -X utf8`.
Mensaje final: apartados, preguntas, esquemas pedidos y dudas de contenido, en 5 líneas o menos.

## Avisos de contenido (no convertir en pregunta: las fuentes no coinciden)
- Si la señal V-1 necesita autorización; puntos y horas del curso de recuperación parcial; cuantías del seguro de VMP; si hay obligación tajante de llevar el justificante del seguro; presión de neumáticos cada 15 días o cada mes; temperatura del aire acondicionado; cambio de neumáticos por años o kilómetros.
- Todo punto con `nota` en `_trabajo/mapa/bNN.json` que avise de una contradicción: explícalo en el temario con la solución vigente, pero no preguntes el caso dudoso.
- El bloqueo de la intersección lo pregunta b06; b03 solo pregunta el significado de la luz.
- `node tools/fusionar_mapa.mjs` ya se ha ejecutado: no lo ejecutes tú.
