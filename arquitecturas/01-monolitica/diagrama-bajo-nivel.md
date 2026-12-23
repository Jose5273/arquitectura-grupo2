# Bajo nivel: monolito

**Pregunta que responde:** ¿qué clases hay y quién llama a quién?

```mermaid
flowchart TB
    subgraph APP["Una sola aplicación, puerto 8081"]
    subgraph CU[Cuentas]
        direction TB
        CU0["CuentaControlador"]
        CU1["CuentaServicio"]
        CU2["Correo institucional"]
        CU3["CuentaRepositorio"]
        CU0 --> CU1
        CU1 --> CU2
        CU2 --> CU3
    end
    subgraph OF[Ofertas]
        direction TB
        OF0["OfertaControlador"]
        OF1["OfertaServicio"]
        OF2["Turno"]
        OF3["OfertaRepositorio"]
        OF0 --> OF1
        OF1 --> OF2
        OF2 --> OF3
    end
    subgraph EM[Emparejamiento]
        direction TB
        EM0["RecomendacionControlador"]
        EM1["EmparejamientoServicio"]
        EM2["Choque y afinidad"]
        EM3["OcupacionRepositorio"]
        EM0 --> EM1
        EM1 --> EM2
        EM2 --> EM3
    end
    subgraph PO[Postulaciones]
        direction TB
        PO0["PostulacionControlador"]
        PO1["PostulacionServicio"]
        PO2["Reglas de calificación"]
        PO3["PostulacionRepositorio"]
        PO0 --> PO1
        PO1 --> PO2
        PO2 --> PO3
    end
    end
    BD[("Una sola PostgreSQL")]
    PO1 -.-> EM1
    PO1 -.-> OF1
    PO1 -.-> CU1
    EM1 -.-> OF1
    EM1 -.-> CU1
    OF1 -.-> CU1
    CU3 --> BD
    OF3 --> BD
    EM3 --> BD
    PO3 --> BD
```

- Cada carpeta tiene su controlador, su servicio, sus reglas y su repositorio.
- Las flechas punteadas son llamadas entre servicios y van en un solo sentido: Postulaciones puede usar a los otros tres, pero Cuentas no conoce a nadie. Así no se llaman en círculo.
- Cada servicio lee solo sus tablas, y eso facilita separarlos después.

Los nombres de las clases son una propuesta.
