# Monolítica

- **Estado:** Confirmada
- **Responsables:** Jhon (núcleo), José (cuentas y ofertas), Bruno (frontend) y Alex (DevOps y pruebas)
- **Puerto local:** 8081

## La idea

Toda la aplicación es un solo proyecto que se despliega como una sola unidad: controladores, lógica de negocio y acceso a datos viven juntos y comparten una base de datos.

## Reglas que debe cumplir

- Un solo artefacto desplegable y una sola base de datos.
- Sirve como **arquitectura de referencia**: es la primera que se construye y valida el contrato y las pruebas.
- Sin reglas de módulos: es el punto de partida contra el que se comparan las demás.

## A favor y en contra

| A favor | En contra |
| --- | --- |
| Fácil de empezar, probar y desplegar. | Con el tiempo todo queda acoplado: un cambio puede tocar muchas partes. |

## Cómo ejecutarla

Necesitas Docker Desktop y Java 21. Desde esta carpeta, en PowerShell, crea tu archivo de configuración:

```powershell
Copy-Item .env.example .env
```

Cambia la clave en `.env` antes de encender la base por primera vez. Después:

```powershell
docker compose up -d --wait
.\mvnw.cmd spring-boot:run
```

Para comprobar que responde, abre <http://localhost:8081/v1/salud>.

Las pruebas se ejecutan con `.\mvnw.cmd test` y necesitan la base encendida y `CUENTAS_SECRETO` en `.env` o en las variables de entorno.

Al arrancar, Flyway aplica las migraciones de `src/main/resources/db/migration/` y deja la base lista desde cero. Para revisar los catálogos cargados, abre <http://localhost:8081/v1/catalogos>.

## Cuentas y entrada con código (CAM-16)

Todos los endpoints llevan el prefijo `/v1`:

- `POST /cuentas` - registro en `multipart/form-data` con `rol` (`ESTUDIANTE` o `EMPLEADOR`), `nombre`, `correo`, `aceptaTerminos` y `foto` (JPG o PNG de hasta 5 MB). La foto se comprueba por su contenido real, no solo por el tipo declarado. El estudiante solo puede usar un correo `@uce.edu.ec`. Responde `201` con la cuenta.
- `POST /codigos` — envía un código de 4 números al correo indicado. Responde `202` exista o no la cuenta. El código vence a los 10 minutos y se anula al quinto intento fallido o al pedir uno nuevo.
- `POST /sesiones` — inicia sesión con `correo` y `codigo`. Responde `201` con `token` de acceso (1 hora), `tokenDeRenovacion` (30 días, uso único), `venceEn`, `cuenta` y `perfilCompleto`. El primer ingreso exitoso marca el correo como verificado.
- `POST /sesiones/renovacion` — cambia el `tokenDeRenovacion` por tokens nuevos. Reutilizar un token ya gastado cierra esa sesión.
- `DELETE /sesiones/actual` — cierra la sesión del `Bearer` actual (anula su renovación sin afectar a las demás sesiones).

En local no se envía correo real: cada mensaje se escribe en la bandeja `correo-local/bandeja.log` (configurable con `CORREO_LOCAL_ARCHIVO`), donde también se lee el código para las pruebas manuales. Las fotos se guardan en `fotos/` (`CUENTAS_DIRECTORIO_FOTOS`) y se sirven en `/v1/fotos/...`.

Quien no sea estudiante puede registrarse con cualquier correo válido; los estudiantes solo con `@uce.edu.ec`. Las rutas privadas exigen un `Bearer` válido y, cuando corresponde, el rol de la cuenta; el resto responde `401 SIN_SESION` o `403 SIN_PERMISO`.

Configuración adicional en `.env`: `CUENTAS_SECRETO` (obligatorio, al menos 32 bytes; firma los tokens y las huellas y sin él la aplicación no arranca), `CUENTAS_DIRECTORIO_FOTOS`, `CORREO_LOCAL_ARCHIVO` y `ORIGENES_WEB` (orígenes permitidos por CORS, separados por coma).

## Diagrama de bajo nivel

Está en [diagrama-bajo-nivel.md](diagrama-bajo-nivel.md).

## Definición de sincronizada

Esta arquitectura está sincronizada cuando pasa el 100 % de las [pruebas de aceptación](../../compartido/pruebas-aceptacion/).
