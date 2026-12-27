# Bajo nivel: monolito

**Pregunta que responde:** ¿qué clases hay y quién llama a quién?

```mermaid
flowchart TB
    subgraph APP["Una sola aplicación, puerto 8081"]
    subgraph CU[Cuentas]
        direction TB
        CU0["CuentaControlador"]
        CU1["CuentaServicio"]
        CU2["SesionServicio"]
        CU3["EmisorDeCodigos"]
        CU4["ReglasDeCuenta y ReglasDeCodigo"]
        CU5["ReglasDeSesion"]
        CU6["TokensDeSesion"]
        CU7["AlmacenDeFotosLocal"]
        CU8["CorreoDePruebaLocal"]
        CU9["CuentaRepositorio"]
        CU10["CodigoRepositorio"]
        CU11["SesionRepositorio"]
        CU12["EstudianteControlador"]
        CU13["EstudianteServicio"]
        CU14["ReglasDePerfilEstudiante"]
        CU15["EstudianteRepositorio"]
        CU16["NotasDeEstudiantes (puerto)"]
        CU0 --> CU1
        CU0 --> CU2
        CU1 --> CU4
        CU1 --> CU3
        CU1 --> CU7
        CU1 --> CU9
        CU2 --> CU5
        CU2 --> CU3
        CU2 --> CU6
        CU2 --> CU10
        CU2 --> CU11
        CU3 --> CU4
        CU3 --> CU8
        CU12 --> CU13
        CU13 --> CU14
        CU13 --> CU15
        CU13 --> CU16
        CU13 --> CU9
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
        PO4["NotasDeEstudiantesServicio"]
        PO0 --> PO1
        PO1 --> PO2
        PO2 --> PO3
        PO4 --> PO3
    end
    end
    BD[("Una sola PostgreSQL")]
    PO1 -.-> EM1
    PO1 -.-> OF1
    PO1 -.-> CU1
    EM1 -.-> OF1
    EM1 -.-> CU1
    OF1 -.-> CU1
    PO4 -. "implementa el puerto" .-> CU16
    CU9 --> BD
    CU10 --> BD
    CU11 --> BD
    CU15 --> BD
    OF3 --> BD
    EM3 --> BD
    PO3 --> BD
```

- Cada carpeta tiene su controlador, su servicio, sus reglas y su repositorio.
- En Cuentas, `ReglasDeCuenta`, `ReglasDeCodigo`, `ReglasDeSesion`, `ReglasDePerfilEstudiante` y `TokensDeSesion` no dependen de Spring ni de la base de datos; `AutenticacionInterceptor` comprueba el `Bearer` y el rol antes de entrar a los controladores.
- Las llamadas entre módulos van en un solo sentido: Postulaciones puede usar a los otros tres y los demás no conocen a Postulaciones. La única inversión es el puerto `NotasDeEstudiantes`, definido en Cuentas e implementado por `NotasDeEstudiantesServicio` en Postulaciones: Cuentas no lee la tabla `calificacion` y así no hay ciclo de dependencias.
- Cada servicio lee solo sus tablas, y eso facilita separarlos después. `EstudianteRepositorio` atiende `estudiante`, `clase`, `estudiante_habilidad` y `eleccion`; la nota visible la sigue calculando `NotaRepositorio` en Postulaciones y llega a Cuentas por el puerto.
- `EstudianteServicio` devuelve el sector solo en `/estudiantes/yo` a su dueño; `ConsultaDeCuentasServicio` no lo expone a las otras partes ni se escribe en los registros.
- `ConsultaDeCuentasServicio` entrega a las otras partes el perfil del estudiante y los datos del local. Emparejamiento usa el sector para saber qué queda cerca, pero no lo devuelve.
- `EvaluadorDeOfertas` junta el choque, la afinidad y la cercanía. No depende de Spring ni de la base de datos.
- Al aceptar, `PostulacionServicio` guarda en una sola transacción la decisión, el trabajo, el horario ocupado y la oferta cerrada. Si algo falla, no se guarda nada.
- `EstadoDeTrabajo` y `PeriodoDeCalificacion` dicen cuándo avanza un trabajo y qué mes se califica. Tampoco dependen de Spring ni de la base de datos.
- Un trabajo semanal que ya terminó solo se puede calificar por su último mes.

Los nombres de las clases son una propuesta.
