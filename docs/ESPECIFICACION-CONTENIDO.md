# Especificación del contenido (mapa, normativa, temario, preguntas, señales)

Este documento fija los formatos de datos y las reglas de redacción. Lo siguen todas las personas o agentes que escriban contenido y lo comprueba `tools/validar.mjs`.

## 0. Reglas que mandan sobre todo lo demás

1. **Nada de memoria.** Toda regla y toda cifra se toma del texto de `/fuentes` (texto consolidado del BOE descargado el 22/12/2026, y material publicado por la DGT en `/fuentes/dgt`). Si algo no está en `/fuentes`, no se escribe.
2. **Solo texto vigente.** En los `.md` de `/fuentes`, las líneas que empiezan por `>` son notas del BOE: avisos de modificación y **redacciones anteriores que ya no están en vigor**. No se usan como norma. El comentario `<!-- bloque ... versión de ... -->` que precede a cada artículo indica qué norma le dio su redacción vigente y desde cuándo.
3. **La normativa ha cambiado mucho en 2025 y 2026.** No des por buena ninguna regla "de toda la vida" sin leerla en la fuente. Cambios que hay que tener presentes (comprobar siempre el texto):
   - RD 465/2025 (en vigor 1/7/2025): nuevo Título IV y V del RGC (señalización, arts. 131 a 150) y nuevo Anexo I (catálogo de señales).
   - Ley 9/2025 (5/12/2025) y RD 450/2026 (6/6/2026): retoques en la Ley de Tráfico (arts. 8, 9, 12, Anexo VI) y en los arts. 37, 39 y 139 y Anexo II del RGC.
   - RD 518/2026 (en vigor 1/10/2026, protección de usuarios vulnerables): cambia los arts. 12, 18, 31, 32 (carril de emergencia), 35, 36, 38, 48, 64, 65, 69, 85 (adelantamiento a vulnerables), 87, 88, 92, 98, 118 (casco, guantes, calzado), 119, 121 a 125 del RGC, suprime el art. 93, añade el Título VI (arts. 151 a 158, zonas urbanas), cambia semáforos (Anexo I.4), el Anexo I de la Ley (definiciones) y el Anexo XII del RGV. Sus disposiciones transitorias están en `/fuentes/reformas/BOE-A-2026-13889.md`.
   - Ley 18/2021 (21/3/2022): permiso por puntos, supresión del margen de 20 km/h para adelantar (art. 51 RGC derogado), etc.
4. **Cuando la Ley (LSV) y un reglamento digan cosas distintas, manda la Ley** y la norma posterior sobre la anterior. Si detectas una contradicción real entre fuentes, anótala en el campo `nota` del punto y no la conviertas en pregunta de cifra.
5. **Reformas no publicadas en el BOE no existen** a efectos de preguntas (p. ej. rebaja de la tasa de alcohol a 0,2 g/l: no está en el BOE a 22/12/2026). Solo pueden aparecer en el temario como aviso "en tramitación, no vigente".
6. **Redacción propia.** Prohibido copiar o adaptar preguntas o textos de portales de test, manuales de autoescuela o la Revista DGT. Se redacta a partir del texto legal, con frases propias. Del material DGT se toman los hechos y las pautas, no las frases.
7. Español de España, tuteo, frases cortas. Sin relleno.

## 1. Fuentes y cómo citarlas

Abreviaturas de norma (campo `norma`): `LSV` (RDL 6/2015), `RGC` (RD 1428/2003), `RGCOND` (RD 818/2009), `RGV` (RD 2822/1998), `ITV` (RD 920/2017), `LRCSCVM` (RDL 8/2004), `RSO` (RD 1507/2008), `AUXILIO` (RD 159/2021), `ZBE` (RD 1052/2022), `CP` (Código Penal), `DGT` (material divulgativo de la DGT; en `articulo` se pone el nombre del fichero de `/fuentes/dgt`).

`/fuentes/INDICE.md` da el número de línea de cada artículo en cada fichero.

Campo `articulo`: lo más concreto posible, p. ej. `art. 48.1.a)`, `anexo I.4`, `anexo II.5`.

## 2. Bloques

