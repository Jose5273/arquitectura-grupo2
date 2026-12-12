# Limpia (Clean Architecture)

- **Estado:** Por confirmar con el ingeniero
- **Responsable:** por asignar
- **Puerto local:** 8086

## La idea

Círculos concéntricos: entidades en el centro, casos de uso alrededor, luego adaptadores de interfaz y, por fuera, frameworks y controladores. Las dependencias siempre apuntan hacia el centro.

## Reglas que debe cumplir

- `entidades/` no depende de nada.
- `casos-de-uso/` solo depende de entidades.
- Frameworks y base de datos están en el círculo exterior.
- La regla de dependencia se verifica con ArchUnit.

## A favor y en contra

| A favor | En contra |
| --- | --- |
| Separa muy bien el negocio de la tecnología. | Parecida a la hexagonal: hay que explicar bien la diferencia. |

## Diagrama de bajo nivel

Pendiente (fase 1). Va en esta carpeta como `diagrama-bajo-nivel.md`.

## Definición de sincronizada

Esta arquitectura está sincronizada cuando pasa el 100 % de las [pruebas de aceptación](../../compartido/pruebas-aceptacion/).
