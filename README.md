# Camello · Arquitectura de Software, Grupo 2

Camello ayuda a estudiantes de la Universidad Central del Ecuador a encontrar trabajos fijos de pocas horas, relacionados con su carrera, que no choquen con sus clases. Los negocios publican lo que necesitan y eligen entre estudiantes con correo institucional verificado.

La misma aplicación se construye en **siete arquitecturas sincronizadas**: mismo dominio, mismo contrato de API y mismas pruebas de aceptación. Al final las comparamos con métricas, para responder con datos qué arquitectura le conviene al proyecto.

## Estado actual

**Fase 2: Referencia.** Estamos terminando el monolito y la web, que sirven de base para las demás arquitecturas. El dominio, los diagramas y el contrato ya están listos.

- El avance de cada persona está en el [registro del sprint 1](https://camello-uce.atlassian.net/wiki/spaces/CAM/pages/65987).
- Los acuerdos del grupo están en [Confluence](https://camello-uce.atlassian.net/wiki/spaces/CAM/overview).
- La ruta completa está en [docs/ruta.md](docs/ruta.md).

## Estructura del repositorio

| Carpeta | Qué contiene |
| --- | --- |
| [`docs/`](docs/) | Visión, dominio, diagramas, decisiones de arquitectura (ADR) y criterios de comparación |
| [`compartido/`](compartido/) | Lo que las siete arquitecturas comparten: contrato de API y pruebas de aceptación |
| [`web/`](web/) | La única aplicación web (React), que puede apuntar a cualquiera de los siete backends |
| [`arquitecturas/`](arquitecturas/) | Un backend por arquitectura, cada uno en su carpeta |
| [`datos/`](datos/) | Datos de ejemplo que cargan todas las arquitecturas |
| [`pruebas-carga/`](pruebas-carga/) | Escenario de k6 para medir latencia y peticiones por segundo |
| [`.github/`](.github/) | Plantilla de pull request y flujos de integración continua |

## Las siete arquitecturas

| # | Arquitectura | Estado |
| --- | --- | --- |
| 01 | [Monolítica](arquitecturas/01-monolitica/) | Confirmada |
| 02 | [Monolito modular](arquitecturas/02-monolito-modular/) | Confirmada |
| 03 | [Hexagonal](arquitecturas/03-hexagonal/) | Confirmada |
| 04 | [Microservicios](arquitecturas/04-microservicios/) | Confirmada |
| 05 | [Capas (N capas)](arquitecturas/05-capas/) | Por confirmar con el ingeniero |
| 06 | [Limpia (Clean)](arquitecturas/06-limpia/) | Por confirmar con el ingeniero |
| 07 | [Orientada a eventos](arquitecturas/07-eventos/) | Por confirmar con el ingeniero |

## Cómo empezar

1. Lee la [visión del proyecto](docs/vision.md).
2. Lee la [guía de contribución](CONTRIBUTING.md): ahí está cómo viaja una tarea de Jira a QA.
3. Clona el repositorio y trabaja siempre desde `dev`:

```bash
git clone https://github.com/arquitectura-grupo2-uce/arquitectura-grupo2.git
cd arquitectura-grupo2
git switch dev
```

4. Enciende el [monolito](arquitecturas/01-monolitica/README.md#cómo-ejecutarla) y la [web](web/README.md). La web también funciona sola, con datos de ejemplo.

## Ramas

```text
feature/CAM-n-...  ──►  dev  ──►  qa  ──►  main
```

- `dev`: integración diaria. Todo pull request apunta aquí.
- `qa`: versión estable para revisar al cierre de cada sprint.
- `main`: solo recibe cambios después de la aprobación del ingeniero.

## Equipo

Grupo 2 · Arquitectura de Software · Carrera de Sistemas de la Información · Facultad de Ingeniería y Ciencias Aplicadas · Universidad Central del Ecuador.

Los roles cambian en cada arquitectura para que los cuatro pasemos por todo. Jhon coordina el proyecto.

| Integrante | Monolito | Monolito modular | Hexagonal | Microservicios |
| --- | --- | --- | --- | --- |
| Jhon Ávila | Núcleo | Cuentas y ofertas | Frontend | DevOps y pruebas |
| Alexander Chicango | DevOps y pruebas | Núcleo | Cuentas y ofertas | Frontend |
| José Cuadro | Cuentas y ofertas | Frontend | DevOps y pruebas | Núcleo |
| Bruno Sampedro | Frontend | DevOps y pruebas | Núcleo | Cuentas y ofertas |

## Verificación local (equivalente al CI)

### Contrato OpenAPI
```bash
npx --yes @redocly/cli lint compartido/contrato/openapi.yaml --skip-rule no-unused-components --skip-rule info-license --skip-rule security-defined
```

### Backend (Java 21 y la base encendida)
```bash
cd arquitecturas/01-monolitica
./mvnw -B test
```

### Frontend (Node.js 24)
```bash
cd web
npm ci
npm run build
npm test
```
