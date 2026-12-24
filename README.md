# Camello Â· Arquitectura de Software, Grupo 2

Camello ayuda a estudiantes de la Universidad Central del Ecuador a encontrar trabajos fijos de pocas horas, relacionados con su carrera, que no choquen con sus clases. Los negocios publican lo que necesitan y eligen entre estudiantes con correo institucional verificado.

La misma aplicaciÃ³n se construye en **siete arquitecturas sincronizadas**: mismo dominio, mismo contrato de API y mismas pruebas de aceptaciÃ³n. Al final las comparamos con mÃ©tricas, para responder con datos quÃ© arquitectura le conviene al proyecto.

## Estado actual

**Fase 0: Descubrir.** TodavÃ­a no hay cÃ³digo. Primero acordamos el dominio (DDD estratÃ©gico) y los diagramas; reciÃ©n despuÃ©s se programa. La ruta completa estÃ¡ en [docs/ruta.md](docs/ruta.md).

## Estructura del repositorio

| Carpeta | QuÃ© contiene |
| --- | --- |
| [`docs/`](docs/) | VisiÃ³n, dominio, diagramas, decisiones de arquitectura (ADR) y criterios de comparaciÃ³n |
| [`compartido/`](compartido/) | Lo que las siete arquitecturas comparten: contrato de API y pruebas de aceptaciÃ³n |
| [`web/`](web/) | La Ãºnica aplicaciÃ³n web (React), que puede apuntar a cualquiera de los siete backends |
| [`arquitecturas/`](arquitecturas/) | Un backend por arquitectura, cada uno en su carpeta |
| [`datos/`](datos/) | Datos de ejemplo que cargan todas las arquitecturas |
| [`.github/`](.github/) | Plantilla de pull request y flujos de integraciÃ³n continua |

## Las siete arquitecturas

| # | Arquitectura | Estado |
| --- | --- | --- |
| 01 | [MonolÃ­tica](arquitecturas/01-monolitica/) | Confirmada |
| 02 | [Monolito modular](arquitecturas/02-monolito-modular/) | Confirmada |
| 03 | [Hexagonal](arquitecturas/03-hexagonal/) | Confirmada |
| 04 | [Microservicios](arquitecturas/04-microservicios/) | Confirmada |
| 05 | [Capas (N capas)](arquitecturas/05-capas/) | Por confirmar con el ingeniero |
| 06 | [Limpia (Clean)](arquitecturas/06-limpia/) | Por confirmar con el ingeniero |
| 07 | [Orientada a eventos](arquitecturas/07-eventos/) | Por confirmar con el ingeniero |

## CÃ³mo empezar

1. Lee la [visiÃ³n del proyecto](docs/vision.md).
2. Lee la [guÃ­a de contribuciÃ³n](CONTRIBUTING.md): ahÃ­ estÃ¡ cÃ³mo viaja una tarea de Jira a QA.
3. Clona el repositorio y trabaja siempre desde `dev`:

```bash
git clone https://github.com/arquitectura-grupo2-uce/arquitectura-grupo2.git
cd arquitectura-grupo2
git switch dev
```

## Ramas

```text
feature/CAM-n-...  â”€â”€â–º  dev  â”€â”€â–º  qa  â”€â”€â–º  main
```

- `dev`: integraciÃ³n diaria. Todo pull request apunta aquÃ­.
- `qa`: versiÃ³n estable para revisar al cierre de cada sprint.
- `main`: solo recibe cambios despuÃ©s de la aprobaciÃ³n del ingeniero.

## Equipo

Grupo 2 Â· Arquitectura de Software Â· Carrera de Sistemas de la InformaciÃ³n Â· Facultad de IngenierÃ­a y Ciencias Aplicadas Â· Universidad Central del Ecuador.

| Integrante | Rol |
| --- | --- |
| Jhon Ãvila | CoordinaciÃ³n del proyecto |
| Alexander Chicango | Por asignar |
| JosÃ© Cuadro | Por asignar |
| Bruno Sampedro | Por asignar |

## VerificaciÃ³n local (equivalente al CI)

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
