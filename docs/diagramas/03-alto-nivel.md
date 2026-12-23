# Alto nivel (C4)

## Nivel 1: contexto

**Pregunta que responde:** ¿quién usa Camello y con qué otros sistemas habla?

```mermaid
flowchart LR
    EST[Estudiante]
    EMP[Empleador]
    CAM["<b>Camello</b><br>Junta a estudiantes de la UCE con<br>negocios que ofrecen trabajos fijos"]
    COR["Servicio de correo<br>Entrega los códigos"]
    MAP["Google Maps<br>Muestra cómo llegar"]
    EST -- busca y postula --> CAM
    EMP -- publica y elige --> CAM
    CAM -- envía el código --> COR
    CAM -- abre la ruta --> MAP
```

La base de datos no aparece porque en este nivel Camello se ve por fuera. Aparece en el siguiente.

## Nivel 2: contenedores

**Pregunta que responde:** ¿qué piezas se encienden y cómo se conectan?

```mermaid
flowchart LR
    EST[Estudiante]
    EMP[Empleador]
    subgraph CAMELLO[Camello]
        WEB["<b>Web</b><br>React y TypeScript<br>La misma para todas las arquitecturas"]
        API["<b>API</b><br>Java y Spring Boot<br>Un puerto por arquitectura"]
        BD[("<b>PostgreSQL</b>")]
        FOT["<b>Fotos</b><br>Carpeta en un volumen"]
    end
    COR[Servicio de correo]
    MAP[Google Maps]
    EST --> WEB
    EMP --> WEB
    WEB -- HTTPS y JSON --> API
    API -- SQL --> BD
    API -- archivos --> FOT
    API -- envía códigos --> COR
    WEB -- abre la ruta --> MAP
```

Al pasar de una arquitectura a otra solo cambia la caja **API**: en modular y hexagonal cambia por dentro, y en microservicios se divide en varias, cada una con su base. La web y el [contrato](../../compartido/contrato/openapi.yaml) quedan iguales.
