# 0001. Un solo monorepo para todo el grupo

- **Estado:** Aceptada
- **Fecha:** 2026-12-12
- **Responsable:** Jhon Ávila

## Contexto

Vamos a construir la misma aplicación en siete arquitecturas. Todas comparten el dominio, el contrato de la API, las pruebas de aceptación y la web. El ingeniero revisa el historial de commits, las ramas y los pull requests de todo el grupo.

## Decisión

Usamos **un solo repositorio** (monorepo) con una carpeta por arquitectura y una carpeta `compartido/` para lo común.

## Alternativas consideradas

| Alternativa | A favor | En contra |
| --- | --- | --- |
| Un repositorio por arquitectura | Cada uno trabaja aislado | Lo común se copia siete veces y se desincroniza; el trabajo del grupo queda repartido en siete historiales |
| Un repositorio por integrante | Cada uno controla lo suyo | No hay integración ni revisión entre compañeros |
| **Monorepo** | Un solo historial, lo común en un lugar, revisión cruzada | Hay que separar el CI por carpeta para que no corra todo en cada cambio |

## Consecuencias

- Las siete arquitecturas usan el mismo contrato y las mismas pruebas desde `compartido/`.
- Cada carpeta tendrá su propio flujo de CI con filtro de rutas (`paths`).
- Todos trabajan con ramas y pull requests sobre el mismo repositorio.
