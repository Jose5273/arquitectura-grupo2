# Pruebas de aceptación

Suite única en **Node.js 24 nativo** (`node --test`, sin dependencias externas) que valida las **29 operaciones** de `compartido/contrato/openapi.yaml` contra cualquiera de las siete arquitecturas.

## Variables de entorno

| Variable | Por defecto | Uso |
| --- | --- | --- |
| `API_URL` | `http://localhost:8081/v1` | Dirección base del backend a probar |
| `CORREO_LOCAL_ARCHIVO` | `arquitecturas/01-monolitica/correo-local/bandeja.log` | Bandeja local donde el backend escribe el código de verificación |

## Ejecución local

Con el monolito levantado (`docker compose up -d --build --wait` en `arquitecturas/01-monolitica`):

```bash
API_URL=http://localhost:8081/v1 node --test compartido/pruebas-aceptacion/aceptacion.test.mjs
