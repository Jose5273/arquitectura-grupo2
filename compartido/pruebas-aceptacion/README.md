# Pruebas de aceptación

Una sola colección de pruebas que se ejecuta contra cualquiera de los siete backends. Si una arquitectura pasa el 100 %, está sincronizada con las demás.

## Propuesta

- Colección de **Postman** ejecutada con **Newman** en el CI.
- La URL del backend llega como variable (`baseUrl`), así la misma colección prueba las siete.
- Cada caso de uso de la fase 1 tendrá al menos una prueba del camino feliz y una de error.

## Ejemplo de ejecución (cuando exista la colección)

```bash
npx newman run compartido/pruebas-aceptacion/camello.postman_collection.json \
  --env-var baseUrl=http://localhost:8080
```
