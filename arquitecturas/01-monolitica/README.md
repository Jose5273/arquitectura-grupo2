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

Necesitas Docker Desktop encendido. Desde esta carpeta (en macOS/Linux usa `cp .env.example .env`):

```powershell
Copy-Item .env.example .env
docker compose up -d --build --wait
```

Antes de encenderlo por primera vez, cambia `BD_CLAVE` y `CUENTAS_SECRETO` (mínimo 32 caracteres) en `.env`.

Servicios levantados:
- **Web (React + Nginx):** <http://localhost:5173>
- **Backend (Spring Boot):** <http://localhost:8081/v1/salud>
- **Base de datos (PostgreSQL 17):** `localhost:5434`
- **Correo de prueba:** ver códigos con `docker compose logs -f correo`

Para detener todo:

```powershell
docker compose down
```

### Desarrollo local (sin contenedores para backend/web)

Si solo quieres encender PostgreSQL y correr Java/Node en tu máquina:

```powershell
docker compose up -d --wait base-datos
.\mvnw.cmd spring-boot:run
```

Las pruebas del backend se ejecutan con `.\mvnw.cmd test` y necesitan la base encendida y `CUENTAS_SECRETO` en `.env` o en las variables de entorno.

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

## Perfil del estudiante (CAM-20)

- `GET /estudiantes/yo`: devuelve la cuenta del estudiante, su perfil (`null` si aún no lo guarda) y su nota visible. Solo el dueño de la cuenta puede consultarlo.
- `PUT /estudiantes/yo`: guarda carrera, semestre, fecha de nacimiento, habilidades, horario, las seis elecciones del juego de gustos y, si quiere, su sector. Responde `200` con el perfil actualizado; si algo no cumple, `400 DATOS_INVALIDOS` con los `campos` que fallan y no guarda nada. Reemplaza el perfil anterior completo.

Las reglas están en `ReglasDePerfilEstudiante`, sin Spring ni base de datos: carrera y sector del catálogo, semestre del 1 al 10, fecha de nacimiento real, no futura y desde 1900, de 2 a 15 habilidades únicas sin distinguir mayúsculas, hasta 40 clases con horas en punto o y media, `desde` antes de `hasta` y sin cruces el mismo día (tocarse no choca), y exactamente 6 gustos válidos sin repetir ninguno más veces de las que aparece en el juego. En una clase sin materia, el campo `materia` no se envía en la respuesta.

El sector es opcional y privado: solo lo devuelven `GET` y `PUT /estudiantes/yo` a su dueño. No aparece en recomendaciones, postulaciones, trabajos ni calificaciones. `EstudianteRepositorio` lee y escribe las tablas del perfil dentro de una transacción, y la nota visible llega por el puerto `NotasDeEstudiantes`, que implementa Postulaciones con sus propias tablas. Al renovar o volver a iniciar sesión, `perfilCompleto` ya refleja si el perfil quedó guardado.

## Trabajos para ti (CAM-19)

- `GET /recomendaciones`: los trabajos ordenados por afinidad. Cada uno dice si choca, con qué clase, y si queda cerca de la casa del estudiante.
- `GET /recomendaciones/{ofertaId}`: lo mismo, para un solo trabajo.
- `PUT` y `DELETE /guardados/{ofertaId}`: guardar un trabajo para después o quitarlo.

Todas son para estudiantes. Si el perfil no está completo, responden `409 PERFIL_INCOMPLETO`, porque sin horario no se puede saber qué trabajo cabe.

## Postular y decidir (CAM-23)

- `POST /postulaciones`: el estudiante postula. La afinidad de ese momento queda guardada y no cambia aunque después edite su perfil.
- `GET /postulaciones/enviadas`: las postulaciones del estudiante.
- `GET /postulaciones/recibidas?ofertaId=`: quién postuló a una oferta, de mayor a menor afinidad. Solo las ve el negocio que la publicó.
- `PUT /postulaciones/{postulacionId}/estado`: aceptar, rechazar o deshacer la decisión.

Al aceptar, se crea el trabajo, se ocupa el horario del estudiante y se cierra la oferta. Se guarda todo junto o no se guarda nada. La decisión se puede deshacer mientras el trabajo no haya empezado.

## Trabajo y calificaciones (CAM-27)

- `GET /trabajos`: los trabajos aceptados, para los dos lados. Aquí aparece la dirección exacta del negocio.
- `PUT /trabajos/{trabajoId}/estado`: el negocio marca cuándo empieza y cuándo termina. Uno de un solo día pasa directo a terminado.
- `GET` y `POST /trabajos/{trabajoId}/calificaciones`: ver las notas del trabajo y calificar. La nota del otro aparece cuando los dos ya calificaron.
- `GET /calificaciones?cuentaId=`: las notas visibles que recibió una cuenta.

Los trabajos semanales se califican una vez por mes; los de un solo día, al terminar.

