# Estados

**Pregunta que responde:** ¿por qué momentos pasa cada cosa?

## Postulación

```mermaid
stateDiagram-v2
    direction LR
    [*] --> ENVIADA
    ENVIADA --> ACEPTADA: acepta
    ENVIADA --> RECHAZADA: rechaza
    ACEPTADA --> ENVIADA: deshace la decisión
    RECHAZADA --> ENVIADA: deshace la decisión
```

Una aceptación solo se puede deshacer si el trabajo no ha empezado.

## Oferta

```mermaid
stateDiagram-v2
    direction LR
    [*] --> PUBLICADA
    PUBLICADA --> CERRADA: aceptan a alguien
    CERRADA --> PUBLICADA: deshacen la elección
```

## Trabajo

```mermaid
stateDiagram-v2
    direction LR
    [*] --> POR_EMPEZAR
    POR_EMPEZAR --> EN_CURSO: empieza
    EN_CURSO --> TERMINADO: termina
    POR_EMPEZAR --> TERMINADO: si es de un solo día
    TERMINADO --> [*]
```

Si no hay flecha, el cambio no existe y la API responde `409`. Un trabajo terminado no vuelve a empezar: si el negocio lo necesita otra vez, publica otra oferta.
