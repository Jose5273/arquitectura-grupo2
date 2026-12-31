# Monolito modular

- **Estado:** Confirmada
- **Responsable:** Alex
- **Puerto local:** 8082

## La idea

Un solo despliegue, pero dividido por dentro en módulos que siguen los contextos delimitados del dominio (Cuentas, Ofertas, Emparejamiento y Postulaciones). Cada módulo expone una interfaz pública y esconde el resto.

## Reglas que debe cumplir

- Un módulo por contexto del [mapa de contextos](../../docs/dominio/mapa-de-contextos.md).
- Un módulo solo usa la interfaz pública de otro, nunca sus clases internas.
- Las reglas entre módulos se verifican en el CI (Spring Modulith o ArchUnit).

## Estado de avance

- **CAM-46:** base en el puerto `8082` con esquema por defecto `modular` y módulos `emparejamiento` y `postulaciones` aislados mediante `V8__esquemas_emparejamiento_y_postulaciones.sql` (sin modificar `V1`–`V7`). Se exponen `EmparejamientoApi` (consumida por `postulaciones`) y `PostulacionesApi`.
- **CAM-47:** módulos `cuentas` y `ofertas` aislados mediante `V9__esquemas_cuentas_y_ofertas.sql`. Se exponen `CuentasApi` y `OfertasApi`, y sus repositorios y servicios dejan de ser públicos (menos `SesionServicio`, que lo usa el paquete `seguridad` del mismo módulo).
- **Pendiente (CAM-49):** activar la prueba automática de fronteras entre módulos en el CI.

## Qué puede usar un módulo de otro

| Módulo | Interfaz pública | También se puede usar |
| --- | --- | --- |
| Cuentas | `CuentasApi` | Los datos que devuelve, `ArchivoDeFoto`, `Rol`, y de `seguridad`: `Publico`, `RequiereRol` y `SesionAutenticada`. |
| Ofertas | `OfertasApi` | `Oferta` y `Turno`. |
| Emparejamiento | `EmparejamientoApi` | `Recomendacion` y `Afinidad`. |
| Postulaciones | `PostulacionesApi` | Los datos que devuelve. |

Cuentas necesita las notas, pero no puede depender de Postulaciones porque se formaría un ciclo. Por eso declara `HistorialDelNegocio` y `NotasDeEstudiantes`, y Postulaciones los implementa.

`catalogos` son listas fijas que todos leen a través de `CatalogoServicio`, así que se quedan en el esquema `modular`.

## Esquemas de base de datos

| Esquema | Tablas |
| --- | --- |
| `modular` | Esquema por defecto de Flyway y las listas de `catalogos`. |
| `cuentas` | `cuenta`, `estudiante`, `estudiante_habilidad`, `clase`, `eleccion`, `negocio`, `negocio_rasgo`, `codigo_ingreso`, `sesion`. |
| `ofertas` | `oferta`, `oferta_habilidad`, `oferta_tarea`. |
| `emparejamiento` | `oferta_guardada`, `bloque_ocupado`, `experiencia`. |
| `postulaciones` | `postulacion`, `trabajo`, `calificacion`, `calificacion_etiqueta`. |

## Cómo ejecutar y probar

1. Copiar `.env.example` a `.env` en `arquitecturas/02-monolito-modular` (`BD_PUERTO=5436` por defecto para no chocar con `01-monolitica`) y definir `CUENTAS_SECRETO`.
2. Levantar el entorno con Docker Compose: `docker compose up -d --build --wait`.
3. Ejecutar las pruebas unitarias y de integración: `./mvnw -B test` (en Windows PowerShell: `.\mvnw.cmd -B test`).
4. Con la aplicación corriendo en `http://localhost:8082/v1`, ejecutar las pruebas de aceptación desde la raíz del repo:

```bash
API_URL=http://localhost:8082/v1 CORREO_LOCAL_ARCHIVO=arquitecturas/02-monolito-modular/correo-local/bandeja.log node --test compartido/pruebas-aceptacion/aceptacion.test.mjs
```

## A favor y en contra

| A favor | En contra |
| --- | --- |
| Orden de microservicios con la simpleza de un solo despliegue. | Exige disciplina: sin las pruebas de reglas, vuelve a ser un monolito acoplado. |

## Diagrama de bajo nivel

Está en [diagrama-bajo-nivel.md](diagrama-bajo-nivel.md).

## Definición de sincronizada

Esta arquitectura está sincronizada cuando pasa el 100 % de las [pruebas de aceptación](../../compartido/pruebas-aceptacion/).
