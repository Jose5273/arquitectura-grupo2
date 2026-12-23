# Diagramas

Antes de programar, hacemos los diagramas. Cada integrante debe poder **dibujarlos y explicarlos** frente al ingeniero, sobre todo los de alto y bajo nivel.

## Los nueve diagramas

| # | Diagrama | Qué muestra | Estado |
| --- | --- | --- | --- |
| 1 | [Mapa de contextos](../dominio/mapa-de-contextos.md) | El DDD estratégico en una hoja | Listo |
| 2 | [Casos de uso](02-casos-de-uso.md) | Qué hacen el estudiante, el empleador y el sistema | Listo |
| 3 | [Alto nivel](03-alto-nivel.md) (C4: contexto y contenedores) | El sistema, sus usuarios, la web, los backends y las bases de datos | Listo |
| 4 | Bajo nivel (C4: componentes): [monolito](../../arquitecturas/01-monolitica/diagrama-bajo-nivel.md), [modular](../../arquitecturas/02-monolito-modular/diagrama-bajo-nivel.md), [hexagonal](../../arquitecturas/03-hexagonal/diagrama-bajo-nivel.md) y [microservicios](../../arquitecturas/04-microservicios/diagrama-bajo-nivel.md) | Los componentes por dentro de cada arquitectura | Listo en las cuatro confirmadas |
| 5 | [Infraestructura y despliegue](05-infraestructura-y-despliegue.md) | El camino del código y los contenedores | Falta la nube |
| 6 | [Secuencia](06-secuencia.md) | Flujos clave: postular a una oferta y aceptar a un estudiante | Listo |
| 7 | [Modelo de datos](07-modelo-de-datos.md) | Entidades y relaciones | Listo |
| 8 | [Flujo de datos](08-flujo-de-datos.md) | Qué datos entran, qué parte los guarda y quién los usa después | Listo |
| 9 | [Estados](09-estados.md) | Por qué momentos pasan la postulación, la oferta y el trabajo | Listo |

## Cómo los hacemos

- **Versión en el repositorio:** [Mermaid](https://mermaid.js.org/) dentro de archivos `.md`, porque GitHub los dibuja solo y cambian junto al código.
- **Versión para pizarra y exposición:** [Excalidraw](https://excalidraw.com/), con trazo a mano. Se guarda el `.excalidraw` y un `.png` en esta carpeta.
- **Nombres:** `NN-nombre-del-diagrama.md`, por ejemplo `03-alto-nivel.md`. Los de bajo nivel van en la carpeta de cada arquitectura.
