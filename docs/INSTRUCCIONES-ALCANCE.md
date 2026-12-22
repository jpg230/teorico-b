# Revisión de alcance: qué entra en el examen del permiso B

Objetivo: quien estudia no debe perder tiempo con lo que no va a caer. Se clasifica cada punto del mapa en tres grupos.

- **E (entra):** materia del RGCOND, anexo V.B).1 (16 materias, `fuentes/RGCOND.md`, líneas 1815-1831) y algo que un conductor de turismo tiene que saber o hacer. Es el grupo por defecto.
- **A (ampliación):** encaja en una materia, pero es un detalle que difícilmente se pregunta a un aspirante al permiso B: trámites y plazos administrativos internos, competencias entre administraciones, definiciones de vehículos que un turismo apenas encuentra, cifras de ingeniería o de homologación, detalle fino del procedimiento sancionador o del Código Penal, casos rarísimos.
- **F (fuera):** no encaja en ninguna de las 16 materias, o es régimen propio de otro permiso o de profesionales que no afecta a quien lleva un turismo.

Reglas:
1. Ante la duda entre E y A, **E**. Entre A y F, **A**. F exige poder decir qué materia NO lo cubre.
2. Siempre E: señales, prioridad, velocidades (también las de otros vehículos), adelantamiento, parada y estacionamiento, alumbrado, distancias, alcohol y drogas, cinturón y retención infantil, móvil, permiso por puntos (saldo, pérdidas y recuperación), documentos que hay que llevar, ITV y seguro, V-16 y conducta PAS, primeros auxilios básicos, usuarios vulnerables, VMP, zonas de bajas emisiones, distintivo ambiental, neumáticos, conducción eficiente y ayudas a la conducción.
3. No mires tus recuerdos de exámenes: decide por la materia y por la utilidad para un conductor de turismo.

Lectura: `node tools/ver_mapa.mjs N` (una vez por bloque; en el 3 no salen las 457 señales del catálogo, que se tratan aparte).
Salida: `_trabajo/alcance/bNN.txt`, una línea por punto que NO sea E: `id;A o F;motivo en menos de 12 palabras`, con el id completo (`p02-014`). No cambies ningún otro fichero.
