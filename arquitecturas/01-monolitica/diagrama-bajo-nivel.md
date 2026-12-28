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
        CU17["NegocioControlador"]
        CU18["NegocioServicio"]
        CU19["ReglasDePerfilNegocio"]
        CU20["NegocioRepositorio"]
        CU21["HistorialDelNegocio (puerto)"]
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
        CU17 --> CU18
        CU18 --> CU19
        CU18 --> CU20
        CU18 --> CU21
        CU18 --> CU9
    end
    subgraph OF[Ofertas]
        direction TB
        OF0["OfertaControlador"]
        OF1["OfertaServicio"]
        OF2["Turno"]
        OF3["OfertaRepositorio"]
        OF4["ReglasDeOferta"]
        OF0 --> OF1
        OF1 --> OF2
        OF1 --> OF4
        OF1 --> OF3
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
        PO5["HistorialDelNegocioServicio"]
        PO6["NotaRepositorio"]
        PO0 --> PO1
        PO1 --> PO2
        PO2 --> PO3
        PO4 --> PO6
        PO5 --> PO6
    end
    end
    BD[("Una sola PostgreSQL")]
    PO1 -.-> EM1
    PO1 -.-> OF1
    PO1 -.-> CU1
    EM1 -.-> OF1
    EM1 -.-> CU1
    OF1 -.-> CU1
    PO5 -.-> OF1
    PO4 -. "implementa el puerto" .-> CU16
    PO5 -. "implementa el puerto" .-> CU21
    CU9 --> BD
    CU10 --> BD
    CU11 --> BD
    CU15 --> BD
    CU20 --> BD
    OF3 --> BD
    EM3 --> BD
    PO3 --> BD
    PO6 --> BD
```

- Cada carpeta tiene su controlador, su servicio, sus reglas y su repositorio.
- En Cuentas, `ReglasDeCuenta`, `ReglasDeCodigo`, `ReglasDeSesion`, `ReglasDePerfilEstudiante`, `ReglasDePerfilNegocio` y `TokensDeSesion` no dependen de Spring ni de la base de datos; `AutenticacionInterceptor` comprueba el `Bearer` y el rol antes de entrar a los controladores.
- Las llamadas entre módulos van en un solo sentido: Postulaciones puede usar a los otros tres y los demás no conocen a Postulaciones. Las únicas inversiones son los puertos `NotasDeEstudiantes` e `HistorialDelNegocio`, definidos en Cuentas e implementados en Postulaciones por `NotasDeEstudiantesServicio` e `HistorialDelNegocioServicio`: Cuentas no lee las tablas `trabajo`, `postulacion` ni `calificacion` y así no hay ciclo de dependencias.
- Cada servicio lee solo sus tablas, y eso facilita separarlos después. `EstudianteRepositorio` atiende `estudiante`, `clase`, `estudiante_habilidad` y `eleccion`; `NegocioRepositorio` atiende `negocio`, `negocio_rasgo` y las columnas públicas de `cuenta` (dueña del módulo); la nota visible de estudiantes y negocios y los estudiantes que trabajaron los calcula `NotaRepositorio` en Postulaciones con `calificacion`, `trabajo` y `postulacion` (y los ids de oferta que presta Ofertas para el negocio), y llegan a Cuentas por los puertos.
- `EstudianteServicio` devuelve el sector solo en `/estudiantes/yo` a su dueño; `ConsultaDeCuentasServicio` no lo expone a las otras partes ni se escribe en los registros.
- `NegocioServicio` devuelve la dirección exacta y el correo solo en `/negocios/yo` a su dueño; `/negocios/{negocioId}` arma el perfil público sin dirección exacta ni correo. La revisión es simulada: pedirla deja el estado en `EN_REVISION`, no pedirla en un perfil nuevo deja `NO_PEDIDA`, y editar después no borra `EN_REVISION` ni `REVISADA`.
- `ConsultaDeCuentasServicio` entrega a las otras partes el perfil del estudiante y los datos del local. Emparejamiento usa el sector para saber qué queda cerca, pero no lo devuelve. Ofertas pide ahí el nombre y el barrio del negocio para armar cada oferta.
- En Ofertas, `ReglasDeOferta` valida los datos de la oferta y su foto sin Spring ni base de datos. `OfertaRepositorio` solo usa las tablas `oferta`, `oferta_habilidad` y `oferta_tarea`; la foto se guarda con el `AlmacenDeFotos` de Cuentas.
- `EvaluadorDeOfertas` junta el choque, la afinidad y la cercanía. No depende de Spring ni de la base de datos.
- Al aceptar, `PostulacionServicio` guarda en una sola transacción la decisión, el trabajo, el horario ocupado y la oferta cerrada. Si algo falla, no se guarda nada.
- `EstadoDeTrabajo` y `PeriodoDeCalificacion` dicen cuándo avanza un trabajo y qué mes se califica. Tampoco dependen de Spring ni de la base de datos.
- Un trabajo semanal que ya terminó solo se puede calificar por su último mes.

Los nombres de las clases son una propuesta.
