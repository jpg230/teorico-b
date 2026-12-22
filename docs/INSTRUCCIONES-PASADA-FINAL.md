# Pasada final de cobertura (alcance ya recortado)

Eres un revisor que no ha redactado el bloque. Vuelve a leer sus fuentes y busca detalles **que puedan caer en el examen del permiso B** y no estén en el mapa. Lee solo:
- el apartado 2 de `docs/ESPECIFICACION-CONTENIDO.md` (qué fuentes tocan a cada bloque) y `fuentes/INDICE.md`;
- los criterios de `docs/INSTRUCCIONES-ALCANCE.md`: lo que sea A o F **no se propone**;
- `node tools/ver_mapa.mjs N` y los artículos del bloque, enteros. Las líneas de las fuentes que empiezan por `>` no están vigentes.

También avisa si un punto existente contradice la norma vigente. No propongas matices de un punto que ya está, ni nada que esté en otro bloque (compruébalo con una búsqueda en `data/mapa-contenidos.json`).

Salida (no toques ningún otro fichero): `_trabajo/cobertura/bNN-final.json`
```
{"recorrido":"artículos leídos, en una línea",
 "faltan":[{"subtema":"bNN-sMM","tipo":"regla|excepcion|cifra|definicion|prohibicion|obligacion|prioridad","texto":"una frase propia","norma":"LSV","articulo":"art. X",
   "apartado":"tNN-MM (el del temario donde encaja)","temario":"frase o viñeta para añadirle",
   "preguntas":[{"enunciado":"","opciones":["","",""],"correcta":0,"explicacion":"","porque_no":["","",""],"norma":"LSV art. X","dificultad":2,"enfoque":"directa|situacion"}]}],
 "errores":[{"id":"pNN-NNN","dice":"","norma_dice":"","articulo":""}]}
```
Cifras, excepciones y parejas que se confunden llevan 2 preguntas (una directa y una de situación); lo demás, 1. Opciones de longitud parecida, sin «todas» ni «ninguna», y `porque_no` vacío en la correcta. Si no falta nada, `faltan` va vacío: es un resultado válido, no lo rellenes.
