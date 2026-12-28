# Camello (Arquitectura de Software · Grupo 2)

Plataforma para conectar estudiantes de la Universidad Central del Ecuador con trabajos fijos de pocas horas relacionados con su carrera que no choquen con sus clases, construida en siete arquitecturas sincronizadas.

Idioma: ESPAÑOL (código de dominio, comentarios, commits, pull requests y textos de la interfaz en español; términos técnicos propios de frameworks o patrones se mantienen en inglés, según `CONTRIBUTING.md`)

## Git y Jira

- Clave de Jira: `CAM`
- Cuenta de Jira (servidor MCP): `jira-camello-uce`
- Rama base: `dev`

## Estructura

- `docs/`: visión, dominio, diagramas, decisiones de arquitectura (ADR) y criterios de comparación
- `compartido/`: contrato de API (OpenAPI) y pruebas de aceptación compartidas por las siete arquitecturas
- `web/`: aplicación web única (React) que apunta a cualquiera de los siete backends
- `arquitecturas/`: un backend por cada arquitectura (`01-monolitica` a `07-eventos`)
- `datos/`: datos de ejemplo que cargan todas las arquitecturas
- `.github/`: plantilla de pull request y flujos de integración continua

## Reglas del proyecto

- Seguir `CONTRIBUTING.md`: una rama por ticket (`tipo/CAM-n-descripcion-corta`), Conventional Commits en español y pull request hacia `dev`.
- Ningún cambio se realiza sin tarjeta en Jira y nadie aprueba su propio pull request.
