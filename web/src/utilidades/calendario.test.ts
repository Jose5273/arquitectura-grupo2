import type { components } from '../api/tipos'
import { expect, test } from 'vitest'
import {
  bloquesDelDiaParaOferta,
  claseAntesDelTurno,
  clasesDeUnDia,
  diaDeLaSemana,
  diasDelMes,
  proximaFechaDeTurno,
  trabajosDeUnDia,
} from './calendario'

type Trabajo = components['schemas']['Trabajo']

const trabajo = (turno: Trabajo['oferta']['turno'], estado: Trabajo['estado'] = 'POR_EMPEZAR'): Trabajo =>
  ({
    id: 1,
    estado,
    oferta: {
      id: 1,
      titulo: 'Inventario',
      turno,
      barrio: 'La Gasca',
      pagoPorDia: 12,
      pagoMensualEstimado: 48,
    },
    estudiante: { id: 1, nombre: 'Dani', fotoUrl: '/logo.png' },
    direccion: 'Calle de ejemplo',
    puedoCalificar: false,
  }) as Trabajo

test('el día de la semana sale de la fecha sin correrse', () => {
  expect(diaDeLaSemana('2027-01-16')).toBe('SABADO')
  expect(diaDeLaSemana('2026-12-28')).toBe('LUNES')
})

test('el mes trae todas sus fechas en orden', () => {
  const enero = diasDelMes(2027, 1)
  expect(enero).toHaveLength(31)
  expect(enero[0]).toBe('2027-01-01')
  expect(enero.at(-1)).toBe('2027-01-31')
  expect(diasDelMes(2027, 2).at(-1)).toBe('2027-02-28')
})

test('las clases y los trabajos semanales ocurren cada semana ese día', () => {
  const clases = [{ dia: 'LUNES' as const, desde: '09:00', hasta: '11:00', materia: 'Programación Web' }]
  expect(clasesDeUnDia('2026-12-28', clases)).toHaveLength(1)
  expect(clasesDeUnDia('2026-12-29', clases)).toHaveLength(0)
  const semanal = trabajo({ tipo: 'SEMANAL', dia: 'LUNES', desde: '10:00', hasta: '13:00' })
  expect(trabajosDeUnDia('2026-12-28', [semanal])).toHaveLength(1)
  expect(trabajosDeUnDia('2027-01-04', [semanal])).toHaveLength(1)
  expect(trabajosDeUnDia('2026-12-29', [semanal])).toHaveLength(0)
})

test('un semanal terminado no se repite, pero un único terminado queda en su fecha', () => {
  const semanalTerminado = trabajo({ tipo: 'SEMANAL', dia: 'LUNES', desde: '10:00', hasta: '13:00' }, 'TERMINADO')
  expect(trabajosDeUnDia('2026-12-28', [semanalTerminado])).toHaveLength(0)
  expect(trabajosDeUnDia('2027-01-04', [semanalTerminado])).toHaveLength(0)
  const unicoTerminado = trabajo({ tipo: 'UNICO', fecha: '2027-01-16', desde: '09:00', hasta: '13:00' }, 'TERMINADO')
  expect(trabajosDeUnDia('2027-01-16', [unicoTerminado])).toHaveLength(1)
})

test('un trabajo de un solo día ocurre solo en su fecha', () => {
  const unico = trabajo({ tipo: 'UNICO', fecha: '2027-01-16', desde: '09:00', hasta: '13:00' })
  expect(trabajosDeUnDia('2027-01-16', [unico])).toHaveLength(1)
  expect(trabajosDeUnDia('2027-01-23', [unico])).toHaveLength(0)
  expect(trabajosDeUnDia('2027-01-09', [unico])).toHaveLength(0)
})

test('ordena clases, trabajos activos y la oferta en un turno semanal y uno de un día', () => {
  const clases = [
    { dia: 'MIERCOLES' as const, desde: '11:00', hasta: '13:00', materia: 'Minería de Datos' },
    { dia: 'MIERCOLES' as const, desde: '08:00', hasta: '10:00', materia: 'Arquitectura' },
    { dia: 'SABADO' as const, desde: '07:00', hasta: '08:30', materia: 'Taller' },
  ]
  const trabajos = [
    trabajo({ tipo: 'SEMANAL', dia: 'MIERCOLES', desde: '17:00', hasta: '19:00' }),
    trabajo({ tipo: 'SEMANAL', dia: 'MIERCOLES', desde: '10:00', hasta: '11:00' }, 'TERMINADO'),
    trabajo({ tipo: 'UNICO', fecha: '2027-01-16', desde: '14:00', hasta: '16:00' }),
  ]

  const semanal = bloquesDelDiaParaOferta(
    { titulo: 'Papelería', turno: { tipo: 'SEMANAL', dia: 'MIERCOLES', desde: '14:00', hasta: '17:00' } },
    clases,
    trabajos,
  )
  expect(semanal.map((b) => [b.tipo, b.desde])).toEqual([
    ['CLASE', '08:00'],
    ['CLASE', '11:00'],
    ['OFERTA', '14:00'],
    ['TRABAJO', '17:00'],
  ])

  const unico = bloquesDelDiaParaOferta(
    { titulo: 'Cafetería', turno: { tipo: 'UNICO', fecha: '2027-01-16', desde: '09:00', hasta: '13:00' } },
    clases,
    trabajos,
  )
  expect(unico.map((b) => [b.tipo, b.desde])).toEqual([
    ['CLASE', '07:00'],
    ['OFERTA', '09:00'],
    ['TRABAJO', '14:00'],
  ])

  expect(
    claseAntesDelTurno(clases, { tipo: 'SEMANAL', dia: 'MIERCOLES', desde: '14:00', hasta: '17:00' })
      ?.materia,
  ).toBe('Minería de Datos')
})

test('la próxima fecha cuenta hoy si coincide, cruza mes y respeta un solo día', () => {
  const martes = { tipo: 'SEMANAL' as const, dia: 'MARTES' as const, desde: '14:00', hasta: '18:00' }
  const sabado = { tipo: 'SEMANAL' as const, dia: 'SABADO' as const, desde: '09:00', hasta: '12:00' }
  const unico = { tipo: 'UNICO' as const, fecha: '2027-01-16', desde: '09:00', hasta: '13:00' }

  expect(proximaFechaDeTurno(martes, '2026-12-29')).toBe('2026-12-29')
  expect(proximaFechaDeTurno(sabado, '2026-12-29')).toBe('2027-01-02')
  expect(proximaFechaDeTurno(unico, '2026-12-29')).toBe('2027-01-16')
})
