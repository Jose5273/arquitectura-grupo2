# Casos de uso

**Pregunta que responde:** ¿quién puede hacer qué en Camello?

```mermaid
flowchart LR
    EST[Estudiante]
    EMP[Empleador]
    PER[Persona con cuenta]
    COR[Servicio de correo]
    EST -. es una .-> PER
    EMP -. es una .-> PER

    subgraph CAMELLO[Camello]
        BUS([Buscar trabajos])
        VER([Ver la propuesta y el negocio])
        GUA([Guardar una oferta])
        LLE([Ver cómo llegar])
        POS([Postular a una oferta])
        CHO([Revisar el choque de horario])
        PUB([Publicar una oferta])
        REV([Revisar o rechazar postulantes])
        ACE([Aceptar a un postulante])
        AVA([Marcar el avance del trabajo])
        CRE([Crear cuenta])
        ENT([Entrar con código])
        PRF([Completar mi perfil])
        TRA([Ver mis trabajos])
        CAL([Calificar])
    end

    EST --- BUS
    EST --- VER
    EST --- POS
    EMP --- PUB
    EMP --- REV
    EMP --- ACE
    EMP --- AVA
    PER --- CRE
    PER --- ENT
    PER --- PRF
    PER --- TRA
    PER --- CAL
    CRE --- COR
    ENT --- COR
    POS -. include .-> CHO
    ACE -. include .-> CHO
    GUA -. extend .-> VER
    LLE -. extend .-> VER
```

## Cómo leerlo

- El **estudiante** y el **empleador** heredan de «Persona con cuenta»: los dos pueden hacer todo lo que está unido a ella.
- **Include** ocurre siempre: no se puede postular ni aceptar sin revisar el choque de horario.
- **Extend** ocurre a veces: desde la propuesta se puede guardar la oferta o ver cómo llegar, pero no es obligatorio.
- El **servicio de correo** es un actor secundario, porque está fuera de Camello y entrega el código. Google Maps no lo es, porque Camello solo abre un enlace.
- Elegir el sector donde vive el estudiante es un paso dentro de «Completar mi perfil».
