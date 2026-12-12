# 0002. La versión 1 es solo web

- **Estado:** Aceptada
- **Fecha:** 2026-12-12
- **Responsable:** Jhon Ávila

## Contexto

El proyecto de referencia del curso usaba React Native para móvil. Para este proyecto, el ingeniero indicó que el alcance se queda en la web: no habrá aplicación móvil ni de escritorio.

## Decisión

La versión 1 es **una sola aplicación web en React**, que consume la misma API de cualquiera de los siete backends.

## Alternativas consideradas

| Alternativa | A favor | En contra |
| --- | --- | --- |
| Web + móvil (React Native) | Más cerca del uso real del estudiante | Fuera del alcance indicado; duplica el esfuerzo de frontend |
| **Solo web** | Todo el esfuerzo va a la arquitectura, que es lo que se evalúa | El estudiante usa la app desde el navegador del celular |

## Consecuencias

- La web debe ser *responsive*, porque muchos estudiantes la abrirán desde el celular.
- La aplicación móvil queda como proyección a futuro.
