# 0004. El mismo stack para los siete backends

- **Estado:** Propuesta
- **Fecha:** 2026-12-12
- **Responsable:** Jhon Ávila

## Contexto

Si cada arquitectura se programa en un lenguaje o framework distinto, la comparación mediría el lenguaje y no la arquitectura.

## Decisión

Los siete backends usan **Java con Spring Boot** y **PostgreSQL**. Solo se agregan piezas que la propia arquitectura exige (por ejemplo, un broker de mensajes en microservicios u orientada a eventos, o Elasticsearch para la búsqueda de texto).

## Alternativas consideradas

| Alternativa | A favor | En contra |
| --- | --- | --- |
| Un stack distinto por arquitectura | Cada uno usa lo que conoce | La comparación deja de ser justa |
| Node.js para todos | Mismo lenguaje que la web | Menos experiencia del grupo en backend con Node |
| **Spring Boot para todos** | El grupo ya lo usó; tiene buen soporte para módulos, ArchUnit y mensajería | Más configuración inicial |

## Consecuencias

- Las diferencias que midamos vendrán de la arquitectura, no del lenguaje.
- Las reglas de cada arquitectura se pueden verificar con ArchUnit en el CI.