## Perfil del negocio (CAM-24)

- `GET /negocios/yo`: devuelve la cuenta del negocio, su perfil público (`null` si aún no lo guarda) y la dirección exacta. Solo para la cuenta dueña con rol `EMPLEADOR`.
- `PUT /negocios/yo`: guarda nombre, tipo, barrio, qué ayuda busca, cinco estilos de trabajo, promesas, dirección y, si quiere, qué revisión pide (`IDENTIDAD` y/o `DIRECCION`). Responde `200` con `MiNegocio` actualizado; si algo no cumple, `400 DATOS_INVALIDOS` con los `campos` que fallan y no guarda nada. Reemplaza todos los rasgos anteriores.
- `GET /negocios/{negocioId}`: perfil público para cualquier cuenta autenticada. Incluye datos del negocio, responsable, foto, desde cuándo está en camello, cuántos estudiantes trabajaron, seguridad y nota visible. No incluye la dirección exacta ni el correo; responde `404 NO_EXISTE` si el negocio no existe o no completó su perfil.

Las reglas están en `ReglasDePerfilNegocio`, sin Spring ni base de datos: nombre de 2 a 80 letras, tipo y barrio del catálogo, dirección obligatoria de 5 a 160 caracteres, de 1 a 15 ayudas únicas sin distinguir mayúsculas (hasta 24 caracteres cada una), exactamente 5 estilos únicos del catálogo, promesas únicas del catálogo (la lista vacía vale) y revisiones únicas entre `IDENTIDAD` y `DIRECCION`.

La revisión es simulada y no se sube ningún documento: pedir una revisión deja su estado en `EN_REVISION` y no pedirla en un perfil nuevo lo deja en `NO_PEDIDA`; editar el perfil después conserva `EN_REVISION` o `REVISADA` si ya se había alcanzado. `NegocioRepositorio` guarda en `negocio` y `negocio_rasgo` dentro de una transacción. La nota visible (promedio con un decimal de las calificaciones de estudiantes que tienen la pareja del negocio en el mismo trabajo y periodo) y los estudiantes distintos con trabajos `TERMINADO` llegan por el puerto `HistorialDelNegocio`, que implementa Postulaciones con sus propias tablas y los ids de oferta de Ofertas. Al renovar o volver a iniciar sesión, `perfilCompleto` ya refleja si el negocio guardó su perfil.

## Publicar ofertas con foto (CAM-28)

- `POST /ofertas`: el negocio publica una oferta sin foto. Toma su nombre y barrio del perfil; si el perfil no está completo responde `409 PERFIL_INCOMPLETO`. Responde `201` con la oferta publicada y `fotoUrl` en `null`.
- `GET /ofertas/mias`: las ofertas del negocio autenticado, incluidas las cerradas, de la más nueva a la más antigua; se pagina con `pagina` (desde 0) y `tamano` (1 a 50, por defecto 20).
- `GET /ofertas/{ofertaId}`: cualquier cuenta autenticada ve una oferta publicada o cerrada. Si no existe responde `404 NO_EXISTE`.
- `PUT /ofertas/{ofertaId}/foto`: sube o cambia la foto en `multipart/form-data` con el campo `foto` (JPG o PNG de hasta 5 MB, comprobado por su contenido real). Solo el dueño puede cambiarla; otro negocio recibe `403 SIN_PERMISO`. Al reemplazarla se borra la foto anterior.

Las reglas están en `ReglasDeOferta`, sin Spring ni base de datos: título de 5 a 80 caracteres, descripción de 10 a 500, hasta 6 tareas de hasta 120 caracteres, categoría del catálogo, de 1 a 5 habilidades únicas sin distinguir mayúsculas de hasta 24 caracteres, turno `SEMANAL` con día del catálogo o `UNICO` con fecha de hoy en adelante, horas en punto o y media (`HH:mm`) con `desde` antes de `hasta`, pago por día entre $1 y $500 con hasta dos decimales y forma de pago `TRANSFERENCIA` o `EFECTIVO`. En una oferta semanal el pago mensual estimado es el pago por día por 4; en una de un solo día es `null`.

`OfertaServicio` lee y guarda solo en las tablas `oferta`, `oferta_habilidad` y `oferta_tarea`; el nombre y el barrio del negocio llegan por `ConsultaDeCuentasServicio`, y la foto se guarda con el `AlmacenDeFotos` de Cuentas. Al aceptar una postulación, `PostulacionServicio` cierra la oferta y las recomendaciones dejan de mostrarla porque solo leen ofertas `PUBLICADA`.

## Diagrama de bajo nivel

Está en [diagrama-bajo-nivel.md](diagrama-bajo-nivel.md).

## Definición de sincronizada

Esta arquitectura está sincronizada cuando pasa el 100 % de las [pruebas de aceptación](../../compartido/pruebas-aceptacion/).
