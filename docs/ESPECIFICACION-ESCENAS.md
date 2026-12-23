# Dibujos de situación (`data/escenas.json`)

`js/escenas.js` dibuja, vista desde arriba, la situación que describe una pregunta. Formato: `{"escenas":{"q06-0012":{…escena…}}}`. Una escena es un objeto con `via` y sus datos. Todo lo opcional se omite.

## Regla de oro
El dibujo muestra **solo lo que ya dice el enunciado** y nunca la respuesta. Si la pregunta es «¿quién pasa primero?», se dibujan los vehículos con sus intenciones; si es «¿puedes cambiar de sentido aquí?», se dibujan la vía y su línea, sin tachar nada. Si es «¿dónde te colocas?» o «¿a qué lado?», no se dibuja la colocación (o no se pone dibujo). Tampoco se añade nada que cambie el caso: un segundo coche, una señal, una línea continua o un arcén de los que el enunciado no habla.

Se dibuja cuando **ayuda a entender la situación**: cruces, glorietas, adelantamientos, cambios de carril, incorporaciones, estrechamientos, pasos de peatones, líneas, quién ve a quién. No se dibuja si la pregunta es de una cifra, un documento, un concepto o una distancia que el dibujo no aclara.

## Vehículos (`v`: lista)
`t`: coche (por defecto), furgoneta, camion, bus, moto, bici, vmp, tractor, ambulancia, policia, bomberos, tranvia, remolque (coche con remolque), peaton, animal, obras, obstaculo.
`tu:1` = quien contesta (azul, con la etiqueta TÚ). `e:"A"` = etiqueta de hasta 6 letras. `color`: azul, rojo, verde, amarillo, blanco, gris, naranja, negro. `luz`: izq, der, emergencia, freno.

## `via:"cruce"` (cruce o T)
- `brazos`: "NSEO" por defecto; para una T, p. ej. "SEO". `carriles`: por sentido, 1 o 2. `eje`: "continua". `fuera:1`: fuera de poblado (hierba). `rejilla:1`: cuadrícula amarilla. `agente:1`. `pasos`: brazos con paso de peatones, p. ej. "NO".
- `senales`: {"S":"R-2"}: señal que ve quien entra por ese brazo (código del catálogo). `semaforos`: {"S":"rojo"} (rojo, amarillo, verde, amarillo-int).
- Vehículo: `de` = brazo por el que llega (TÚ siempre desde "S"); `va` = recto, der, izq, cambio (dibuja la flecha); `c` = carril desde la derecha; `en:"dentro"` = ya dentro del cruce; `d` = más atrás, en píxeles.
- Desde S, quien viene por tu **derecha** entra por "E"; por tu **izquierda**, por "O"; de frente, por "N".
- Peatón: `{"t":"peaton","cruza":"O","x":70}`: cruza por el paso del brazo O, al 70 % de su recorrido.

## `via:"glorieta"`
Se gira en sentido contrario a las agujas. `brazos`, `fuera`, `senales` como en el cruce.
- Vehículo esperando fuera: `de:"O"`. Vehículo dentro: `en:"S"` (a la altura de ese brazo), `g`: grados más adelante, `carril`: "ext" o "int". `sale:"E"`: dibuja el recorrido hasta esa salida; `salePor`: "ext" o "int".

## `via:"recta"` (TÚ circulas hacia la derecha del dibujo)
- `propios` y `contrarios`: carriles de cada sentido (1 y 1 por defecto; `contrarios:0` = sentido único). `eje`: discontinua (por defecto), continua, doble, mixta-propia (discontinua en tu lado), mixta-ajena (continua en tu lado). `mediana:1`, `arcen:1`, `acera:1` (poblado), `bici:1` (carril bici junto a tu lado), `aceleracion:1` (carril de aceleración; usa `contrarios:0`), `paso:62` (paso de peatones en el 62 % del ancho), `linea:54` (línea de detención), `estrecha:55` (estrechamiento en tu lado), `senales`: lista de códigos, `xsenal`: su posición (0-100), `semaforo`, `nota`: rótulo corto (p. ej. "Autovía").
- Vehículo: `x` (0-100, de izquierda a derecha); `c`: 0 = tu carril derecho, 1 = el siguiente a su izquierda…, -1 = primer carril contrario, -2…; o "arcen", "arcen-op", "acera", "acera-op", "bici", "aceleracion". `dy`: píxeles hacia abajo. `gira`: grados. `contra:1`: mira al revés. `va`: recto, adelanta (sale y vuelve; `largo` en píxeles, 130 por defecto), izq, der (cambio de carril), cambio (de sentido), atras.
- Peatón cruzando: `{"t":"peaton","x":62,"cruza":75}` (75 % del ancho de la calzada desde arriba).
- Deja al menos 14 puntos de `x` entre coches del mismo carril; un camión o autobús ocupa 18.

