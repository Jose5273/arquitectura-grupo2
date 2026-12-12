# 0003. Un contrato de API y unas pruebas compartidas por las siete arquitecturas

- **Estado:** Propuesta
- **Fecha:** 2026-12-12
- **Responsable:** Jhon Ávila

## Contexto

Las siete arquitecturas deben estar **sincronizadas**: resolver exactamente lo mismo para que la comparación sea justa. Sin una regla común, cada una terminaría con endpoints y comportamientos distintos.

## Decisión

- Un único **contrato OpenAPI** en `compartido/contrato/openapi.yaml` define los endpoints, y las siete lo cumplen.
- Una única **colección de pruebas de aceptación** en `compartido/pruebas-aceptacion/` se ejecuta contra cada backend.
- Una arquitectura está sincronizada cuando pasa el 100 % de esas pruebas.

## Alternativas consideradas

| Alternativa | A favor | En contra |
| --- | --- | --- |
| Cada arquitectura define su API | Libertad total | No se pueden comparar; la web tendría que adaptarse a siete APIs |
| **Contrato y pruebas compartidas** | Comparación justa; una sola web; demostrable en vivo | Cambiar el contrato obliga a actualizar las siete |

## Consecuencias

- Un cambio de contrato se hace en un pull request propio y se anuncia al grupo.
- La web elige el backend con una variable de entorno, sin cambiar su código.
