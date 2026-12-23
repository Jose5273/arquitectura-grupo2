# Bajo nivel: hexagonal

**Pregunta que responde:** ¿cómo protegemos las reglas de la tecnología?

```mermaid
flowchart LR
    WEB["Controlador web<br>adaptador"]
    PRU["Pruebas<br>adaptador"]
    subgraph HEX[Aplicación, puerto 8083]
        PE{{"Postular<br>puerto de entrada"}}
        CAS["<b>Casos de uso</b><br>Postular, Aceptar, Publicar"]
        DOM["<b>Dominio</b><br>Oferta, Turno, Postulación, Afinidad"]
        P1{{"Repositorio<br>puerto de salida"}}
        P2{{"EnviadorDeCorreo<br>puerto de salida"}}
        P3{{"AlmacenDeFotos<br>puerto de salida"}}
        PE --- CAS
        CAS --> DOM
        CAS --> P1
        CAS --> P2
        CAS --> P3
    end
    BD["PostgreSQL con JPA<br>adaptador"]
    COR["Servicio de correo<br>adaptador"]
    FOT["Fotos en disco<br>adaptador"]
    WEB --> PE
    PRU --> PE
    BD -. implementa .-> P1
    COR -. implementa .-> P2
    FOT -. implementa .-> P3
```

- El **puerto** es la interfaz: dice qué se necesita. El **adaptador** lo cumple con una tecnología.
- Todas las dependencias apuntan hacia adentro. Si cambiamos PostgreSQL, se cambia el adaptador y el dominio no se entera.
- Las pruebas entran por el mismo puerto que la web, sin levantar la base de datos.
