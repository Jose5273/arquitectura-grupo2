# Orientada a eventos

- **Estado:** Por confirmar con el ingeniero
- **Responsable:** por asignar
- **Puerto local:** 8087

## La idea

Los componentes se comunican publicando y escuchando **eventos de dominio** (`OfertaPublicada`, `OfertaMarcadaComoSospechosa`) a través de un broker de mensajes, en lugar de llamarse directamente.

## Reglas que debe cumplir

- Los componentes no se llaman entre sí: publican y consumen eventos.
- Cada evento tiene un esquema versionado.
- Un broker de mensajes (RabbitMQ o Kafka) une a los componentes.
- La API hacia la web sigue el mismo contrato único.

## A favor y en contra

| A favor | En contra |
| --- | --- |
| Muy desacoplada; agregar un consumidor nuevo no toca a los demás. | Más difícil de depurar y de seguir el flujo completo. |

## Diagrama de bajo nivel

Pendiente (fase 1). Va en esta carpeta como `diagrama-bajo-nivel.md`.

## Definición de sincronizada

Esta arquitectura está sincronizada cuando pasa el 100 % de las [pruebas de aceptación](../../compartido/pruebas-aceptacion/).
