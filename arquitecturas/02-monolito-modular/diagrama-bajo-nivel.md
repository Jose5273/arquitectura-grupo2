# Bajo nivel: monolito modular

**Pregunta que responde:** ¿qué cambia si las fronteras son obligatorias?

```mermaid
flowchart TB
    subgraph APP["Una sola aplicación, puerto 8082"]
        subgraph CU[Módulo Cuentas]
            direction TB
            CUA["<b>CuentasApi</b><br>Interfaz pública"]
            subgraph CUI[Interno: nadie entra]
                direction TB
                CUS[Servicio] --> CUR["Correo institucional"] --> CUP[Repositorio]
            end
            CUA --> CUS
        end
        subgraph OF[Módulo Ofertas]
            direction TB
            OFA["<b>OfertasApi</b><br>Interfaz pública"]
            subgraph OFI[Interno: nadie entra]
                direction TB
                OFS[Servicio] --> OFR["Turno"] --> OFP[Repositorio]
            end
            OFA --> OFS
        end
        subgraph EM[Módulo Emparejamiento]
            direction TB
            EMA["<b>EmparejamientoApi</b><br>Interfaz pública"]
            subgraph EMI[Interno: nadie entra]
                direction TB
                EMS[Servicio] --> EMR["Choque y afinidad"] --> EMP[Repositorio]
            end
            EMA --> EMS
        end
        subgraph PO[Módulo Postulaciones]
            direction TB
            POA["<b>PostulacionesApi</b><br>Interfaz pública"]
            subgraph POI[Interno: nadie entra]
                direction TB
                POS[Servicio] --> POR["Reglas de calificación"] --> POP[Repositorio]
            end
            POA --> POS
        end
    end
    BD[("Una sola PostgreSQL,<br>un esquema por módulo")]
    POS -.-> EMA
    POS -.-> OFA
    POS -.-> CUA
    EMS -.-> OFA
    EMS -.-> CUA
    OFS -.-> CUA
    CUP --> BD
    OFP --> BD
    EMP --> BD
    POP --> BD
```

- Las flechas entre módulos llegan solo a la **interfaz pública** del otro.
- La diferencia con el monolito es que aquí la regla **se comprueba**: si Postulaciones usa por dentro algo de Ofertas, la prueba de arquitectura falla y el pull request no se puede fusionar.
