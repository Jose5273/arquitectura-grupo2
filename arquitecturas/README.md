# Arquitecturas

Un backend por arquitectura. Todos cumplen el mismo [contrato](../compartido/contrato/openapi.yaml), pasan las mismas [pruebas de aceptación](../compartido/pruebas-aceptacion/) y usan el mismo stack ([ADR 0004](../docs/adr/0004-mismo-stack-backend.md)).

| # | Arquitectura | Puerto local | Responsable | Estado |
| --- | --- | --- | --- | --- |
| 01 | [Monolítica](01-monolitica/) | 8081 | Jhon | Confirmada |
| 02 | [Monolito modular](02-monolito-modular/) | 8082 | Alex | Confirmada |
| 03 | [Hexagonal (puertos y adaptadores)](03-hexagonal/) | 8083 | Bruno | Confirmada |
| 04 | [Microservicios](04-microservicios/) | 8084 | José | Confirmada |
| 05 | [Capas (N capas)](05-capas/) | 8085 | Por asignar | Por confirmar con el ingeniero |
| 06 | [Limpia (Clean Architecture)](06-limpia/) | 8086 | Por asignar | Por confirmar con el ingeniero |
| 07 | [Orientada a eventos](07-eventos/) | 8087 | Por asignar | Por confirmar con el ingeniero |

El responsable es quien lleva el núcleo. Las demás partes están en la [tabla del equipo](../README.md#equipo).

Cada puerto es distinto para poder levantar varias arquitecturas a la vez y cambiar entre ellas desde la web.
