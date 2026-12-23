# Modelo de datos

**Pregunta que responde:** ¿qué guardamos y cómo se relaciona?

Los nombres de las tablas son una propuesta: se confirman al escribir las migraciones.

## Tablas principales

```mermaid
erDiagram
    CUENTA ||--o| ESTUDIANTE : "es"
    CUENTA ||--o| NEGOCIO : "administra"
    ESTUDIANTE ||--o{ CLASE : "tiene"
    ESTUDIANTE ||--o{ POSTULACION : "envía"
    NEGOCIO ||--o{ OFERTA : "publica"
    OFERTA ||--o{ POSTULACION : "recibe"
    POSTULACION ||--o| TRABAJO : "se convierte en"
    TRABAJO ||--o{ CALIFICACION : "recibe"

    CUENTA {
        id id PK
        texto rol
        texto nombre
        texto correo UK
        booleano correo_verificado
        texto foto_url
    }
    ESTUDIANTE {
        id cuenta_id PK, FK
        texto carrera
        entero semestre
        texto sector "opcional y privado"
    }
    NEGOCIO {
        id cuenta_id PK, FK
        texto nombre
        texto tipo
        texto barrio
        texto direccion
    }
    CLASE {
        id id PK
        id estudiante_id FK
        texto dia
        hora desde
        hora hasta
        texto materia
    }
    OFERTA {
        id id PK
        id negocio_id FK
        texto titulo
        texto categoria
        texto tipo_turno
        texto dia_o_fecha
        hora desde
        hora hasta
        decimal pago_por_dia
        texto estado
    }
    POSTULACION {
        id id PK
        id oferta_id FK
        id estudiante_id FK
        texto estado
        entero afinidad "en cuatro partes"
        fecha enviada_en
    }
    TRABAJO {
        id id PK
        id postulacion_id FK, UK
        texto estado
    }
    CALIFICACION {
        id id PK
        id trabajo_id FK
        texto autor
        texto periodo
        entero nota
        texto comentario
    }
```

- Una **postulación** es única por oferta y estudiante.
- Una **calificación** es única por trabajo, autor y periodo.
- El **trabajo** es otra tabla y no un estado más, porque la postulación termina cuando aceptan al estudiante y ahí empieza algo distinto, con su propio avance y sus notas.

## Tablas de apoyo

| Parte | Tabla | Qué guarda | Relación |
| --- | --- | --- | --- |
| Cuentas | `codigo_ingreso` | El código protegido con hash, cuándo vence y los intentos | `cuenta` 1 a N |
| Cuentas | `sesion` | El hash del token de renovación y si se cerró | `cuenta` 1 a N |
| Cuentas | `estudiante_habilidad` | Cada habilidad que sabe | `estudiante` 1 a N |
| Cuentas | `eleccion` | El gusto elegido en cada ronda del juego | `estudiante` 1 a 6 |
| Cuentas | `negocio_rasgo` | Estilos, promesas y en qué busca ayuda | `negocio` 1 a N |
| Ofertas | `oferta_habilidad` | Cada habilidad que pide | `oferta` 1 a N |
| Ofertas | `oferta_tarea` | Qué hay que hacer, en orden | `oferta` 1 a N |
| Catálogos | `barrio` | Latitud, longitud y kilómetros desde la UCE | `negocio.barrio` y `estudiante.sector` |
| Emparejamiento | `oferta_guardada` | Qué estudiante guardó qué oferta | une `estudiante` y `oferta` |
| Emparejamiento | `bloque_ocupado` | Horario de cada trabajo aceptado | `estudiante` 1 a N |
| Emparejamiento | `experiencia` | Trabajos terminados por categoría | `estudiante` 1 a N |
| Postulaciones | `calificacion_etiqueta` | «Fue puntual», «Pagó a tiempo» y otras | `calificacion` 1 a N |
