# Microservicios

- **Estado:** Confirmada
- **Responsable:** por asignar
- **Puerto local:** 8084

## La idea

Cada contexto delimitado es un servicio independiente, con su propia base de datos y su propio despliegue. Se comunican por HTTP y por mensajes, y un API Gateway expone el contrato único hacia la web.

## Reglas que debe cumplir

- Un servicio por contexto, con su propia base de datos.
- Ningún servicio lee la base de datos de otro.
- El API Gateway publica el mismo [contrato](../../compartido/contrato/openapi.yaml) en el puerto de esta arquitectura.
- Docker Compose levanta todos los servicios para desarrollo.

## A favor y en contra

| A favor | En contra |
| --- | --- |
| Cada servicio escala y se despliega por separado. | Mucha más infraestructura: red, gateway, mensajería y monitoreo. |

## Diagrama de bajo nivel

Pendiente (fase 1). Va en esta carpeta como `diagrama-bajo-nivel.md`.

## Definición de sincronizada

Esta arquitectura está sincronizada cuando pasa el 100 % de las [pruebas de aceptación](../../compartido/pruebas-aceptacion/).
