# Pruebas de carga

Escenario de [k6](https://k6.io/) para medir la latencia (p50 y p95) y las peticiones por segundo que aguanta cada arquitectura de Camello antes de pasar el 1 % de errores. Es el mismo escenario para todas las arquitecturas y usa solo el contrato público ([`compartido/contrato/openapi.yaml`](../compartido/contrato/openapi.yaml)) y los datos de [`datos/datos-ejemplo.sql`](../datos/datos-ejemplo.sql).

Los resultados y las reglas de la comparación están en [`docs/comparacion/carga/`](../docs/comparacion/carga/README.md).

## Qué hay en esta carpeta

| Archivo | Qué hace |
| --- | --- |
| [`escenario.js`](escenario.js) | Escenario de k6: mezcla fija de lecturas del contrato con llegadas constantes (*constant-arrival-rate*). |
| [`medir.mjs`](medir.mjs) | Inicia sesión, calienta el servicio, sube la tasa por pasos hasta que hay más del 1 % de errores y guarda el detalle en `docs/comparacion/carga/<arquitectura>.json`. |

## Qué hace el escenario

Cada vuelta de 100 peticiones tiene esta mezcla. La petición se elige por número de iteración, así que la mezcla es igual en todas las corridas y en todas las arquitecturas:

| Petición | Peso | Sesión |
| --- | --- | --- |
| `GET /catalogos` | 10 % | sin sesión |
| `GET /recomendaciones` | 20 % | estudiante |
| `GET /recomendaciones/{ofertaId}` | 10 % | estudiante |
| `GET /ofertas/{ofertaId}` | 15 % | estudiante |
| `GET /negocios/{negocioId}` | 10 % | estudiante |
| `GET /postulaciones/enviadas` | 10 % | estudiante |
| `GET /trabajos` | 10 % | estudiante |
| `GET /trabajos/{trabajoId}/calificaciones` | 5 % | estudiante |
| `GET /ofertas/mias` | 5 % | negocio |
| `GET /postulaciones/recibidas?ofertaId=1` | 5 % | negocio |

Decisiones del escenario:

- **Solo lecturas.** Son el uso normal de la aplicación, no cambian los datos entre pasos y todas las arquitecturas deben responder lo mismo.
- **Cuentas de ejemplo.** Se usan el estudiante 3 (`dsalazar.demo@uce.edu.ec`), que tiene postulaciones, trabajos y perfil completo, y el negocio 5 (`lucia.libreria.demo@correo.ec`), que tiene ofertas y postulaciones recibidas. Las ofertas y los negocios que se piden salen de `datos/datos-ejemplo.sql`.
- **Misma tasa pedida en cada paso.** `constant-arrival-rate` intenta abrir una iteración cada `1/TASA` segundos durante 20 s; si el servicio se atrasa, k6 no baja el ritmo, lo que permite ver cuándo deja de aguantar.
- **Tiempo límite por petición.** Una petición que tarda más de 10 s cuenta como error (`TIEMPO_LIMITE`). Sin ese límite, k6 espera hasta 60 s y tapa la saturación.
- **Pasos.** La tasa empieza en 10 peticiones por segundo y se multiplica por 1.5 en cada paso (redondeada): 10, 15, 23, 35, 53, 80, 120, 180, 270, 405, 608, 912, 1368… La medición termina en el primer paso inestable o al llegar a `TASA_MAXIMA`.
- **Paso estable.** Menos del 1 % de peticiones fallidas, todas las respuestas esperadas en 200, tasa lograda de al menos el 95 % de la pedida y como máximo un 1 % de iteraciones sin enviar (5 como mínimo). Si no, el paso no es estable y ahí termina la medición.

## Requisitos

- Node.js 20 o superior (el proyecto usa Node.js 24).
- k6 1.x o 2.x en el `PATH` o indicado con la variable `K6`. Se descarga de <https://github.com/grafana/k6/releases> (ZIP en Windows, TAR.GZ en Linux). No se instala con npm.
- La arquitectura levantada con los datos de ejemplo cargados ([`datos/README.md`](../datos/README.md)).
- Acceso a la bandeja de correo local (`CORREO_LOCAL_ARCHIVO`) para leer el código de ingreso, o los tokens ya obtenidos en `TOKEN_ESTUDIANTE` y `TOKEN_NEGOCIO`.

## Cómo ejecutar

1. Levanta la arquitectura y carga `datos/datos-ejemplo.sql` como explica su README. Por ejemplo, el [monolito](../arquitecturas/01-monolitica/README.md).
2. Desde la raíz del repositorio ejecuta `medir.mjs` con la ruta de k6 y la bandeja de correo:

```powershell
# PowerShell
$env:K6 = 'C:\herramientas\k6\k6.exe'
$env:CORREO_LOCAL_ARCHIVO = 'arquitecturas\01-monolitica\correo-local\bandeja.log'
$env:ARQUITECTURA = 'monolitica'
node pruebas-carga/medir.mjs
```

```bash
# Bash
K6=/ruta/a/k6 \
CORREO_LOCAL_ARCHIVO=arquitecturas/01-monolitica/correo-local/bandeja.log \
ARQUITECTURA=monolitica \
node pruebas-carga/medir.mjs
```

Variables que entiende `medir.mjs`:

| Variable | Por defecto | Para qué |
| --- | --- | --- |
| `API_URL` | `http://localhost:8081/v1` | Dirección base de la API. |
| `ARQUITECTURA` | `monolitica` | Nombre de la arquitectura; es el nombre del archivo de resultados. |
| `K6` | `k6` | Ruta al ejecutable de k6. |
| `TASA_INICIAL` | `10` | Primera tasa pedida, en peticiones por segundo. |
| `FACTOR` | `1.5` | Cuánto crece la tasa en cada paso. |
| `TASA_MAXIMA` | `10000` | Tasa máxima que se prueba. |
| `DURACION` | `20s` | Duración de cada paso. |
| `TIEMPO_LIMITE` | `10s` | Tiempo máximo por petición antes de contarla como fallida. |
| `SALIDA` | `docs/comparacion/carga/<arquitectura>.json` | Ruta del archivo de resultados. |
| `TOKEN_ESTUDIANTE`, `TOKEN_NEGOCIO` | vacías | Si faltan, se inicia sesión con `POST /codigos` y `POST /sesiones` usando los correos de ejemplo. |
| `CORREO_ESTUDIANTE`, `CORREO_NEGOCIO` | cuentas de ejemplo | Correos con los que se inicia sesión. |
| `CORREO_LOCAL_ARCHIVO` | `arquitecturas/01-monolitica/correo-local/bandeja.log` | Archivo donde la arquitectura escribe los correos de prueba. |
| `CORREO_DOCKER_CONTENEDOR`, `CORREO_DOCKER_RUTA` | los de `utilidades.mjs` | Alternativa para leer la bandeja desde el contenedor de correo. |

Para una corrida suelta del escenario, sin subir la tasa por pasos:

```powershell
$env:TASA = '50'; $env:DURACION = '20s'
$env:TOKEN_ESTUDIANTE = '...'; $env:TOKEN_NEGOCIO = '...'
k6 run pruebas-carga/escenario.js
```

## Cómo leer los resultados

`medir.mjs` escribe un JSON con la máquina, las versiones de k6 y Node, los parámetros del escenario, un `resumen` y el detalle de cada `paso`:

| Campo | Qué dice |
| --- | --- |
| `resumen.tasaMaximaEstable` | Peticiones por segundo logradas en el último paso estable. |
| `resumen.p50Ms`, `resumen.p95Ms` | Latencia p50 y p95 en ese último paso estable. |
| `resumen.tasaQueRompio` | Tasa pedida en el primer paso inestable, o `null` si se llegó a `TASA_MAXIMA`. |
| `pasos[]` | Para cada paso: tasa pedida y lograda, peticiones, tasa de error, p50, p95, máximo, iteraciones perdidas y por qué se consideró estable o no. |

## Antes de medir

- La máquina tiene que estar en reposo: cierra juegos, navegadores pesados, videollamadas y descargas. k6 y el servicio comparten CPU; con la máquina ocupada los resultados cambian entre corridas y no sirven para comparar.
- Lanza cada medición con el servicio recién levantado y los datos de ejemplo recién cargados.
- Usa la misma máquina, la misma versión de k6 y estos mismos archivos para todas las arquitecturas. Si cambia el escenario, se repiten todas las mediciones.
- Después de un paso que satura el servicio, la cola de peticiones puede tardar minutos en vaciarse. Para la siguiente arquitectura levanta un servicio limpio.
