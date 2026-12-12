# Guía de contribución

Trabajamos como en un equipo de desarrollo real: el ingeniero revisa el tablero de Jira, las ramas, los commits y los pull requests. Esta guía explica cómo viaja una tarea desde Jira hasta QA.

## Idioma

Todo el proyecto va en **español**: documentación, commits, pull requests, tarjetas de Jira y nombres del dominio en el código (`Oferta`, `Estudiante`, `HorarioDeClases`). Los términos técnicos propios de un framework o patrón se mantienen como son (`Controller`, `Repository`, `DTO`).

## El ciclo de una tarea

### 1. Tarjeta en Jira

Ningún cambio se hace sin tarjeta. Cada tarjeta tiene responsable, fecha, alcance, lo que queda fuera y criterio de terminado.

> La clave del proyecto en Jira será `CAM`. Si al crear el tablero queda otra, se actualiza esta guía y el flujo `validar-pr`.

### 2. Rama desde `dev`

```bash
git switch dev
git pull
git switch -c feature/CAM-12-filtrar-ofertas-por-horario
```

Formato: `tipo/CAM-n-descripcion-corta`, en minúsculas y con guiones.

| Tipo | Para qué |
| --- | --- |
| `feature` | Funcionalidad nueva |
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

Un commit = un cambio con sentido. Mejor varios commits pequeños que uno gigante.

### 4. Pull request hacia `dev`

```bash
git push -u origin feature/CAM-12-filtrar-ofertas-por-horario
```

- El título usa el mismo formato del commit: `feat(CAM-12): filtrar ofertas por horario de clases`.
- Llena la plantilla del pull request.
- Asigna a otro integrante como revisor.

### 5. Revisión y CI

- **Nadie aprueba su propio pull request.**
- **Si el CI está en rojo, no se fusiona.** Primero se arregla.
- Se fusiona con *merge commit* para conservar el historial.

### 6. Cierre en Jira

Mueve la tarjeta a terminado y pega el enlace del pull request como evidencia.

## Promociones entre ramas

| Paso | Cuándo | Quién |
| --- | --- | --- |
| `dev` → `qa` | Al cierre de cada sprint, con todo en verde | Coordinación |
| `qa` → `main` | Solo después de que el ingeniero aprueba en la exposición | Coordinación |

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
