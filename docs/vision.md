# Visión del proyecto

## El problema

Muchos estudiantes universitarios, sobre todo los que vienen de otras provincias, necesitan trabajar para sostenerse mientras estudian. Encontrar un trabajo que encaje con el horario de clases es difícil:

- **Las cadenas grandes cierran la puerta.** Piden experiencia, disponibilidad completa y requisitos que un estudiante no cumple.
- **Lo que sí encaja está disperso.** Las ofertas de medio tiempo y de fin de semana aparecen en grupos, páginas de negocios, estados y letreros en los locales; nadie las junta en un solo lugar.
- **Ahí nadie filtra.** Hay ofertas falsas, cuentas automatizadas y estafas dirigidas a quienes más necesitan el dinero.

## Los datos

| Dato | Valor | Fuente |
| --- | --- | --- |
| Desempleo de personas de 18 a 29 años (2024) | 9,2 % | INEC, ENEMDU anual, citado por [Primicias](https://www.primicias.ec/economia/desempleo-ecuador-trabajo-jovenes-101128/) |
| Jóvenes de 18 a 29 años con empleo adecuado (mayo de 2026) | 34,6 % | INEC, citado por [Teleamazonas](https://www.teleamazonas.com/actualidad/noticias/economia/empleo-joven-ecuador-inec-2026-121696/) |
| Personas ocupadas en el sector informal (abril de 2026) | 55,8 % | [INEC](https://www.ecuadorencifras.gob.ec/institucional/el-mercado-laboral-registra-la-mayor-participacion-en-abril-de-2026-y-se-mantiene-estable/) |
| Jóvenes ocupados que trabajan en la informalidad (datos de 2024) | 87 % | Análisis de [Primicias](https://www.primicias.ec/economia/desempleo-ecuador-trabajo-jovenes-101128/) |

> Antes de exponer, cada cifra se confirma en el boletín oficial del INEC. Desde 2026 el INEC cambia de encuesta, así que las series pueden variar.

## La solución

Una aplicación web para la Universidad Central del Ecuador que hace tres cosas:

1. **Publica** los trabajos que ofrecen los negocios, con sus días, horas y pago.
2. **Empareja** cada trabajo con el horario de clases, las habilidades, la cercanía y los gustos del estudiante.
3. **Da confianza** a los dos lados: correo institucional verificado, perfil del negocio y calificaciones mutuas.

## Alcance de la versión 1

**Solo web**, con React, por indicación del ingeniero.

- Registro de estudiantes solo con correo `@uce.edu.ec`, y registro de empleadores.
- Perfil del estudiante con carrera, habilidades, horario de clases y gustos. Su sector es opcional y solo lo ve la misma persona.
- Publicación de trabajos semanales o de un solo día.
- Trabajos con aviso de choque de horario, una afinidad de 0 a 100 explicada y la etiqueta «Cerca de tu casa».
- Mapa que abre la ruta en Google Maps.
- Postulación, aceptación y seguimiento del trabajo.
- Calificación de los dos lados, que se muestra cuando ambos califican.

## Fuera de alcance

- Aplicación móvil y de escritorio.
- Pagos dentro de la aplicación.
- Verificación oficial de identidad: en esta versión es simulada.
- Chat entre el estudiante y el negocio.
- Ciudades distintas de Quito.

## Limitaciones

- Solo aparecen trabajos publicados por negocios registrados en Camello.
- Las distancias por barrio son aproximadas.
- Las tres últimas arquitecturas dependen de la confirmación del ingeniero.

## Proyección

- Otras ciudades y universidades.
- Aplicación móvil con avisos, sobre la misma API.
- Alianzas con negocios cerca de las universidades.
