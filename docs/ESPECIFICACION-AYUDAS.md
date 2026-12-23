# Resúmenes, cifras y comparador

Redacción propia, frases cortas, tuteo, español de España, tildes correctas. Nada de memoria: cada dato sale de `data/temario/bNN.json`, `data/mapa-contenidos.json` y `data/normativa.json`, que ya están auditados. Si algo no está ahí, no se pone. Negrita con `**`. Nada de puntos de `docs/alcance.json` (ampliación).

## `data/resumenes.json` — una página por bloque, para la víspera
`{"resumenes":{"1":{"bloques":[…],"puntos":["p01-…"]}, … "10":{…}}}`. `bloques` usa los tipos del temario: `{"t":"h","x":""}`, `{"t":"p","x":""}`, `{"t":"lista","items":[""]}`, `{"t":"tablalibre","titulo":"","cab":[""],"filas":[[""]]}`, `{"t":"tabla","ref":"clave de normativa.tablas"}`, `{"t":"trampa","x":""}`, `{"t":"senales","ids":["R-1"]}`.
Entre 250 y 400 palabras por bloque (el 3, 5, 6 y 7, hasta 500). Orden: lo imprescindible, las cifras y de 3 a 6 trampas. Lo que cae, no un índice: «Con visibilidad menor de 50 m, máximo 50 km/h», no «Velocidad con poca visibilidad». `puntos`: los ids del mapa que respaldan lo escrito.

## `data/cifras.json` — entrenador de cifras
`{"grupos":[{"id":"velocidad","titulo":"Velocidad"}],"cifras":[{"id":"c001","g":"velocidad","q":"Turismo en autopista o autovía: velocidad máxima","clave":"…","u":"km/h","mal":[100,130],"nota":"opcional, una frase","p":"p04-…"}]}`
- `clave`: clave de `normativa.json` → `cifras`; el valor lo toma la app de ahí, nunca se escribe. `u`: unidad tal como se lee. `mal`: dos valores falsos verosímiles, del mismo formato que el valor (si es texto, texto), distintos entre sí y del bueno, y que no sean correctos en otra lectura de la pregunta.
- La pregunta se entiende sola y dice el supuesto (vehículo, vía, conductor).
- Entre 110 y 150 cifras: solo las que caen (velocidad, alcohol, puntos y multas principales, distancias, plazos y edades, masas y medidas, primeros auxilios). Grupos de 10 a 30.

## `data/comparador.json` — lo que se confunde
`{"pares":[{"id":"parada-estacionamiento","titulo":"Detención, parada y estacionamiento","g":"Maniobras","cols":[{"n":"Detención"},{"n":"Parada"},{"n":"Estacionamiento"}],"filas":[["Por qué","…","…","…"]],"truco":"Una frase para no confundirlos","p":["p05-…"]}]}`
- De dos a cuatro columnas. Una columna puede llevar `"senal":"R-1"` (código del catálogo): se dibuja. De 2 a 5 filas; celdas de menos de 12 palabras; cada fila empieza por el aspecto que se compara.
- Entre 28 y 40 comparaciones. Grupos: Señales, Maniobras, Prioridad, Velocidad, Conductor, Vehículo, Accidentes. Al menos 14 de señales que se parecen de verdad (R-1/R-2, R-3/R-4, R-5/R-6, P-1 y variantes, R-100/R-101, R-307/R-308, S-7/R-301, S-13/P-20a, etc.; comprueba nombre y significado en `data/senales.json`).

## Comprobación
Al terminar, un script propio en `_trabajo/` comprueba que los JSON se leen, que existen claves, tablas, señales y puntos, y que `mal` no contiene el valor bueno. Después relee cada dato contra el temario.
