# Camello · Arquitectura de Software, Grupo 2

Camello ayuda a estudiantes de la Universidad Central del Ecuador a encontrar trabajos fijos de pocas horas, relacionados con su carrera, que no choquen con sus clases. Los negocios publican lo que necesitan y eligen entre estudiantes con correo institucional verificado.

La misma aplicación se construye en **siete arquitecturas sincronizadas**: mismo dominio, mismo contrato de API y mismas pruebas de aceptación. Al final las comparamos con métricas, para responder con datos qué arquitectura le conviene al proyecto.

## Estado actual

**Fase 0: Descubrir.** Todavía no hay código. Primero acordamos el dominio (DDD estratégico) y los diagramas; recién después se programa. La ruta completa está en [docs/ruta.md](docs/ruta.md).

## Estructura del repositorio

| Carpeta | Qué contiene |
| --- | --- |
| [`docs/`](docs/) | Visión, dominio, diagramas, decisiones de arquitectura (ADR) y criterios de comparación |
| [`compartido/`](compartido/) | Lo que las siete arquitecturas comparten: contrato de API y pruebas de aceptación |
| [`web/`](web/) | La única aplicación web (React), que puede apuntar a cualquiera de los siete backends |
| [`arquitecturas/`](arquitecturas/) | Un backend por arquitectura, cada uno en su carpeta |
| [`datos/`](datos/) | Datos de ejemplo que cargan todas las arquitecturas |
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

## Ramas

```text
feature/CAM-n-...  ──►  dev  ──►  qa  ──►  main
```

- `dev`: integración diaria. Todo pull request apunta aquí.
- `qa`: versión estable para revisar al cierre de cada sprint.
- `main`: solo recibe cambios después de la aprobación del ingeniero.

## Equipo

Grupo 2 · Arquitectura de Software · Carrera de Sistemas de la Información · Facultad de Ingeniería y Ciencias Aplicadas · Universidad Central del Ecuador.

| Integrante | Rol |
| --- | --- |
| Jhon Ávila | Coordinación del proyecto |
| Alexander Chicango | Por asignar |
| José Cuadro | Por asignar |
| Bruno Sampedro | Por asignar |

## Verificación local (equivalente al CI)

Para correr en tu computadora las mismas validaciones de `.github/workflows/ci.yml`:

- **Contrato OpenAPI:**
  ```bash
  npx --yes @redocly/cli lint compartido/contrato/openapi.yaml --skip-rule no-unused-components --skip-rule info-license --skip-rule security-defined
  ```
- **Backend (Java 21, cuando exista `pom.xml` o `build.gradle` en `arquitecturas/`):**
  ```bash
  ./mvnw -B test   # o ./gradlew test --no-daemon
  ```
- **Frontend (Node 20, cuando exista `package.json` en `web/`):**
  ```bash
  npm ci && npm run build && npm test
  ```
