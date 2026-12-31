# Resultados de las pruebas de carga

Mide la latencia (p50 y p95) y las peticiones por segundo que aguanta cada arquitectura antes de pasar el 1 % de errores, como pide [`metricas.md`](../metricas.md). El escenario y el script que sube la carga están en [`pruebas-carga/`](../../../pruebas-carga/README.md).

## Reglas de la medición

- **La misma máquina para todas.** k6, el servicio y PostgreSQL comparten CPU, así que la máquina se mide en reposo: sin juegos, videollamadas, descargas ni navegadores pesados.
- **Los mismos datos.** Antes de cada arquitectura se recrea la base, se levanta el servicio y se carga [`datos/datos-ejemplo.sql`](../../../datos/datos-ejemplo.sql).
- **El mismo escenario y la misma versión de k6.** Los archivos de `pruebas-carga/` no se tocan entre arquitecturas; si cambian, se repiten todas las mediciones.
- **No se optimiza código para mejorar los números.**
- **La tasa sube por pasos de 1,5×**, con 20 s por paso y un límite de 10 s por petición. La capacidad queda acotada entre la última tasa estable y la siguiente, que ya supera el 1 % de errores.

## Entorno de la medición

| Dato | Valor |
| --- | --- |
| Fecha | 2026-12-30 |
| Máquina | Intel Core i7-7820HQ, 8 núcleos lógicos, 31,9 GiB de RAM, Windows 10 (10.0.19045) |
| k6 | v2.4.0 (go1.26.11, windows/amd64) |
| Node.js | v26.13.0 |
| Servicio | Monolito de `dev` (`1a0369e`) compilado con `mvnw package`, Java 26.0.1 en ejecución |
| Base de datos | PostgreSQL 15.18 en la misma máquina, puerto 55432, sin Docker |
| Datos | `datos/datos-ejemplo.sql` recién cargado: 8 cuentas, 20 ofertas, 8 postulaciones, 3 trabajos y 2 calificaciones |

## Resultados

| Arquitectura | Fecha | Última tasa estable | p50 | p95 | Tasa que rompió | Error en ese paso | Detalle |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [Monolítica](../../../arquitecturas/01-monolitica/README.md) | 2026-12-30 | 1368 peticiones/s | 1,36 ms | 5,21 ms | 2052 peticiones/s | 93,31 % | [`monolitica.json`](monolitica.json) |
| Monolito modular | — | pendiente | — | — | — | — | — |
| Hexagonal | — | pendiente | — | — | — | — | — |
| Microservicios | — | pendiente | — | — | — | — | — |

«Última tasa estable» y su p50 y p95 salen del último paso con menos del 1 % de errores. «Tasa que rompió» es el siguiente paso probado. Las demás arquitecturas se agregan a la tabla con el mismo escenario cuando estén implementadas y levantadas con los datos de ejemplo.

### Monolítica, paso a paso

| Tasa pedida (pet/s) | Tasa lograda (pet/s) | Peticiones | Error | p50 (ms) | p95 (ms) | Máximo (ms) | ¿Estable? |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 10 | 10,05 | 201 | 0,00 % | 6,12 | 15,88 | 27,47 | sí |
| 15 | 15,05 | 301 | 0,00 % | 5,75 | 14,79 | 25,10 | sí |
| 23 | 23,05 | 461 | 0,00 % | 4,99 | 13,67 | 22,76 | sí |
| 35 | 35,04 | 701 | 0,00 % | 4,41 | 9,00 | 18,74 | sí |
| 53 | 53,04 | 1061 | 0,00 % | 3,58 | 6,37 | 16,56 | sí |
| 80 | 80,00 | 1600 | 0,00 % | 3,13 | 5,72 | 47,52 | sí |
| 120 | 120,03 | 2401 | 0,00 % | 2,82 | 5,39 | 10,96 | sí |
| 180 | 180,00 | 3600 | 0,00 % | 2,41 | 4,70 | 24,00 | sí |
| 270 | 270,02 | 5401 | 0,00 % | 2,04 | 4,64 | 29,86 | sí |
| 405 | 405,00 | 8101 | 0,00 % | 1,67 | 4,78 | 28,53 | sí |
| 608 | 607,98 | 12161 | 0,00 % | 2,00 | 5,00 | 43,00 | sí |
| 912 | 911,96 | 18241 | 0,00 % | 1,00 | 5,00 | 24,65 | sí |
| 1368 | 1367,90 | 27361 | 0,00 % | 1,36 | 5,21 | 38,06 | sí |
| 2052 | 188,42 | 4287 | 93,31 % | 10000,33 | 10000,92 | 10003,87 | no |

Lectura del monolito:

- De 10 a 1368 peticiones por segundo no falló ninguna petición. La p50 y la p95 bajan a medida que sube la carga porque el JVM, que arranca frío, termina de calentar (compilación JIT y cachés); desde 270 peticiones por segundo la p95 se mantiene alrededor de 5 ms.
- La capacidad queda **entre 1368 y 2052 peticiones por segundo**: 1368 es la última tasa estable y 2052 la primera que supera el 1 % de errores. En ese paso el 93,31 % de las peticiones falló, la tasa lograda cayó a 188 peticiones por segundo, lo que respondió lo hizo a los 10 s (el límite por petición) y quedaron 36 753 iteraciones sin enviar.
- Después de ese paso el servicio queda saturado y tarda varios minutos en vaciar la cola de peticiones. Por eso cada arquitectura se mide con un servicio recién levantado.
- Si se necesita más precisión en el límite, se repite con un factor de paso menor: por ejemplo `TASA_INICIAL=1368` y `FACTOR=1.1`.

## Cómo se repite

1. Prepara la máquina en reposo y levanta la arquitectura con los datos de ejemplo, como explica su README. Para el monolito, el puerto es 8081 y los pasos están en su [README](../../../arquitecturas/01-monolitica/README.md).
2. Indica la ruta de k6 y la bandeja de correo local y ejecuta el script desde la raíz del repositorio:

```powershell
$env:K6 = 'C:\herramientas\k6\k6.exe'
$env:CORREO_LOCAL_ARCHIVO = 'ruta\a\bandeja.log'
$env:ARQUITECTURA = 'monolitica'
node pruebas-carga/medir.mjs
```

3. El resultado queda en `docs/comparacion/carga/<arquitectura>.json` y se agrega una fila a la tabla de arriba con los valores de `resumen`. Las variables disponibles y cómo leer el JSON están en [`pruebas-carga/README.md`](../../../pruebas-carga/README.md).
