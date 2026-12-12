# Ruta del proyecto

El proyecto avanza en seis fases. Cada fase se divide en sprints de máximo dos semanas en Jira.

| Fase | Qué hacemos | Qué entregamos |
| --- | --- | --- |
| **0. Descubrir** | Votamos el nombre, confirmamos el alcance y las arquitecturas con el ingeniero, hacemos el taller de DDD estratégico | [Lenguaje ubicuo](dominio/lenguaje-ubicuo.md) y [mapa de contextos](dominio/mapa-de-contextos.md) |
| **1. Diseñar** | Casos de uso, diagramas de alto y bajo nivel, contrato de la API y modelo de datos | [Diagramas](diagramas/) y [contrato OpenAPI](../compartido/contrato/openapi.yaml) |
| **2. Referencia** | La arquitectura monolítica, la web en React y las pruebas de aceptación, todo funcionando | La primera versión, que sirve de molde |
| **3. Multiplicar** | Las otras seis arquitecturas en paralelo, cada una con su responsable y el mismo contrato | Siete backends que pasan las mismas pruebas |
| **4. Medir** | Pruebas de carga, métricas de cambio y despliegue, reglas de arquitectura | [Tabla comparativa](comparacion/metricas.md) con datos |
| **5. Cerrar** | Informe, despliegue, demo en vivo y ensayo de la exposición | Una exposición donde cada uno domina su parte |

## Fase 0, paso a paso

- [ ] Leer la presentación de bases y votar el nombre.
- [ ] Confirmar con el ingeniero el alcance y las tres arquitecturas por definir.
- [ ] Crear el tablero de Jira y repartir roles.
- [ ] Taller de DDD estratégico (una hora, todo el grupo).
- [ ] Cerrar el lenguaje ubicuo y el mapa de contextos.

## Ideas extra (elegimos dos o tres)

| Idea | Qué demuestra |
| --- | --- |
| Backend intercambiable en vivo | La misma web cambia entre las siete arquitecturas durante la demo |
| Reglas de arquitectura como pruebas (ArchUnit) | Cada arquitectura respeta sus capas; si alguien las rompe, el CI falla |
| Panel comparativo (k6, OpenTelemetry, Grafana) | Latencia y errores de las siete, en vivo |
| Diagramas como código (C4 con Structurizr o Mermaid) | Los diagramas viven y cambian junto al código |
| Asistente con RAG | Responde con ofertas reales usando embeddings |
| Prueba de caos | Qué arquitectura aguanta si se apaga un servicio |
