# Web

La única aplicación web del proyecto, en **React**. Funciona con cualquiera de los siete backends, porque todos cumplen el mismo [contrato](../compartido/contrato/openapi.yaml).

## Idea clave

El backend se elige con una variable de entorno, sin tocar el código:

```bash
VITE_API_URL=http://localhost:8083/v1   # por ejemplo, la arquitectura hexagonal
```

En la demo, un selector permite cambiar de arquitectura en vivo.

## Pantallas de la versión 1

**Para todos:** ingreso con código, creación de cuenta y creación de perfil.

**Estudiante**

- Inicio con sus trabajos y su calendario.
- Trabajos disponibles, con choque de horario y afinidad.
- Detalle de la propuesta y perfil del negocio.
- Aceptados, historial, calificaciones y perfil.

**Empleador**

- Inicio con sus ofertas y publicación de trabajos.
- Postulantes, equipo y calificaciones.
- Perfil del negocio.

## Cómo ejecutarla

Necesita Node 20.19 o superior.

```bash
cd web
npm install
npm run dev
```

| Comando | Para qué |
| --- | --- |
| `npm run build` | Revisa los tipos y compila |
| `npm test` | Ejecuta las pruebas |
| `npm run generar:tipos` | Vuelve a crear `src/api/tipos.ts` cuando cambia el contrato |

## Estructura

| Carpeta de `src/` | Qué contiene |
| --- | --- |
| `app/` | Inicio de la aplicación y sesión |
| `rutas/` | Qué página abre cada dirección |
| `plantillas/` | Marco común de las páginas: menú de estudiante y de empleador |
| `api/` | Lo único que conoce al backend: dirección, cliente y tipos del contrato |
| `api/ejemplos/` | Respuestas de ejemplo para trabajar sin backend |
| `componentes/` | Piezas visuales que usan varias páginas |
| `hooks/` | Lógica de React que usan varias páginas |
| `validadores/` | Reglas de los formularios, sin React ni navegador |
| `utilidades/` | Funciones pequeñas, como dar formato a fechas y dinero, sin React ni navegador |
| `estilos/` | Colores y estilos generales |
| `paginas/cuentas/` | Ingreso, registro y creación de perfil |
| `paginas/trabajos/` | Trabajos disponibles, propuesta y perfil del negocio |
| `paginas/postulaciones/` | Aceptados, historial y calificación |
| `paginas/perfil/` | Mi perfil y guardados |
| `paginas/empleador/` | Pantallas del empleador |

Una página nunca llama al backend por su cuenta: siempre pasa por `api/`. Así la misma web sirve para todas las arquitecturas.

## Estado

Estructura creada. Faltan los menús, los componentes y el cliente de la API ([CAM-13](https://camello-uce.atlassian.net/browse/CAM-13)). La web debe ser *responsive*, porque muchos estudiantes la abrirán desde el celular.