| nº | id | Bloque |
|---|---|---|
| 1 | b01 | Conceptos básicos |
| 2 | b02 | Conductor y documentación |
| 3 | b03 | Señalización |
| 4 | b04 | Velocidad y distancias |
| 5 | b05 | Maniobras |
| 6 | b06 | Prioridad de paso |
| 7 | b07 | Utilización de la vía |
| 8 | b08 | Factores de riesgo del conductor |
| 9 | b09 | El vehículo |
| 10 | b10 | Accidentes y responsabilidad |

Reparto de fuentes por bloque (propiedad principal; si un punto encaja en dos bloques, va al propietario del artículo):

- **b01**: LSV arts. 1 a 3 y Anexo I (definiciones); RGC art. 1; RGV Anexo II (definiciones y clasificación de vehículos, solo lo que debe conocer un conductor) y definiciones de masas.
- **b02**: RGCOND arts. 1 a 16, 34 a 40, 41 a 57 y anexos que afecten al permiso B; LSV arts. 10 y 11, 59 a 73 y Anexo II (permiso por puntos: saldo, pérdida, recuperación); RGV (matriculación, permiso de circulación, tarjeta ITV, placas); ITV (periodicidad); LRCSCVM y RSO (seguro obligatorio); documentación que hay que llevar.
- **b03**: RGC arts. 131 a 150 y Anexo I (agentes, circunstancial, balizamiento, semáforos, clases de señales, marcas viales); LSV arts. 53 a 58; RGV Anexo XI (señales en los vehículos). Las señales concretas del catálogo van por `senales.json`.
- **b04**: RGC arts. 45 a 55; LSV arts. 21 y 22; DGT (velocidad, distancia de reacción, de frenado y de detención).
- **b05**: RGC arts. 72 a 94 y 156; LSV arts. 28 a 41 y 104 a 105 (inmovilización y retirada).
- **b06**: RGC arts. 56 a 70; LSV arts. 23 a 27.
- **b07**: RGC arts. 2 a 16, 29 a 44, 95 a 115, 120 a 128, 151 a 155, 157 y 158; LSV arts. 12, 15 a 20, 42 a 52; RGV (remolques, masas y dimensiones básicas); DGT (condiciones adversas, túneles, noche).
- **b08**: RGC arts. 17 a 28; LSV arts. 13 y 14; DGT (alcohol, drogas, medicamentos, fatiga, sueño, distracciones, estrés, estado físico, percepción del riesgo, usuarios vulnerables, conducción preventiva).
- **b09**: RGC arts. 116 a 119; LSV art. 47 si procede; RGV (neumáticos, frenos, alumbrado y señalización óptica, espejos, accesorios y dotación obligatoria, Anexo XII); DGT (seguridad activa y pasiva, ADAS, mantenimiento, conducción eficiente, distintivo ambiental); ZBE.
- **b10**: RGC arts. 129 y 130; LSV art. 51 y Título V (infracciones, sanciones, responsables, procedimiento básico); AUXILIO (V-16, vehículos de auxilio); CP (delitos contra la seguridad vial); DGT (conducta PAS, primeros auxilios, emergencias).

Queda fuera lo que no afecta a quien se examina del permiso B: régimen propio de pesados, tacógrafo, transporte profesional, pruebas deportivas (Anexo II RGC), transportes especiales (Anexo III RGC), organización administrativa. **Se conserva** lo que sí se pregunta aunque trate de otros vehículos: sus límites de velocidad, su prioridad, cómo adelantarlos, sus tasas de alcohol, señales que se les dirigen.

## 3. Mapa de contenidos

Un **punto** es la unidad mínima que puede caer en una pregunta: una regla, una cifra, una excepción, una definición, una prioridad, una prohibición, una obligación o una pauta de actuación. Un apartado legal con tres reglas da tres puntos. Una regla con su excepción da dos puntos (regla y excepción).

Fichero de trabajo por bloque `_trabajo/mapa/bNN.json`:

```json
{
  "bloque": 4,
  "subtemas": [ { "id": "b04-s01", "titulo": "Límites genéricos fuera de poblado" } ],
  "puntos": [
    {
      "id": "p04-001",
      "subtema": "b04-s01",
      "tipo": "cifra",
      "texto": "En autopistas y autovías, los turismos y las motocicletas no pueden superar 120 km/h.",
      "norma": "RGC",
      "articulo": "art. 48.1.a)",
      "cifras": ["b04.vel.autopista.turismo"],
      "doble": true,
      "materias": [1],
      "nota": ""
    }
  ]
}
```

