# Especificación del catálogo de señales (dibujo SVG)

Fuente única: el Anexo I vigente del Reglamento General de Circulación (RD 465/2025), que en el BOE consolidado está como imágenes de página en `fuentes/boe/img-anexoI/12199_15781073_N.png` (Tomo I: código, nombre y definición de cada señal, unas 7 por página). Cada página se abre con la herramienta Read (es una imagen).

Páginas por familia (N del nombre de fichero):

| Familia (`familia`) | Páginas N | Sección del catálogo |
|---|---|---|
| `peligro` | 3 a 11 | 3.1 Señales de advertencia de peligro |
| `prioridad` | 13 y 14 | 3.2 Señales de prioridad |
| `prohibicion-entrada` | 16 a 19 | 3.3 Prohibición de entrada |
| `restriccion-paso` | 21 | 3.4 Restricción de paso |
| `prohibicion` | 23 a 27 | 3.5 Otras señales de prohibición y restricción |
| `obligacion` | 29 a 34 | 3.6 Obligación |
| `fin` | 36 a 38 | 3.7 Fin de prohibición, restricción u obligación |
| `indicacion` | 40 a 52 | 3.8 Indicaciones generales |
| `carriles` | 54 a 63 | 3.9 Carriles |
| `servicio` | 65 a 69 | 3.10 Servicio |
| `presenalizacion` | 71 a 79 | 3.11 Preseñalización |
| `direccion` | 81 a 90 | 3.12 Dirección |
| `identificacion` | 92 y 93 | 3.13 Identificación de carreteras |
| `localizacion` | 95 a 100 | 3.14 Localización |
| `confirmacion` | 102 | 3.15 Confirmación |
| `poblado` | 104 y 105 | 3.16 Uso específico en poblado |
| `paneles` | 107 a 110 | 3.17 Paneles complementarios |
| `otras` | 112 a 117 | 3.18 Otras señales |

Pictogramas oficiales de orientación: páginas 118 a 122.

## Formato de salida

Fichero por familia `_trabajo/senales/<familia>.json`: lista de objetos

```json
{
  "id": "P-25",
  "familia": "peligro",
  "nombre": "Circulación en los dos sentidos",
  "significado": "Peligro por la proximidad de un tramo con circulación en ambos sentidos.",
  "nueva": false,
  "svg": "<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\">...</svg>",
  "fidelidad": "alta",
  "nota": ""
}
```

- `id`: código oficial tal como aparece en el catálogo (`P-1a`, `R-301`, `S-17`...). Si el catálogo muestra variantes bajo un mismo código (p. ej. R-301 con distintas cifras) se hace una sola entrada con un ejemplo representativo.
- `nombre`: el nombre oficial de la señal, transcrito de la página.
- `significado`: redacción propia y breve del significado, fiel a la definición oficial (no se copia literalmente si es larga; no se inventa nada que la definición no diga).
- `nueva`: `true` si el código no existía en el catálogo anterior, `"modificada"` si existía pero ha cambiado su código, su nombre de forma sustancial, su diseño o su significado, `false` si se mantiene. El catálogo anterior (no vigente) está en `fuentes/RGC-senales-anterior-NO-VIGENTE.md` (texto: códigos, nombres y significados de antes de julio de 2025). Los cambios de diseño no pueden comprobarse con ese texto: marca `"modificada"` solo cuando el texto lo evidencie (cambio de nombre, de significado o de código).
- `svg`: dibujo propio, o `null` si no puedes dibujarla con fidelidad suficiente.
- `fidelidad`: `alta` (se reconoce igual que la oficial), `media` (forma, colores y pictograma correctos pero simplificados) o `baja`. Con `baja`, `svg` debe ser `null`: es preferible no dibujarla a dibujarla mal.
- `nota`: opcional (p. ej. "pictograma simplificado").

## Reglas de dibujo

