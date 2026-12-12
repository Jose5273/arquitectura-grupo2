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

Una aplicación web que hace tres cosas:

1. **Recolecta** ofertas de fuentes públicas no oficiales y recibe las que publican los negocios.
2. **Verifica** las publicaciones y oculta las sospechosas.
3. **Empareja** cada oferta con el horario de clases, la ubicación y el perfil del estudiante.

## Alcance de la versión 1

**Solo web**, con React, por indicación del ingeniero.

- Perfil del estudiante con horario de clases y zona.
- Ofertas filtradas por horario y distancia.
- Aviso de publicaciones sospechosas.
- Contacto directo con quien publica.

## Fuera de alcance

- Aplicación móvil y de escritorio.
- Pagos dentro de la aplicación.
- Verificación oficial de identidad.
- Ciudades distintas de Quito.

## Limitaciones

- La recolección se limita a fuentes públicas y respeta sus términos de uso y su `robots.txt`.
- Las tres últimas arquitecturas dependen de la confirmación del ingeniero.

## Proyección

- Otras ciudades y universidades.
- Calificaciones de quienes contratan.
- Aplicación móvil y avisos por WhatsApp.
- Alianzas con negocios cerca de las universidades.
