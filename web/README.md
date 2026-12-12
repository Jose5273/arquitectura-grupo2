# Web

La única aplicación web del proyecto, en **React**. Funciona con cualquiera de los siete backends, porque todos cumplen el mismo [contrato](../compartido/contrato/openapi.yaml).

## Idea clave

El backend se elige con una variable de entorno, sin tocar el código:

```bash
VITE_API_URL=http://localhost:8083   # por ejemplo, la arquitectura hexagonal
```

En la demo, un selector permite cambiar de arquitectura en vivo.

## Pantallas de la versión 1

- Registro e inicio de sesión.
- Perfil del estudiante: horario de clases y zona.
- Lista de ofertas compatibles con el horario, ordenadas por cercanía.
- Detalle de la oferta y contacto con el publicador.
- Publicación de ofertas para negocios.

## Estado

Pendiente: se crea en la fase 2 (Referencia). La web debe ser *responsive*, porque muchos estudiantes la abrirán desde el celular.
