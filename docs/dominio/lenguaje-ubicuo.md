# Lenguaje ubicuo

El lenguaje ubicuo son las palabras del negocio que todos usamos igual: en las reuniones, en Jira, en los diagramas y en el código. Si una palabra cambia aquí, cambia en todas partes.

| Término | Significado | Contexto |
| --- | --- | --- |
| **Cuenta** | Acceso de una persona a Camello, como estudiante o como empleador | Cuentas |
| **Estudiante** | Persona de la Universidad Central del Ecuador, con correo `@uce.edu.ec`, que busca trabajo | Cuentas |
| **Empleador** | Persona que publica ofertas en nombre de un negocio | Cuentas |
| **Negocio** | Lugar que ofrece el trabajo, con su barrio, sus promesas y su forma de trabajar | Cuentas |
| **Clase** | Bloque de la semana en el que el estudiante está ocupado estudiando | Cuentas |
| **Sector** | Barrio de Quito donde vive el estudiante. Es opcional y solo lo ve la misma persona | Cuentas |
| **Gusto** | Tipo de actividad que el estudiante prefiere, según las seis rondas del juego | Cuentas |
| **Oferta** | Trabajo publicado, con su turno, pago y habilidades. En la web se le dice «camello» | Ofertas |
| **Turno** | Cuándo se trabaja: cada semana el mismo día, o un solo día | Ofertas |
| **Choque** | Cruce entre el turno de una oferta y una clase o un trabajo ya aceptado | Emparejamiento |
| **Afinidad** | Puntaje de 0 a 100 que suma habilidades, experiencia, cercanía y gustos | Emparejamiento |
| **Cerca de tu casa** | Etiqueta de una oferta a 2 km o menos del sector del estudiante | Emparejamiento |
| **Recomendación** | Oferta vista por un estudiante, con su choque y su afinidad | Emparejamiento |
| **Postulación** | Pedido de un estudiante para tomar una oferta. El empleador la acepta o la rechaza | Postulaciones |
| **Trabajo** | Lo que nace cuando se acepta una postulación. Está por empezar, en curso o terminado | Postulaciones |
| **Calificación** | Nota de 1 a 5 que cada lado le da al otro | Postulaciones |
| **Periodo** | Mes que se califica en un trabajo semanal. Un trabajo de un solo día tiene uno | Postulaciones |

Las reglas exactas del choque, la afinidad y las calificaciones están en el [contrato](../../compartido/contrato/openapi.yaml).

## Palabras que evitamos

| Evitamos | Usamos | Por qué |
| --- | --- | --- |
| Usuario | Estudiante o Empleador | «Usuario» no dice qué papel cumple la persona |
| Empleo, vacante, anuncio | Oferta | Una sola palabra para lo mismo |
| Publicador, contratista | Empleador | Es la palabra del contrato y de la web |
| Tarea | Trabajo | Se confunde con las tareas de la universidad |
