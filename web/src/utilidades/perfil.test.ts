import { expect, test } from 'vitest'
import type { components } from '../api/tipos'
import {
  armarPerfilCompleto,
  borradorDesdePerfil,
  formatearExperiencia,
  formatearOcupacion,
  formatearSectorPrivado,
  quitarDeGuardados,
  validarEdicionDePerfil,
} from './perfil'

type Esquemas = components['schemas']

const original: Esquemas['EstudianteEditable'] = {
  carrera: 'Sistemas de Información',
  semestre: 7,
  fechaNacimiento: '2004-05-12',
  habilidades: ['Computadoras', 'Excel'],
  sector: 'La Gasca',
  clases: [{ dia: 'LUNES', desde: '09:00', hasta: '11:00', materia: 'Programación Web' }],
  elecciones: ['ARREGLAR', 'ARREGLAR', 'ARREGLAR', 'CREAR', 'ORGANIZAR', 'ATENDER'],
}

const catalogos: Pick<Esquemas['Catalogos'], 'carreras' | 'barrios'> = {
  carreras: [
    { nombre: 'Sistemas de Información', habilidades: ['Computadoras', 'Excel'] },
    { nombre: 'Pedagogía', habilidades: ['Dar clases', 'Lectura'] },
  ],
  barrios: [
    { nombre: 'La Gasca', latitud: -0.192, longitud: -78.501, kmDesdeUce: 0.8 },
    { nombre: 'La Floresta', latitud: -0.2085, longitud: -78.483, kmDesdeUce: 3.1 },
  ],
}

test('armarPerfilCompleto conserva elecciones, semestre, fecha y demás campos no editados', () => {
  const borrador = borradorDesdePerfil(original)
  borrador.habilidades = ['Computadoras', 'Excel', 'Redes']
  const completo = armarPerfilCompleto(original, borrador)

  expect(completo).toEqual({
    ...original,
    habilidades: ['Computadoras', 'Excel', 'Redes'],
  })
  expect(completo.elecciones).toEqual(original.elecciones)
  expect(completo.semestre).toBe(7)
  expect(completo.fechaNacimiento).toBe('2004-05-12')
  expect(completo.sector).toBe('La Gasca')
})

test('armarPerfilCompleto envía sector null cuando el estudiante lo quita', () => {
  const borrador = borradorDesdePerfil(original)
  borrador.sector = null
  const completo = armarPerfilCompleto(original, borrador)
  expect(completo.sector).toBeNull()
  expect(completo.elecciones).toEqual(original.elecciones)
})

test('validarEdicionDePerfil revisa carrera, habilidades, horario y sector', () => {
  const hoy = '2026-12-25'
  const bien = borradorDesdePerfil(original)
  expect(validarEdicionDePerfil(bien, catalogos, hoy)).toEqual({})
  expect(validarEdicionDePerfil({ ...bien, sector: null }, catalogos, hoy)).toEqual({})

  const mal = {
    carrera: { carrera: 'Inexistente', semestre: 11, fechaNacimiento: '2026-12-30' },
    habilidades: ['SoloUna'],
    clases: [
      { dia: 'LUNES' as const, desde: '08:00', hasta: '10:00' },
      { dia: 'LUNES' as const, desde: '09:00', hasta: '11:00' },
    ],
    sector: 'Otro barrio',
  }
  const errores = validarEdicionDePerfil(mal, catalogos, hoy)
  expect(errores.carrera).toBeTruthy()
  expect(errores.semestre).toBeTruthy()
  expect(errores.fechaNacimiento).toBeTruthy()
  expect(errores.habilidades).toBeTruthy()
  expect(errores.clases).toBeTruthy()
  expect(errores.sector).toBeTruthy()
})

test('los formatos de perfil siguen el texto del diseño y el contrato', () => {
  expect(formatearOcupacion('Sistemas de Información', 7)).toBe(
    'Estudiante de Sistemas de Información, 7.º semestre',
  )
  expect(formatearExperiencia(4)).toBe('4 trabajos realizados')
  expect(formatearExperiencia(1)).toBe('1 trabajo realizado')
  expect(formatearExperiencia(0)).toBe('Todavía ninguno')
  expect(formatearSectorPrivado('La Floresta')).toBe('La Floresta. Solo tú lo ves')
  expect(formatearSectorPrivado(null)).toBe('Prefiero no decirlo. Solo tú lo ves')
})

test('quitarDeGuardados elimina la oferta de la página y descuenta el total', () => {
  const hacer = (id: number): Esquemas['Recomendacion'] => ({
    oferta: {
      id,
      estado: 'PUBLICADA',
      titulo: `Trabajo ${id}`,
      descripcion: 'Descripción de ejemplo para prueba.',
      categoria: 'DATOS',
      habilidades: ['Excel'],
      turno: { tipo: 'SEMANAL', dia: 'LUNES', desde: '14:00', hasta: '16:00' },
      pagoPorDia: 15,
      formaDePago: 'EFECTIVO',
      negocioId: 1,
      nombreNegocio: 'Librería El Portal',
      barrio: 'La Gasca',
      fotoUrl: null,
      pagoMensualEstimado: 60,
      publicadaEn: '2026-12-20T09:00:00-05:00',
    },
    choque: null,
    afinidad: { total: 70, habilidades: 30, experiencia: 12, cercania: 18, gustos: 10 },
    cercaDeTuCasa: false,
    guardada: true,
  })
  const pagina: Esquemas['PaginaDeRecomendaciones'] = {
    pagina: 0,
    tamano: 20,
    total: 2,
    elementos: [hacer(1), hacer(2)],
  }
  const resultado = quitarDeGuardados(pagina, 1)
  expect(resultado.elementos.map((una) => una.oferta.id)).toEqual([2])
  expect(resultado.total).toBe(1)
  // Quitar una oferta que ya no está no rompe ni deja total negativo.
  expect(quitarDeGuardados(resultado, 99).total).toBe(1)
})