## Ejemplos
- ["cruce derecha",{"via":"cruce","v":[{"tu":1,"de":"S","va":"recto"},{"de":"E","va":"recto","e":"A"}]}]
- ["cruce izq, paso y stop",{"via":"cruce","pasos":"O","senales":{"S":"R-2","O":"R-3"},"v":[{"tu":1,"de":"S","va":"izq","luz":"izq"},{"t":"peaton","cruza":"O","x":70},{"t":"moto","de":"N","va":"recto"}]}]
- ["T semaforo agente",{"via":"cruce","brazos":"SEO","agente":1,"semaforos":{"S":"verde"},"v":[{"tu":1,"de":"S","va":"der"},{"t":"camion","de":"O","va":"recto"}]}]
- ["2 carriles rejilla cambio",{"via":"cruce","carriles":2,"rejilla":1,"v":[{"tu":1,"de":"S","c":1,"va":"cambio"},{"t":"bus","de":"O","va":"recto"}]}]
- ["glorieta",{"via":"glorieta","senales":{"O":"R-1"},"v":[{"tu":1,"de":"O","sale":"E"},{"en":"S","carril":"ext","sale":"N","e":"A"},{"t":"moto","en":"N","g":40,"carril":"int"}]}]
- ["glorieta salir int",{"via":"glorieta","v":[{"tu":1,"en":"S","g":20,"carril":"int","sale":"N","salePor":"ext"},{"en":"E","carril":"ext","e":"B"}]}]
- ["adelantar bici",{"via":"recta","arcen":1,"v":[{"tu":1,"x":18,"va":"adelanta","luz":"izq"},{"t":"bici","x":45,"dy":7},{"x":88,"c":-1,"va":"recto"}]}]
- ["autovia incorporacion",{"via":"recta","propios":2,"contrarios":0,"arcen":1,"aceleracion":1,"v":[{"tu":1,"x":40,"c":"aceleracion","va":"izq","luz":"izq"},{"t":"camion","x":25,"c":0,"va":"recto"}]}]
- ["paso peatones urb",{"via":"recta","acera":1,"paso":62,"linea":54,"senales":["S-13"],"v":[{"tu":1,"x":30,"va":"recto"},{"t":"peaton","x":62,"cruza":75}]}]
- ["doble linea bus",{"via":"recta","acera":1,"eje":"mixta-propia","v":[{"tu":1,"x":15,"va":"cambio"},{"t":"bus","x":60,"luz":"der"}]}]
- ["autovia mediana",{"via":"recta","propios":3,"contrarios":1,"mediana":1,"arcen":1,"v":[{"tu":1,"x":20,"c":1,"va":"der"},{"t":"remolque","x":55,"c":2},{"t":"coche","c":"arcen","x":75,"luz":"emergencia"},{"t":"ambulancia","x":80,"c":0}]}]
- ["estrecho",{"via":"recta","estrecha":55,"arcen":1,"senales":["R-5"],"v":[{"tu":1,"x":18},{"t":"camion","x":85,"c":-1,"va":"recto"},{"t":"tractor","x":38,"c":-1}]}]

## Revisión
`node tools/ver_escenas.mjs hoja.html fichero.json 0 24` y `node tools/captura.mjs hoja.html hoja.png 1400 1300`: hoja con los dibujos y sus preguntas.
