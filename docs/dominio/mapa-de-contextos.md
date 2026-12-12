# Mapa de contextos

> **Borrador.** Se valida en el taller de DDD estratégico de la fase 0.

## Subdominios

| Contexto | Tipo | Responsabilidad |
| --- | --- | --- |
| **Emparejamiento** | Núcleo | Cruza la disponibilidad del estudiante con las ofertas y las ordena por afinidad |
| **Confianza** | Núcleo | Calcula señales de confianza y marca publicaciones sospechosas (incluye la Ley de Benford) |
| **Ofertas** | Soporte | Registra, actualiza y da de baja ofertas; gestiona el contacto con el publicador |
| **Estudiantes** | Soporte | Perfil, horario de clases y zona del estudiante |
| **Recolección** | Soporte | Trae ofertas desde fuentes públicas y las entrega normalizadas |
| **Identidad** | Genérico | Registro, inicio de sesión y roles |

Los contextos **núcleo** son los que nos diferencian de una bolsa de empleo común: ahí ponemos el mayor esfuerzo.

## Relaciones

```mermaid
flowchart LR
    REC[Recolección] -- ofertas normalizadas --> OF[Ofertas]
    OF -- oferta publicada --> CONF[Confianza]
    CONF -- señal de confianza --> OF
    EST[Estudiantes] -- disponibilidad --> EMP[Emparejamiento]
    OF -- ofertas confiables --> EMP
    ID[Identidad] -. usuario autenticado .-> EST
    ID -. usuario autenticado .-> OF
```

## Preguntas abiertas para el taller

- ¿El publicador es parte de Ofertas o merece su propio contexto?
- ¿La Confianza evalúa solo ofertas o también publicadores?
- ¿Qué eventos de dominio cruzan contextos? (por ejemplo, `OfertaPublicada`, `OfertaMarcadaComoSospechosa`)
