# Secuencia

## Postular a una oferta

**Pregunta que responde:** ¿qué pasa, paso a paso, cuando un estudiante postula?

```mermaid
sequenceDiagram
    actor E as Estudiante
    participant W as Web
    participant P as Postulaciones
    participant O as Ofertas
    participant M as Emparejamiento
    participant C as Cuentas
    participant B as PostgreSQL
    E->>W: toca Postular
    W->>P: POST /postulaciones
    P->>O: ¿está publicada?
    O-->>P: sí
    P->>M: ¿choca? ¿qué afinidad?
    M->>C: horario y perfil
    C-->>M: datos
    alt cabe en su semana
        M-->>P: cabe, 81 de 100
        P->>B: guarda la postulación ENVIADA
        P-->>W: 201 creada
        W-->>E: «Enviada»
    else choca con una clase o un trabajo
        M-->>P: choca
        P-->>W: 409, no se guarda nada
    end
```

La web ya muestra el choque, pero el servidor lo revisa de nuevo: el horario pudo cambiar, o alguien puede llamar a la API sin usar la web.

## Aceptar a un estudiante

**Pregunta que responde:** ¿cómo evitamos que algo quede a medias?

```mermaid
sequenceDiagram
    actor N as Empleador
    participant W as Web
    participant P as Postulaciones
    participant M as Emparejamiento
    participant O as Ofertas
    participant B as PostgreSQL
    N->>W: toca Aceptar
    W->>P: PUT estado ACEPTADA
    rect rgb(245, 235, 228)
        Note over P,B: Una sola transacción: todo o nada
        P->>M: ¿todavía cabe?
        M-->>P: sí
        P->>O: cierra la oferta
        P->>M: ocupa ese horario
        P->>B: guarda la decisión y el trabajo
        B-->>P: todo guardado
    end
    P-->>W: 200 aceptada
    W-->>N: «Dani trabaja contigo»
    Note over W,P: Si algo falla: 409, se deshace todo y la oferta sigue publicada
```

En microservicios ya no hay una sola transacción, porque cada servicio tiene su base. Se guarda por partes, se avisa con mensajes y, si algo falla, se deshace con otra acción. Eso es una **saga**.
