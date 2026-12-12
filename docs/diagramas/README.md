# Diagramas

Antes de programar, hacemos los diagramas. Cada integrante debe poder **dibujarlos y explicarlos** frente al ingeniero, sobre todo los de alto y bajo nivel.

## Los ocho diagramas

| # | Diagrama | Qué muestra | Estado |
| --- | --- | --- | --- |
| 1 | Mapa de contextos | El DDD estratégico en una hoja ([borrador](../dominio/mapa-de-contextos.md)) | Borrador |
| 2 | Casos de uso | Qué hacen el estudiante, el publicador y el sistema | Pendiente |
| 3 | Alto nivel (C4: contexto y contenedores) | El sistema, sus usuarios, la web, los backends y las bases de datos | Pendiente |
| 4 | Bajo nivel (C4: componentes) | Los componentes por dentro, uno por cada arquitectura | Pendiente |
| 5 | Infraestructura y despliegue | Nube, red, balanceador, contenedores y CI/CD | Pendiente |
| 6 | Secuencia | Flujos clave: ver ofertas compatibles y marcar una sospechosa | Pendiente |
| 7 | Modelo de datos | Entidades y relaciones | Pendiente |
| 8 | Flujo de datos | Las cinco etapas: recolección, enriquecimiento, almacenamiento, tratamiento y presentación | Pendiente |

## Cómo los hacemos

- **Versión en el repositorio:** [Mermaid](https://mermaid.js.org/) dentro de archivos `.md`, porque GitHub los dibuja solo y cambian junto al código.
- **Versión para pizarra y exposición:** [Excalidraw](https://excalidraw.com/), con trazo a mano. Se guarda el `.excalidraw` y un `.png` en esta carpeta.
- **Nombres:** `NN-nombre-del-diagrama.md`, por ejemplo `03-alto-nivel.md`. Los de bajo nivel van en la carpeta de cada arquitectura.
