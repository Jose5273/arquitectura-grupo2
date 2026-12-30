import { expect, test } from 'vitest'
import { pedir } from '../cliente'
import type { components } from '../tipos'

type Esquemas = components['schemas']

test('las recomendaciones siguen el orden y los puntajes del contrato', async () => {
  const { elementos, total } = await pedir('get', '/recomendaciones')
  expect(total).toBe(3)
  expect(elementos.map((una) => una.afinidad.total)).toEqual([81, 67, 58])
  expect(elementos[2].choque?.con).toBe('Programación Web')
  for (const { afinidad } of elementos) {
    const { total, ...partes } = afinidad
    expect(Object.values(partes).reduce((suma, parte) => suma + parte)).toBe(total)
  }
})

test('los filtros ignoran tildes y se suman', async () => {
  const consulta = { texto: 'PAGINA', soloCaben: true }
  const { elementos } = await pedir('get', '/recomendaciones', { consulta })
  expect(elementos.map((una) => una.oferta.id)).toEqual([2])
})

test('postular muestra los errores del contrato', async () => {
  const postular = (ofertaId: number) => pedir('post', '/postulaciones', { cuerpo: { ofertaId } })
  await expect(postular(1)).rejects.toMatchObject({ codigo: 'YA_POSTULASTE' })
  await expect(postular(3)).rejects.toMatchObject({ codigo: 'CHOCA_CON_HORARIO' })
  await expect(postular(4)).rejects.toMatchObject({ codigo: 'OFERTA_CERRADA' })
  await expect(postular(99)).rejects.toMatchObject({ codigo: 'NO_EXISTE' })
})

test('aceptar crea el trabajo y cierra la oferta; deshacer lo revierte', async () => {
  const decidir = (estado: 'ACEPTADA' | 'ENVIADA') =>
    pedir('put', '/postulaciones/{postulacionId}/estado', { ruta: { postulacionId: 1 }, cuerpo: { estado } })
  const oferta = () => pedir('get', '/ofertas/{ofertaId}', { ruta: { ofertaId: 1 } })
  await decidir('ACEPTADA')
  expect((await oferta()).estado).toBe('CERRADA')
  expect(await pedir('get', '/trabajos')).toHaveLength(3)
  await decidir('ENVIADA')
  expect((await oferta()).estado).toBe('PUBLICADA')
  expect(await pedir('get', '/trabajos')).toHaveLength(2)
})

test('se califica un trabajo en curso una vez por periodo', async () => {
  const opciones = {
    ruta: { trabajoId: 2 },
    cuerpo: {
      nota: 4,
      etiquetas: ['PAGO_A_TIEMPO'] as Esquemas['CalificacionNueva']['etiquetas'],
      comentario: 'Muy bien.',
    },
  }
  const periodo = await pedir('post', '/trabajos/{trabajoId}/calificaciones', opciones)
  expect(periodo.mia?.nota).toBe(4)
  expect(periodo.mia?.tituloDelTrabajo).toBe('Ordenar el catálogo de una librería')
  await expect(
    pedir('post', '/trabajos/{trabajoId}/calificaciones', opciones),
  ).rejects.toMatchObject({ codigo: 'YA_CALIFICASTE' })
})

test('solo se califica una vez por periodo', async () => {
  const opciones = { ruta: { trabajoId: 1 }, cuerpo: { nota: 5 } }
  await pedir('post', '/trabajos/{trabajoId}/calificaciones', opciones)
  await expect(
    pedir('post', '/trabajos/{trabajoId}/calificaciones', opciones),
  ).rejects.toMatchObject({ codigo: 'YA_CALIFICASTE' })
})

test('el rol de la sesión sale del correo y el código 0000 falla', async () => {
  const entrar = (correo: string, codigo = '1234') =>
    pedir('post', '/sesiones', { cuerpo: { correo, codigo } })
  expect((await entrar('dani@uce.edu.ec')).cuenta.rol).toBe('ESTUDIANTE')
  expect((await entrar('raul@elportal.example')).cuenta.rol).toBe('EMPLEADOR')
  await expect(entrar('dani@uce.edu.ec', '0000')).rejects.toMatchObject({ codigo: 'CODIGO_INVALIDO' })
})

test('cada negocio usa el id de su cuenta y las notas que recibe son las suyas', async () => {
  const miNegocio = await pedir('get', '/negocios/yo')
  expect(miNegocio.negocio?.id).toBe(miNegocio.id)

  const libreria = await pedir('get', '/negocios/{negocioId}', {
    ruta: { negocioId: miNegocio.negocio!.id },
  })
  expect(libreria.nombreNegocio).toBe('Librería El Portal')

  const notasDeLaLibreria = await pedir('get', '/calificaciones', {
    consulta: { cuentaId: libreria.id },
  })
  expect(notasDeLaLibreria.map((nota) => nota.autor)).toEqual(['Dani Paredes', 'Camila Torres'])
  expect(notasDeLaLibreria.map((nota) => nota.tituloDelTrabajo)).toEqual([
    'Soporte técnico en una librería',
    'Apoyo en inventario de libros',
  ])

  const estudiante = await pedir('get', '/estudiantes/yo')
  const notasDelEstudiante = await pedir('get', '/calificaciones', {
    consulta: { cuentaId: estudiante.id },
  })
  expect(notasDelEstudiante.map((nota) => nota.autor)).toEqual(['Cafetería La Gasca'])
})

test('los catálogos de ejemplo traen las 8 carreras, 9 tipos y 21 sectores', async () => {
  const { carreras, tiposDeNegocio, barrios } = await pedir('get', '/catalogos')
  expect(carreras.map((una) => una.nombre)).toEqual([
    'Sistemas de Información',
    'Pedagogía',
    'Comunicación',
    'Computación',
    'Contabilidad y Auditoría',
    'Administración',
    'Enfermería',
    'Otra carrera',
  ])
  expect(carreras.find((una) => una.nombre === 'Computación')?.habilidades).toContain('Programación')
  expect(carreras.find((una) => una.nombre === 'Enfermería')?.habilidades).toContain('Primeros auxilios')
  expect(tiposDeNegocio).toEqual([
    'Librería',
    'Cafetería',
    'Minimarket',
    'Academia',
    'Consultorio',
    'Farmacia',
    'Oficina',
    'Taller',
    'Otro',
  ])
  expect(barrios).toHaveLength(21)
  expect(barrios[3]).toMatchObject({ nombre: 'Santa Clara', kmDesdeUce: 0.79 })
  expect(barrios[20]).toMatchObject({ nombre: 'González Suárez', kmDesdeUce: 2.8 })
})