- `id`: `pNN-###`, correlativo, estable; nunca se reutiliza ni se renumera.
- `tipo`: `regla`, `cifra`, `excepcion`, `definicion`, `prioridad`, `prohibicion`, `obligacion`, `pauta`.
- `texto`: una sola frase autosuficiente, de redacción propia, que diga la regla completa (quién, qué, cuándo). Si lleva cifra, la cifra está en la frase.
- `cifras`: claves de `normativa` que el punto utiliza (ver apartado 4). Vacío si no hay cifra.
- `doble`: `true` si el punto necesita al menos dos preguntas: toda cifra, toda excepción y todo punto que forme parte de una pareja que se confunde (parada/estacionamiento, podrá/deberá, obligación/recomendación, cifras próximas...).
- `materias`: números (1 a 16) de las materias del Anexo V.B.1 del RGCOND que cubre.
- `nota`: opcional; dudas o contradicciones entre fuentes.

Materias del Anexo V.B.1 RGCOND (prueba común; el permiso B solo tiene prueba común): 1 normas, señalización, prioridad y velocidad; 2 accidentes: factores y causas; 3 vigilancia y actitudes hacia los demás usuarios; 4 percepción, evaluación, decisión, tiempo de reacción, alcohol, drogas, medicamentos, enfermedades, emociones, fatiga, sueño; 5 distancias de seguridad, de frenado, estabilidad según meteorología, vía y calzada; 6 riesgos según estado de la calzada, hora del día, túneles; 7 la vía: clases y partes; 8 usuarios vulnerables e inexperiencia de otros usuarios; 9 riesgos de los distintos tipos de vehículos y visibilidad de sus conductores; 10 documentos del conductor, del vehículo y de la carga; 11 comportamiento en caso de accidente y primeros auxilios; 12 seguridad de la carga y de las personas transportadas; 13 precauciones al abandonar el vehículo; 14 elementos mecánicos de seguridad y detección de defectos (dirección, suspensión, ruedas, frenos, neumáticos, alumbrado, escape, retrovisores, limpiaparabrisas, cinturones, señales acústicas); 15 equipos de seguridad: cinturón, reposacabezas, sistemas para niños; 16 medio ambiente: señales acústicas, conducción económica, emisiones.

## 4. Normativa (fuente única de cifras)

Fichero de trabajo `_trabajo/normativa/bNN.json`; al final todo se funde en `/data/normativa.json`, que pasa a ser la única fuente de cifras.

```json
{
  "cifras": {
    "b04.vel.autopista.turismo": { "valor": 120, "unidad": "km/h", "desc": "Velocidad máxima de turismos y motocicletas en autopista y autovía", "norma": "RGC", "articulo": "art. 48.1.a)" }
  },
  "tablas": {
    "b04.vel_fuera_poblado": {
      "titulo": "Velocidades máximas fuera de poblado (km/h)",
      "columnas": ["Vehículo", "Autopista y autovía", "Carretera convencional"],
      "filas": [ ["Turismos y motocicletas", "@b04.vel.autopista.turismo", "@b04.vel.convencional.turismo"] ],
      "notas": ["..."],
      "fuente": "RGC art. 48"
    }
  }
}
```

- Clave: `bNN.` + ruta en minúsculas con puntos y guiones bajos. Única.
- `valor`: número (con punto decimal en JSON: `0.25`) o texto corto si no es numérico. `unidad`: `km/h`, `m`, `mg/l`, `g/l`, `puntos`, `años`, `meses`, `días`, `horas`, `kg`, `€`, `%`, `plazas`, `cm`, `mm`, etc.
- Toda cifra examinable (límites, tasas, distancias, plazos, edades, puntos, cuantías, masas, dimensiones) tiene su clave. En las tablas las celdas numéricas son referencias `@clave`; así una cifra vive en un solo sitio.
- En textos de temario y preguntas las cifras se escriben tal cual, a la española (`0,25 mg/l`, `3.500 kg`, `1,5 m`) y se declaran en el campo `cifras` para que el validador compruebe que coinciden con `normativa`.

