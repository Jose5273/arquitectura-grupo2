# Web

La única aplicación web del proyecto, en **React**. Funciona con cualquiera de los siete backends, porque todos cumplen el mismo [contrato](../compartido/contrato/openapi.yaml).

## Idea clave

El backend se elige con una variable de entorno, sin tocar el código:

```bash
VITE_API_URL=http://localhost:8083   # por ejemplo, la arquitectura hexagonal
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

## Estado

Pendiente: se crea en la fase 2 (Referencia). La web debe ser *responsive*, porque muchos estudiantes la abrirán desde el celular.
