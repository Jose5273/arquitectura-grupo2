import { expect, test } from 'vitest'
import { pedir } from '../api/cliente'
import {
  contarApariciones,
  cuadraConCatalogo,
  gustoGanador,
  resumenDeGustos,
  RONDAS,
} from './juego'

test('son seis rondas de dos opciones distintas', () => {
  expect(RONDAS).toHaveLength(6)
  for (const [una, otra] of RONDAS) expect(una).not.toBe(otra)
})

test('cada gusto aparece las veces que dice el catálogo', async () => {
  const { gustos } = await pedir('get', '/catalogos')
  const cuenta = contarApariciones(RONDAS)
  for (const { codigo, aparicionesEnElJuego } of gustos) {
    expect(cuenta.get(codigo)).toBe(aparicionesEnElJuego)
  }
  expect(cuadraConCatalogo(RONDAS, gustos)).toBe(true)
})

test('detecta un catálogo que no coincide con las rondas', async () => {
  const { gustos } = await pedir('get', '/catalogos')
  const cambiado = gustos.map((gusto) =>
    gusto.codigo === 'ATENDER' ? { ...gusto, aparicionesEnElJuego: 3 } : gusto,
  )
  expect(cuadraConCatalogo(RONDAS, cambiado)).toBe(false)
  expect(cuadraConCatalogo(RONDAS, gustos.slice(1))).toBe(false)
})

test('calcula el gusto ganador y sus proporciones respecto a las apariciones', async () => {
  const { gustos } = await pedir('get', '/catalogos')
  const resumen = resumenDeGustos(
    ['ARREGLAR', 'CREAR', 'ARREGLAR', 'ORGANIZAR', 'ARREGLAR', 'ATENDER'],
    gustos,
  )
  expect(resumen.ganador).toBe('ARREGLAR')
  expect(resumen.titulo).toBe('Lo tuyo es arreglar cosas')
  expect(resumen.arcos.map((a) => [a.codigo, a.veces, a.proporcion, a.esGanador])).toEqual([
    ['ARREGLAR', 3, 1, true],
    ['ENSENAR', 0, 0, false],
    ['CREAR', 1, 0.5, false],
    ['ORGANIZAR', 1, 1 / 3, false],
    ['ATENDER', 1, 0.5, false],
  ])
})

test('desempata los gustos en el orden Arreglar, Enseñar, Crear, Organizar, Atender', () => {
  expect(gustoGanador(['ENSENAR', 'ARREGLAR', 'ENSENAR', 'ARREGLAR', 'CREAR', 'ORGANIZAR'])).toBe(
    'ARREGLAR',
  )
  expect(gustoGanador(['CREAR', 'ENSENAR', 'CREAR', 'ENSENAR', 'ORGANIZAR', 'ATENDER'])).toBe(
    'ENSENAR',
  )
  expect(gustoGanador(['ORGANIZAR', 'CREAR', 'ORGANIZAR', 'CREAR', 'ATENDER', 'ARREGLAR'])).toBe(
    'CREAR',
  )
  expect(
    gustoGanador(['ATENDER', 'ORGANIZAR', 'ATENDER', 'ORGANIZAR', 'ARREGLAR', 'ENSENAR']),
  ).toBe('ORGANIZAR')
  expect(gustoGanador(['ATENDER', 'ATENDER', 'ORGANIZAR', 'CREAR', 'ENSENAR', 'ARREGLAR'])).toBe(
    'ATENDER',
  )
})
