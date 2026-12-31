# Métricas de comparación

> **Propuesta.** Se confirma antes de la fase 4.

Para que «cuál arquitectura es mejor» no sea una opinión, las siete se miden con **el mismo escenario, la misma máquina y las mismas pruebas**.

| Métrica | Cómo se mide | Herramienta |
| --- | --- | --- |
| Latencia (p50 y p95) | Escenario de carga fijo sobre los mismos endpoints | k6 |
| Peticiones por segundo | Mismo escenario, hasta que la tasa de error pase el 1 % | k6 |
| Facilidad de cambio | Archivos y módulos tocados por un mismo cambio de referencia | Git (`git diff --stat`) |
| Tiempo de build y despliegue | Desde el push hasta el servicio listo | GitHub Actions |
| Complejidad | Líneas de código, número de módulos y dependencias | Herramienta de análisis estático |
| Respeto de la arquitectura | Reglas de capas y dependencias que pasan | ArchUnit |
| Costo de infraestructura | Recursos necesarios para desplegar | Estimación del proveedor de nube |
| Resiliencia | Comportamiento si se cae un servicio o la base de datos | Prueba de caos |

Las mediciones de latencia y peticiones por segundo van en [`carga/`](carga/README.md), con su metodología y el enlace al escenario de k6 en [`pruebas-carga/`](../../pruebas-carga/README.md).

## El cambio de referencia

Para medir la facilidad de cambio, las siete reciben **el mismo requerimiento nuevo** a mitad del proyecto (por ejemplo, «filtrar ofertas por pago mínimo») y se cuenta cuánto hubo que tocar en cada una.

## Resultado esperado

Una tabla con las siete arquitecturas en columnas y estas métricas en filas, más una conclusión: qué arquitectura le conviene a Camello y por qué, con datos.
