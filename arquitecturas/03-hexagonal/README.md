# Hexagonal (puertos y adaptadores)

- **Estado:** Confirmada
- **Responsable:** por asignar
- **Puerto local:** 8083

## La idea

El dominio queda en el centro y no depende de nada externo. Se comunica con el mundo a través de **puertos** (interfaces) que implementan **adaptadores**: web, base de datos, correo, almacenamiento de fotos.

## Reglas que debe cumplir

- `dominio/` no importa Spring, ni JPA, ni nada de infraestructura.
- Los casos de uso viven en `aplicacion/` y usan puertos de entrada y de salida.
- Los adaptadores (`adaptador/entrada/web`, `adaptador/salida/persistencia`) dependen del dominio, nunca al revés.
- Las reglas de dependencia se verifican con ArchUnit en el CI.

## A favor y en contra

| A favor | En contra |
| --- | --- |
| El dominio se prueba sin base de datos; cambiar una tecnología no toca el negocio. | Más clases e interfaces que en un monolito simple. |

## Diagrama de bajo nivel

Está en [diagrama-bajo-nivel.md](diagrama-bajo-nivel.md).

## Definición de sincronizada

Esta arquitectura está sincronizada cuando pasa el 100 % de las [pruebas de aceptación](../../compartido/pruebas-aceptacion/).
