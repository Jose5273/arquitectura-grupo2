# Capas (N capas)

- **Estado:** Por confirmar con el ingeniero
- **Responsable:** por asignar
- **Puerto local:** 8085

## La idea

La clásica división en capas horizontales: presentación, negocio y acceso a datos. Cada capa solo conoce a la de abajo.

## Reglas que debe cumplir

- Capas `presentacion/`, `negocio/` y `datos/`.
- Una capa solo llama a la inmediatamente inferior.
- Las reglas entre capas se verifican con ArchUnit.

## A favor y en contra

| A favor | En contra |
| --- | --- |
| Muy conocida y fácil de explicar. | El negocio suele depender de la base de datos, al revés de la hexagonal. |

## Diagrama de bajo nivel

Pendiente (fase 1). Va en esta carpeta como `diagrama-bajo-nivel.md`.

## Definición de sincronizada

Esta arquitectura está sincronizada cuando pasa el 100 % de las [pruebas de aceptación](../../compartido/pruebas-aceptacion/).
