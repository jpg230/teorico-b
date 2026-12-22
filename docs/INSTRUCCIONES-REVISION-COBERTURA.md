# Revisión independiente de cobertura del mapa de un bloque

Eres un revisor que **no ha redactado** el mapa de este bloque. Tu trabajo: volver a leer las fuentes del bloque, de principio a fin, y encontrar los **detalles examinables que faltan** en el mapa. Después los incorporas tú mismo y dejas constancia.

## Antes de empezar

1. Lee entero `docs/ESPECIFICACION-CONTENIDO.md` (reglas, reparto de fuentes por bloque, formato de punto y de cifra).
2. Lee el mapa actual del bloque: `_trabajo/mapa/bNN.json` y `_trabajo/normativa/bNN.json`.
3. Mira si hay informes de pasadas anteriores en `_trabajo/cobertura/bNN-pasada*.md` (para saber qué se añadió ya y qué se descartó con motivo; no vuelvas a proponer lo descartado salvo que el motivo sea erróneo).

## Qué hacer

1. Recorre **todas** las fuentes que el apartado 2 de la especificación asigna al bloque, artículo por artículo y apartado por apartado (usa `fuentes/INDICE.md` para localizar líneas; lee los artículos completos, no solo búsquedas). Para lo no normativo, recorre el material de `fuentes/dgt` que corresponda al bloque (`fuentes/dgt/web/_indice.json` lista las páginas; el Manual DGT 2023 es anterior a las reformas: sirve como guía de alcance, no como fuente de cifras).
2. Para cada regla, cifra, excepción, definición, prioridad, prohibición, obligación o pauta que pueda caer en una pregunta de examen del permiso B, comprueba si está en el mapa (con su contenido completo: quién, qué, cuándo, cifra). Faltas típicas: excepciones a una regla, segundos incisos de un apartado, cifras secundarias, supuestos enumerados en una lista de los que solo se recogieron algunos, obligaciones del resto de usuarios (peatones, ciclistas, VMP, animales), disposiciones transitorias vigentes, definiciones.
3. Comprueba también, de paso, la **exactitud** de los puntos existentes contra el texto vigente (las líneas que empiezan por `>` en las fuentes no están en vigor). Si un punto dice algo distinto de la fuente (cifra errónea, regla derogada, artículo mal citado), corrígelo en el mapa sin cambiarle el id y anótalo en el informe.
4. No añadas lo que pertenece a otro bloque según el reparto de fuentes (anótalo en el informe como "remitir al bloque X"), ni lo que la especificación deja fuera (régimen de pesados, tacógrafo, transporte profesional, pruebas deportivas, organización administrativa).

## Cómo incorporar

- Añade los puntos que falten al final de `puntos` en `_trabajo/mapa/bNN.json`, con ids **nuevos y correlativos** a partir del último existente (nunca renumeres ni reutilices ids; si eliminas un punto por erróneo o duplicado, su id queda sin usar). Asígnales un subtema existente o crea uno nuevo al final de `subtemas`.
- Añade sus cifras a `_trabajo/normativa/bNN.json` (claves nuevas `bNN.…`).
- Redacción propia, una frase autosuficiente por punto.
- Ejecuta `node tools/comprobar_mapa.mjs N` (N = número de bloque sin cero) hasta que dé OK.
- Solo puedes escribir en `_trabajo/mapa/bNN.json`, `_trabajo/normativa/bNN.json` y tu informe. No toques nada más.

## Informe

Escribe `_trabajo/cobertura/bNN-pasadaK.md` (K = número de pasada que se te indica) con:

- Fuentes y artículos recorridos.
- **Puntos añadidos**: id, artículo y una línea de qué faltaba.
- **Puntos corregidos**: id, qué decía, qué dice la fuente.
- Puntos eliminados o fusionados (si hay) y motivo.
- Detalles descartados y motivo (otro bloque, fuera de alcance del permiso B).
- Primera línea del fichero, exactamente: `RESULTADO: N añadidos, M corregidos, E eliminados` (con los números reales; `0 añadidos, 0 corregidos, 0 eliminados` si la pasada no encuentra nada).

Sé exigente: el criterio es que **ningún detalle examinable** de las fuentes del bloque quede sin punto. Pero no infles: no dupliques puntos con otras palabras ni partas artificialmente una regla.

Tu mensaje final: el RESULTADO y un resumen de 5 a 10 líneas.

## Cómo trabajar gastando poco (obligatorio)

- Mira el mapa con `node tools/ver_mapa.mjs N` (compacto; o por subtema), **no** leas los JSON enteros.
- Edita con `node tools/editar_mapa.mjs N ediciones.json` (formato en la cabecera de la herramienta): asigna los ids nuevos, quita cifras huérfanas. Prepara una o dos tandas grandes, no decenas pequeñas. El fichero de ediciones va en tu subcarpeta del directorio temporal.
- Lee cada artículo de las fuentes una sola vez, por tramos amplios. No releas lo ya leído. Nada de scripts de análisis elaborados.
- Informe corto: listas de ids con una línea por grupo.

## Proporción del mapa

Cada punto obliga a escribir temario y al menos una pregunta (dos si es `doble`). Por eso:
- **Fusiona** los puntos que trocean una misma idea o los elementos de una misma lista (un punto con la lista completa), conservando el id del primero.
- **Elimina** obviedades, estadísticas, historia, consejos genéricos y datos divulgativos que no caerían en un examen teórico del permiso B.
- **Elimina** lo que ya cubre otro bloque (búscalo con `node tools/ver_mapa.mjs M | grep`), salvo que tu bloque sea su sitio natural.
- `doble: true` solo en cifras, excepciones y parejas que de verdad se confunden (parada/estacionamiento, podrá/deberá…).
- Conserva todo lo normativo que pueda preguntarse. En la duda sobre una regla del RGC o la LSV que afecte a un turismo, se queda.
