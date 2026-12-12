# Datos

Aquí vive el flujo de datos del proyecto, organizado en las cinco etapas que vimos en clase.

| Etapa | Qué hace en Camello | Herramientas propuestas |
| --- | --- | --- |
| **1. Recolección** | Trae ofertas de fuentes públicas no oficiales | Scrapy, Playwright; la API oficial cuando exista |
| **2. Enriquecimiento** | Convierte el texto de cada oferta en embeddings y perfila al estudiante con el Big Five | Modelo de embeddings, Gemini |
| **3. Almacenamiento** | Guarda los datos y el texto para buscarlo rápido | PostgreSQL, Elasticsearch |
| **4. Tratamiento** | Detecta publicadores o datos falsos | Ley de Benford y prueba de chi cuadrado |
| **5. Presentación** | Muestra al estudiante solo ofertas confiables y compatibles | La [web](../web/) |

## Reglas para la recolección

- Solo fuentes **públicas**: nada que exija iniciar sesión.
- Se respeta el `robots.txt` y los términos de uso de cada sitio.
- Se guarda la fuente y la fecha de cada oferta recolectada.
- No se guardan datos personales que no sean necesarios.

## Estado

Pendiente. Las fuentes concretas se definen en la fase 1.