- Dibujo propio en SVG limpio: sin `<image>`, sin `<script>`, sin `<style>`, sin fuentes externas, sin `id` internos (para que no choquen al insertarse muchos en la misma página), sin gradientes ni sombras. Solo `path`, `circle`, `rect`, `polygon`, `line`, `ellipse`, `text`, `g` y `use`.
- `viewBox="0 0 100 100"` para señales triangulares, circulares, octogonales y cuadradas; para rectangulares, el `viewBox` con la proporción real (p. ej. `0 0 150 100` o `0 0 100 140`).
- Paleta única: rojo `#E1001A`, azul `#0041E0`, blanco `#FFFFFF`, negro `#111111`, amarillo (obras) `#FFD500`, naranja `#FF8A00`, verde `#009B3A`, marrón (turístico) `#8A4B1F`, gris `#8C8C8C`.
- Texto dentro de las señales (cifras de velocidad, "STOP", letras): `<text>` con `font-family="Arial, Helvetica, sans-serif"` y `font-weight="700"`, centrado con `text-anchor="middle"`.
- Formas base (cópialas tal cual para que todo el catálogo sea homogéneo):
  - Peligro (triángulo): `<path d="M50 10 L92 84 H8 Z" fill="#FFFFFF" stroke="#E1001A" stroke-width="10" stroke-linejoin="round"/>`; el pictograma negro cabe aproximadamente en el triángulo interior de vértices (50,26), (20,78), (80,78).
  - Prohibición o restricción (círculo de borde rojo): `<circle cx="50" cy="50" r="43" fill="#FFFFFF" stroke="#E1001A" stroke-width="11"/>`; la barra diagonal, si la señal oficial la lleva, `<line x1="22" y1="22" x2="78" y2="78" stroke="#E1001A" stroke-width="8"/>` (comprueba en la imagen su sentido: de arriba izquierda a abajo derecha).
  - Obligación (círculo azul): `<circle cx="50" cy="50" r="48" fill="#0041E0"/><circle cx="50" cy="50" r="45.5" fill="none" stroke="#FFFFFF" stroke-width="1.5"/>`; pictograma en blanco.
  - Indicación cuadrada azul: `<rect x="2" y="2" width="96" height="96" rx="7" fill="#0041E0"/><rect x="4.5" y="4.5" width="91" height="91" rx="5" fill="none" stroke="#FFFFFF" stroke-width="1.5"/>`.
  - Fin de prohibición (círculo blanco con bandas negras diagonales): círculo `r="47"` blanco con borde negro fino y las bandas tal como se vean en la imagen.
- Pictogramas compartidos: si existe `data/senales-pictos.json`, contiene símbolos reutilizables (`pic-coche-lado`, `pic-camion-lado`, `pic-bici`, `pic-peaton`...). Úsalos con `<use href="#pic-NOMBRE" x="" y="" width="" height="" color="#111111"/>` (los símbolos pintan con `currentColor`, así que el color se fija con el atributo `color`). Úsalos siempre que la señal oficial lleve ese pictograma; solo dibuja a mano lo que no esté en la biblioteca.
- Fidelidad: forma, colores, orientación (izquierda/derecha), número de elementos y pictograma deben corresponder a la imagen oficial. Se admite simplificar el trazo, no cambiar el motivo.

## Comprobación visual obligatoria

Tras dibujar, renderiza y compara con la página oficial:

```
node tools/render_senales.mjs _trabajo/senales/<familia>.json _trabajo/render/<familia>.png 7 150
```

Abre el PNG con Read y compáralo, señal por señal, con las páginas del BOE. Corrige y repite hasta que cada señal sea reconocible e inequívoca. Las que no lo consigan quedan con `svg: null` y `fidelidad: "baja"`.

## Notas prácticas (añadidas tras crear la biblioteca de pictogramas)

- La biblioteca `data/senales-pictos.json` ya existe (53 pictogramas; cada uno con `viewBox`, `svg` y `desc`, que dice qué es, hacia dónde mira y en qué señales se usa). Hoja de contacto: `_trabajo/render/pictos.png`. Lee los `desc` antes de dibujar. No modifiques ese fichero: si te falta un pictograma, dibújalo dentro de la propia señal.
- Al usar `<use href="#pic-…">` da siempre `x`, `y`, `width` y `height` respetando la proporción del `viewBox` del pictograma, y `color`.
- Casi todos los vehículos y animales de la biblioteca miran a la izquierda, como en el catálogo; el peatón camina hacia la derecha. Para invertir uno: `<g transform="translate(100 0) scale(-1 1)">…</g>`.
- En las señales de adelantamiento y de congestión (R-305, R-306, R-502, R-503, P-31, P-35) el coche es `pic-coche-detras`.
- Usa una subcarpeta propia en el directorio temporal para tus ficheros auxiliares (otros agentes comparten ese directorio): no sobrescribas ficheros ajenos.
- Familias con muchísimas variantes de un mismo tipo (preseñalización, dirección, localización, confirmación, carriles): una entrada por **código** del catálogo, con un ejemplo representativo y nombres de lugar genéricos («Ciudad», «Pueblo», «A-1»), no una por cada ejemplo gráfico.
- Señales de orientación con texto: usa `<text>` con el tamaño necesario para que se lea a 150 px.

## Encargo común a quien dibuja una familia

1. Inventaría **todas** las señales de las páginas asignadas (código, nombre, significado) y guárdalas ya en `_trabajo/senales/<familia>.json`, con `svg: null`.
2. Escribe un generador propio (`gen.mjs` en tu subcarpeta del directorio temporal) con funciones para las formas base y los pictogramas: es mucho más barato que escribir cada SVG a mano. Vuelve a generar el JSON con él.
3. Renderiza y compara con las páginas oficiales. Como mucho dos o tres rondas de corrección: arregla lo que esté mal, no pulas lo que ya se reconoce.
4. Para `nueva`, busca los códigos en `fuentes/RGC-senales-anterior-NO-VIGENTE.md`.
5. Lee cada página una sola vez. No lances subagentes. Escribe solo tus ficheros de `_trabajo/senales/`, tus PNG de `_trabajo/render/` y tu subcarpeta temporal. Python: `python -I -X utf8`.
6. Informe final en 5 líneas: señales por familia, cuántas sin dibujo (códigos y motivo), cuántas nuevas o modificadas.
