# Guía de contribución

Trabajamos como en un equipo de desarrollo real: el ingeniero revisa el tablero de Jira, las ramas, los commits y los pull requests. Esta guía explica cómo viaja una tarea desde Jira hasta QA.

## Idioma

Todo el proyecto va en **español**: documentación, commits, pull requests, tarjetas de Jira y nombres del dominio en el código (`Oferta`, `Estudiante`, `HorarioDeClases`). Las clases también: `CuentaControlador`, no `CuentaController`. Solo queda en inglés lo que ya viene con ese nombre en una herramienta, como `@RestController`, `pom.xml` o *pull request*.

## El ciclo de una tarea

### 1. Tarjeta en Jira

Ningún cambio se hace sin tarjeta. El [tablero](https://camello-uce.atlassian.net/jira/software/projects/CAM/boards/1) es de todos y muestra cómo va el trabajo hoy, así que la tarjeta se mueve el mismo día en que cambia. El formato está en [Tarjetas de Jira](#tarjetas-de-jira).

### 2. Rama desde `dev`

```bash
git switch dev
git pull
git switch -c feature/CAM-12-filtrar-ofertas-por-horario
```

Formato: `tipo/CAM-n-descripcion-corta`, en minúsculas y con guiones.

| Tipo | Para qué |
| --- | --- |
| `feature` | Funcionalidad nueva. En el commit se escribe `feat` |
| `fix` | Corrección de un error |
| `docs` | Documentación y diagramas |
| `test` | Pruebas |
| `refactor` | Mejora interna sin cambiar el comportamiento |
| `chore` | Configuración y mantenimiento |
| `ci` | Integración continua |

### 3. Commits claros

Usamos [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/), con la descripción en español:

```text
feat(CAM-12): filtrar ofertas por horario de clases
docs(CAM-7): agregar diagrama de contexto C4
fix(CAM-20): corregir el cálculo de distancia a la universidad
```

- Un commit = un cambio con sentido. Mejor varios commits pequeños que uno gigante.
- La descripción empieza con un verbo en infinitivo y en minúscula: «agregar», «corregir», «quitar». No lleva punto final.
- Tiene que entenderse sin abrir el código. «Cambios», «avance» o «arreglos varios» no dicen nada.
- Los archivos se agregan por su nombre, no con `git add .`.
- Cada uno hace sus commits desde su propia cuenta.

### 4. Pull request hacia `dev`

```bash
git push -u origin feature/CAM-12-filtrar-ofertas-por-horario
```

- El título usa el mismo formato del commit: `feat(CAM-12): filtrar ofertas por horario de clases`.
- Llena la plantilla del pull request. Hay un [ejemplo](#pull-requests) más abajo.
- Asigna a otro integrante como revisor.
- Un pull request resuelve una sola tarjeta.

### 5. Revisión y CI

- **Nadie aprueba su propio pull request.**
- **Si el CI está en rojo, no se fusiona.** Primero se arregla.
- Se fusiona con *merge commit* para conservar el historial.
- Quien revisa también comprueba que se siga esta guía. Si algo no la cumple, pide el cambio antes de aprobar.

### 6. Cierre en Jira

Cuando el pull request se fusiona, mueve la tarjeta a **Terminado** y pega el enlace como evidencia.

## Promociones entre ramas

| Paso | Cuándo | Quién |
| --- | --- | --- |
| `dev` → `qa` | Al cierre de cada sprint, con todo en verde | Coordinación |
| `qa` → `main` | Solo después de que el ingeniero aprueba en la exposición | Jhon revisa y fusiona |

Nadie sube cambios directo a `dev`, `qa` ni `main`.

## Nombres en el código

Las palabras del negocio salen del [lenguaje ubicuo](docs/dominio/lenguaje-ubicuo.md) y del [contrato](compartido/contrato/openapi.yaml). Si el contrato dice `Oferta`, no se escribe `Empleo` ni `Vacante`.

| Qué | Cómo | Ejemplo |
| --- | --- | --- |
| Paquete | Minúsculas, una carpeta por parte | `ec.edu.uce.camello.ofertas` |
| Clase | Mayúscula al inicio de cada palabra, en singular | `BloqueOcupado` |
| Controlador | Termina en `Controlador` | `OfertaControlador` |
| Servicio | Termina en `Servicio` | `OfertaServicio` |
| Repositorio | Termina en `Repositorio` | `OfertaRepositorio` |
| Datos que entran o salen | El nombre del contrato | `OfertaNueva`, `Recomendacion` |
| Método | Verbo en infinitivo; si el contrato ya le puso nombre, el mismo | `publicarOferta` |
| Prueba | El nombre de la clase y `Test` | `ChoqueTest` |
| Tabla y columna | Minúsculas, en singular y con guion bajo | `codigo_ingreso`, `enviada_en` |
| Migración | `V`, número, dos guiones bajos y descripción | `V1__crear_cuentas.sql` |
| Componente de React | Mayúscula al inicio de cada palabra | `TarjetaDeOferta.tsx` |

- En el código, las tablas y los archivos no se usan tildes ni ñ. En los textos que ve la gente, sí.
- Las pruebas terminan en `Test` porque Maven busca ese nombre. Si terminan en otra palabra, no las ejecuta y tampoco avisa.
- Una migración que ya está en `dev` no se modifica: se agrega otra con el número siguiente.
- Un comentario explica **por qué** se hizo algo. Lo que hace el código se entiende por sus nombres.

## Formato del código

El archivo `.editorconfig` ya define espacios, sangría y fin de línea, e IntelliJ y VS Code lo pueden seguir. Java usa 4 espacios y el resto 2. Antes del commit se da formato al archivo:

- **IntelliJ:** `Ctrl + Alt + L`
- **VS Code:** `Shift + Alt + F`

En VS Code hay que instalar la extensión EditorConfig.

## Tarjetas de Jira

El título empieza con un verbo en infinitivo: «Detectar el choque de horario». Todas usan las mismas secciones:

| Sección | Qué se escribe |
| --- | --- |
| **Objetivo** | Para qué sirve, en una frase |
| **Alcance** | Lo que se va a hacer, en puntos cortos |
| **Por dónde empezar** | El primer paso y el documento que ayuda |
| **Queda fuera** | Lo que no toca en esta tarjeta |
| **Operaciones del contrato** | Las que construye, por ejemplo `GET /recomendaciones/{ofertaId}` |
| **Terminado cuando** | Lo que se puede comprobar, no «que funcione bien» |
| **Revisor** | Quién aprueba el pull request |

Además lleva responsable, fecha, épica y sprint. Si una sección no aplica, se quita. [CAM-15](https://camello-uce.atlassian.net/browse/CAM-15) sirve de modelo.

## Pull requests

Así se ve uno bien llenado:

```markdown
## Qué cambia

Agrega la regla que revisa si una oferta choca con las clases o con los trabajos aceptados.

## Tarjeta de Jira

[CAM-15](https://camello-uce.atlassian.net/browse/CAM-15)

## Cómo probarlo

1. Entrar a `arquitecturas/01-monolitica`.
2. Ejecutar `./mvnw test`.
3. Ver en verde los casos de borde de `ChoqueTest`.
```

La lista de verificación se marca con sinceridad. Si algo falta, se deja sin marcar y se explica. Cuando cambia una pantalla, se agrega una captura.

## Documentación

Cada cosa vive en un solo lugar y los demás la enlazan. Si se copia en dos partes, con el tiempo se contradicen.

| Dónde | Qué va |
| --- | --- |
| **`compartido/contrato/`** | Cómo responde la API y las reglas del negocio |
| **`docs/`** | Visión, dominio, diagramas y decisiones |
| **README de cada carpeta** | Qué es, cómo se ejecuta y en qué estado está |
| **Jira** | Quién hace qué y para cuándo |
| **Confluence** | Acuerdos, reuniones, fechas y enlaces a lo anterior |

Para escribir:

- Se empieza por lo que el lector necesita saber y después van los detalles.
- Frases cortas y palabras comunes. Si aparece un término técnico, se explica la primera vez.
- Un solo título principal por archivo. En los títulos solo va con mayúscula la primera palabra y los nombres propios.
- Una tabla para comparar, una lista numerada para pasos y un párrafo para explicar.
- Las fechas de los documentos van como `AAAA-MM-DD`.
- Todo dato lleva su fuente.
- Los diagramas siguen los nombres y herramientas de [docs/diagramas](docs/diagramas/).
- Una decisión importante se escribe como [ADR](docs/adr/), con la plantilla.

Quien escribe un texto lo lee completo antes de subirlo y puede explicarlo.

## Definición de terminado

Una tarea está terminada cuando:

- [ ] Cumple el criterio de terminado de su tarjeta.
- [ ] Tiene pruebas, si cambia comportamiento.
- [ ] El CI está en verde.
- [ ] Otro integrante revisó y aprobó el pull request.
- [ ] La documentación o el diagrama que corresponde está actualizado.
- [ ] La tarjeta de Jira tiene el enlace al pull request.

## Para exponer

- Cada uno expone **solo lo que le toca** y dentro del tema general.
- Todo dato se dice con su fuente.
- Ensayamos antes de cada exposición.
- Cada uno debe poder correr el proyecto en su máquina y dibujar los diagramas de su parte.