## 5. Temario

Fichero por bloque `/data/temario/bNN.json` (partes de trabajo en `_trabajo/temario/`):

```json
{
  "bloque": 4,
  "titulo": "Velocidad y distancias",
  "apartados": [
    {
      "id": "t04-01",
      "subtema": "b04-s01",
      "titulo": "Cuánto se puede correr fuera de poblado",
      "articulos": ["RGC art. 48", "LSV art. 21"],
      "puntos": ["p04-001", "p04-002"],
      "cifras": ["b04.vel.autopista.turismo"],
      "bloques": [
        { "t": "p", "x": "Texto. Admite **negrita**." },
        { "t": "lista", "items": ["...", "..."] },
        { "t": "tabla", "ref": "b04.vel_fuera_poblado" },
        { "t": "tablalibre", "cab": ["...", "..."], "filas": [["...", "..."]] },
        { "t": "ejemplo", "x": "Situación real..." },
        { "t": "trampa", "x": "Ojo, trampa de examen: ..." },
        { "t": "esquema", "ref": "glorieta", "desc": "qué debe mostrar el dibujo" },
        { "t": "senales", "ids": ["R-301", "R-501"] },
        { "t": "aviso", "x": "En tramitación, no vigente: ..." }
      ]
    }
  ]
}
```

- No es un resumen: explica **todos** los puntos del mapa, partiendo de cero. Cada punto del mapa figura en `puntos` de exactamente un apartado, y su contenido (con sus cifras) está explicado en el texto de ese apartado.
- Un apartado cubre una idea manejable (de 3 a 12 puntos). Se lee en 2 a 5 minutos.
- `tabla` solo con tablas definidas en `normativa`. `tablalibre` solo para tablas sin cifras normativas.
- `trampa`: recuadro "Ojo, trampa de examen" en los puntos que se confunden. `ejemplo`: situación real.
- `esquema`: referencia a un dibujo SVG; se describe en `desc` qué debe mostrar (se dibujan aparte).
- Cada apartado cita sus artículos en `articulos`.

## 6. Preguntas

Fichero por bloque `/data/preguntas/bNN.json` (partes de trabajo en `_trabajo/preguntas/`):

```json
{
  "id": "q04-0001",
  "bloque": 4,
  "subtema": "b04-s01",
  "puntos": ["p04-001"],
  "enunciado": "Circulas con tu turismo por una autovía sin señales de velocidad. ¿Cuál es la velocidad máxima a la que puedes circular?",
  "opciones": ["100 km/h.", "120 km/h.", "110 km/h."],
  "correcta": 1,
  "explicacion": "El límite genérico para turismos en autopista y autovía es de 120 km/h.",
  "porque_no": ["100 km/h es el límite de autobuses y vehículos derivados de turismo en estas vías.", "", "110 km/h no es un límite genérico vigente."],
  "norma": "RGC art. 48.1.a)",
  "dificultad": 1,
  "enfoque": "situacion",
  "trampa": "cifras",
  "senal": null,
  "cifras": ["b04.vel.autopista.turismo"]
}
```

- `id`: `qNN-####`, estable, no se reutiliza.
- `opciones`: exactamente tres. `correcta`: índice 0, 1 o 2 (A, B, C). Las opciones no se barajan en la app.
- `explicacion`: por qué la correcta lo es. `porque_no`: tres textos alineados con `opciones`; vacío en la posición de la correcta; en las otras dos, por qué falla esa opción. Ni la explicación ni `porque_no` mencionan letras (A, B, C).
- `norma`: artículo concreto. `dificultad`: 1 fácil, 2 media, 3 difícil.
- `enfoque`: `directa` (pregunta la regla) o `situacion` (caso práctico).
- `trampa`: `null` o uno de: `dps` (detención, parada, estacionamiento), `obligacion` (obligación frente a recomendación o prohibición), `podra-debera`, `cifras` (cifras próximas), `excepciones` (noveles, remolques, vías sin arcén practicable y demás excepciones), `adelantamiento` (adelantamiento en convencional), `senales` (prioridad entre señales contradictorias), `definiciones` (conceptos que se confunden).
- `senal`: código de la señal de `senales.json` que la pregunta muestra, o `null`.
- `cifras`: claves de `normativa` cuya cifra aparece en la opción correcta o en la explicación.

