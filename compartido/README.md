# Compartido

Lo que las siete arquitecturas comparten. Es lo que las mantiene **sincronizadas** ([ADR 0003](../docs/adr/0003-contrato-y-pruebas-compartidas.md)).

| Carpeta | Contenido |
| --- | --- |
| [`contrato/`](contrato/) | El contrato OpenAPI: endpoints, datos de entrada y de salida |
| [`pruebas-aceptacion/`](pruebas-aceptacion/) | Las pruebas que cada backend debe pasar al 100 % |

## Regla

Un cambio aquí afecta a las siete arquitecturas. Se hace siempre en un pull request propio, con revisión de al menos dos integrantes, y se avisa al grupo antes de fusionarlo.
