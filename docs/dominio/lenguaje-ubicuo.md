# Lenguaje ubicuo

> **Borrador.** Se cierra en el taller de DDD estratégico de la fase 0.

El lenguaje ubicuo son las palabras del negocio que todos usamos igual: en las reuniones, en Jira, en los diagramas y en el código. Si una palabra cambia aquí, cambia en todas partes.

| Término | Significado | Contexto |
| --- | --- | --- |
| **Estudiante** | Persona matriculada en una universidad que busca trabajo compatible con sus clases | Estudiantes |
| **Horario de clases** | Bloques de la semana en los que el estudiante está en clases | Estudiantes |
| **Disponibilidad** | Bloques de la semana en los que el estudiante puede trabajar; se calcula a partir del horario de clases | Emparejamiento |
| **Zona** | Sector de la ciudad donde vive o estudia el estudiante | Estudiantes |
| **Oferta** | Trabajo publicado, con su turno, lugar, pago y requisitos. Coloquialmente, un «camello» | Ofertas |
| **Turno** | Días y horas de trabajo que pide una oferta | Ofertas |
| **Publicador** | Persona o negocio que publica una oferta | Ofertas |
| **Fuente** | Lugar de donde viene una oferta recolectada: una página pública, un grupo o el propio publicador | Recolección |
| **Señal de confianza** | Indicio que sube o baja la confianza en una oferta o en un publicador | Confianza |
| **Publicación sospechosa** | Oferta cuya confianza queda bajo el umbral; no se muestra al estudiante | Confianza |
| **Emparejamiento** | Cruce entre la disponibilidad del estudiante y el turno, la zona y el perfil de una oferta | Emparejamiento |
| **Contacto** | Momento en que el estudiante se comunica con el publicador de una oferta | Ofertas |

## Palabras que evitamos

| Evitamos | Usamos | Por qué |
| --- | --- | --- |
| Usuario | Estudiante o Publicador | «Usuario» no dice qué papel cumple la persona |
| Empleo, vacante, anuncio | Oferta | Una sola palabra para lo mismo |
| Postular | Contacto | En la versión 1 no hay proceso de postulación dentro de la app |
