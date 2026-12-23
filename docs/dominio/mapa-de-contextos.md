# Mapa de contextos

## Subdominios

| Contexto | Tipo | Responsabilidad |
| --- | --- | --- |
| **Emparejamiento** | Núcleo | Revisa si una oferta choca con la semana del estudiante, calcula la afinidad, marca las que quedan cerca de su casa y guarda las ofertas que le interesan |
| **Postulaciones** | Soporte | Gestiona la postulación, la decisión del empleador, el trabajo y las calificaciones |
| **Ofertas** | Soporte | Publica las ofertas y controla si están publicadas o cerradas |
| **Cuentas** | Soporte | Registra a las personas, abre su sesión y guarda los perfiles, el horario y el negocio |

El **núcleo** es lo que nos diferencia de una bolsa de empleo común: ahí ponemos el mayor esfuerzo.

## Relaciones

La flecha va desde quien entrega la información hacia quien la usa.

```mermaid
flowchart LR
    CU[Cuentas] -- negocio y barrio --> OF[Ofertas]
    CU -- horario, habilidades, gustos y sector --> EM[Emparejamiento]
    OF -- ofertas publicadas --> EM
    EM -- choque y afinidad --> PO[Postulaciones]
    PO -- trabajos aceptados y terminados --> EM
    PO -- oferta tomada o liberada --> OF
    PO -- notas visibles --> CU
```

El sector donde vive el estudiante es privado: Emparejamiento lo usa para calcular la cercanía, y no pasa a
Postulaciones ni llega al empleador.

## Eventos de dominio propuestos

| Evento | Lo publica | Quién reacciona |
| --- | --- | --- |
| `PerfilActualizado` | Cuentas | Emparejamiento usa el horario, las habilidades, los gustos y el sector nuevos |
| `OfertaPublicada` | Ofertas | Emparejamiento la empieza a recomendar |
| `PostulacionAceptada` | Postulaciones | Ofertas cierra la oferta y Emparejamiento ocupa ese horario |
| `EleccionDeshecha` | Postulaciones | Ofertas reabre la oferta y Emparejamiento libera ese horario |
| `TrabajoTerminado` | Postulaciones | Emparejamiento libera el horario y suma la experiencia |
| `CalificacionesVisibles` | Postulaciones | Cuentas actualiza la nota de los dos perfiles |

## Preguntas abiertas

- En microservicios, ¿qué pasa si se acepta una postulación y la oferta no se alcanza a cerrar?
- ¿El negocio debe seguir dentro de Cuentas si más adelante tiene varios empleadores?
