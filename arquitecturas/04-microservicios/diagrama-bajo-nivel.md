# Bajo nivel: microservicios

**Pregunta que responde:** ¿qué pasa si cada parte vive sola?

```mermaid
flowchart TB
    WEB[Web] --> GW["API Gateway<br>puerto 8084"]
    GW --> CU[Cuentas]
    GW --> OF[Ofertas]
    GW --> EM[Emparejamiento]
    GW --> PO[Postulaciones]
    CU --> BCU[("Base de Cuentas")]
    OF --> BOF[("Base de Ofertas")]
    EM --> BEM[("Base de Emparejamiento")]
    PO --> BPO[("Base de Postulaciones")]
    PO -- "HTTP: ¿choca?" --> EM
    PO -- "HTTP: ¿está publicada?" --> OF
    MQ{{"RabbitMQ<br>(propuesto)"}}
    CU <-.-> MQ
    OF <-.-> MQ
    EM <-.-> MQ
    PO <-.-> MQ
```

- **Por HTTP**, cuando se necesita la respuesta ya, como revisar el choque.
- **Por mensajes**, cuando solo se avisa que algo pasó, como `PostulacionAceptada`, que hace cerrar la oferta. Los eventos están en el [mapa de contextos](../../docs/dominio/mapa-de-contextos.md).
- Ningún servicio lee la base de otro.
- Si se cae Ofertas, se puede entrar, ver el perfil y calificar. No se puede publicar ni postular, y la API responde que se intente más tarde.
