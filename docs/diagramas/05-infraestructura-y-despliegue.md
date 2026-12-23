# Infraestructura y despliegue

**Pregunta que responde:** ¿dónde corre cada cosa y cómo llega el código?

## El camino del código

```mermaid
flowchart LR
    RAM["Rama<br>tipo/CAM-n-descripcion"] --> PR["Pull request<br>hacia dev"]
    PR --> GA["GitHub Actions<br>revisa el título y la rama"]
    GA --> REV["Revisión<br>de otro integrante"]
    REV --> DEV["dev<br>integrado"]
    DEV --> QA[qa]
    QA --> MAIN["main<br>con aprobación del ingeniero"]
```

Cuando haya código, GitHub Actions también compilará y correrá las pruebas.

## En la computadora de cada integrante

```mermaid
flowchart LR
    NAV[Navegador]
    subgraph DOCKER[Docker Compose]
        WEB["Web<br>Nginx"]
        API["Backend<br>Java"]
        BD[("PostgreSQL")]
    end
    VOL[("Volumen<br>los datos quedan aquí")]
    NAV -- página --> WEB
    NAV -- "API: 8081 a 8084, según la arquitectura" --> API
    API --> BD
    BD --- VOL
```

Los datos viven en el volumen, que está aparte: se puede borrar el contenedor sin perderlos.

## Por decidir

La nube no aparece porque todavía no definimos dónde publicar. Se agrega cuando el grupo lo decida.
