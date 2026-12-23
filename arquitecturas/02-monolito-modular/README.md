# Monolito modular

- **Estado:** Confirmada
- **Responsable:** por asignar
- **Puerto local:** 8082

## La idea

Un solo despliegue, pero dividido por dentro en módulos que siguen los contextos delimitados del dominio (Cuentas, Ofertas, Emparejamiento y Postulaciones). Cada módulo expone una interfaz pública y esconde el resto.

## Reglas que debe cumplir

- Un módulo por contexto del [mapa de contextos](../../docs/dominio/mapa-de-contextos.md).
- Un módulo solo usa la interfaz pública de otro, nunca sus clases internas.
- Las reglas entre módulos se verifican en el CI (Spring Modulith o ArchUnit).

## A favor y en contra

| A favor | En contra |
| --- | --- |
| Orden de microservicios con la simpleza de un solo despliegue. | Exige disciplina: sin las pruebas de reglas, vuelve a ser un monolito acoplado. |

## Diagrama de bajo nivel

Está en [diagrama-bajo-nivel.md](diagrama-bajo-nivel.md).

## Definición de sincronizada

Esta arquitectura está sincronizada cuando pasa el 100 % de las [pruebas de aceptación](../../compartido/pruebas-aceptacion/).