Reglas de calidad:

1. Una sola respuesta correcta, sin ambigüedad, sostenida por el artículo citado.
2. Distractores verosímiles: errores típicos, cifras próximas, la regla de otro supuesto. Nunca absurdos.
3. Prohibido "todas son correctas", "ninguna es correcta", "las dos anteriores".
4. Las tres opciones de longitud parecida; la correcta no es sistemáticamente la más larga ni la más matizada.
5. La letra correcta repartida de forma equilibrada entre A, B y C dentro de cada fichero (cada una entre el 28 % y el 39 %).
6. Sin duplicados ni casi duplicados. Dos enfoques del mismo punto (uno directo y otro de situación) no son duplicado; la misma pregunta con otras palabras, sí.
7. Estilo de enunciado de la DGT: segunda o tercera persona, situación concreta, pregunta cerrada. Enunciado breve.
8. Cobertura: todo punto del mapa tiene al menos una pregunta; los puntos con `doble: true` tienen al menos dos, una `directa` y otra `situacion`.
9. Nunca se pregunta sobre normas no vigentes ni sobre redacciones anteriores.
10. No se pregunta por el número del artículo ni por datos que no sirven para conducir (fechas de normas, nombres de órganos), salvo que sea materia examinable.

## 7. Señales

`/data/senales.json`: catálogo de señales que puede encontrarse quien conduce un turismo, según el Anexo I vigente del RGC.

```json
{
  "id": "P-25",
  "familia": "peligro",
  "nombre": "Circulación en los dos sentidos",
  "significado": "Peligro por la proximidad de un tramo con circulación en ambos sentidos.",
  "nueva": false,
  "svg": "<svg viewBox=\"0 0 100 100\" ...>...</svg>"
}
```

`svg` es dibujo propio. Si una señal no puede dibujarse con fidelidad suficiente, `svg` es `null` y se describe con su código y su significado; no se dibuja mal.

## 8. Formato compacto para escribir el temario

Se escribe en `_trabajo/temario/bNN-parteK.txt` (UTF-8) y `node tools/importar_temario.mjs N` lo convierte en JSON. Artículos y cifras de cada apartado se deducen de sus puntos: no se escriben aparte.

```
## b04-s01 Cuánto se puede correr fuera de poblado
puntos: 001-004, 007
Párrafo normal. Admite **negrita**. Una línea en blanco separa párrafos.
### Ladillo dentro del apartado (opcional)
- elemento de lista
- otro elemento
! Texto del recuadro «Ojo, trampa de examen» (sin escribir ese rótulo).
> Texto del ejemplo con una situación real.
~ Aviso (p. ej. en tramitación, no vigente).
[tabla b04.vel_fuera_poblado]
[esquema glorieta: qué debe mostrar el dibujo]
[senales R-301, R-501]
| Cabecera | Cabecera |
| celda | celda |
```

`puntos` admite rangos (solo cuentan los que existen). Todo punto del bloque va en exactamente un apartado.

## 9. Formato compacto para escribir preguntas

Se escribe en `_trabajo/preguntas/bNN-parteK.txt` y `node tools/importar_preguntas.mjs fichero` lo convierte y lo añade al banco. Id, subtema, norma, cifras y **letra** de la correcta los pone la herramienta: no los escribas.

```
# 001,002 | s | 1 | cifras | -
Circulas con tu turismo por una autovía sin señales de velocidad. ¿Cuál es la velocidad máxima?
+ 120 km/h.
- 100 km/h. :: Es el límite de los autobuses en estas vías, no el de los turismos.
- 110 km/h. :: No es un límite genérico vigente.
= En autopista y autovía el límite genérico de los turismos es de 120 km/h.
```

Cabecera: puntos | enfoque (`d` directa, `s` situación) | dificultad 1-3 | trampa o `-` | código de señal o `-`. Una pregunta puede cubrir dos o tres puntos si de verdad los pone a prueba (los resuelve la respuesta, no basta con mencionarlos).
Prohibido remitir a letras u orden («la opción A», «la anterior»), porque el orden lo decide la herramienta.
Comprueba antes de importar con `--probar`: da los puntos sin pregunta y los dobles con una sola.
