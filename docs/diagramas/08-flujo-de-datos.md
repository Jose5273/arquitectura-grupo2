# Flujo de datos

**Pregunta que responde:** ¿qué recorrido hace un dato desde que entra hasta que alguien lo usa?

```mermaid
flowchart LR
    subgraph ENTRA[Entra]
        E1["Perfil y horario<br>del estudiante"]
        E2["Trabajo y foto<br>del empleador"]
        E3["Búsqueda<br>del estudiante"]
        E4["Postulación y nota<br>de los dos"]
    end
    subgraph PROCESA[Se guarda y se procesa]
        CU["<b>Cuentas</b><br>Horario, habilidades, gustos y sector"]
        OF["<b>Ofertas</b><br>Turno, pago y habilidades"]
        EM["<b>Emparejamiento</b><br>Choque, afinidad y cerca de casa"]
        PO["<b>Postulaciones</b><br>Decisión, trabajo y calificación"]
    end
    subgraph SALE[Sale]
        S1["Recomendaciones<br>para el estudiante"]
        S2["Postulantes<br>para el empleador"]
        S3["Perfil con su nota<br>para los dos"]
    end
    E1 --> CU
    E2 --> OF
    E3 --> EM
    E4 --> PO
    CU --> EM
    OF --> EM
    EM --> S1
    EM --> PO
    PO --> S2
    CU --> S3
    PO -. notas visibles .-> CU
```

- El **sector** del estudiante llega a Emparejamiento y no sale hacia Postulantes: el empleador nunca lo recibe.
- La **afinidad** de las recomendaciones se calcula al momento, porque el horario cambia. Al postular sí queda guardada, para que el empleador vea el puntaje de ese día.
