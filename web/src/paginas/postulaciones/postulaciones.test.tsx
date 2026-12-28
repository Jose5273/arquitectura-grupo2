import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { expect, test } from 'vitest'
import { ofertas } from '../../api/ejemplos/ofertas'
import type { components } from '../../api/tipos'
import { AccionDeCalificar } from './AccionDeCalificar'
import { VistaDeCalificar } from './Calificar'

type Esquemas = components['schemas']

const ver = (nodo: ReactNode) => renderToStaticMarkup(<MemoryRouter>{nodo}</MemoryRouter>)
const [fija, deUnDia] = ofertas
const trabajo = (cambios: Partial<Esquemas['Trabajo']>): Esquemas['Trabajo'] => ({
  id: 7,
  estado: 'EN_CURSO',
  oferta: fija,
  estudiante: { id: 1, nombre: 'Dani', fotoUrl: '/logo.png' },
  direccion: 'Calle de ejemplo N24-10',
  puedoCalificar: true,
  ...cambios,
})

test('calificar aparece solo con permiso, en trabajos fijos y de un día', () => {
  for (const oferta of [fija, deUnDia]) {
    expect(ver(<AccionDeCalificar trabajo={trabajo({ oferta })} />)).toContain('/trabajos/7/calificar')
    const sinPermiso = trabajo({ oferta, puedoCalificar: false })
    expect(ver(<AccionDeCalificar trabajo={sinPermiso} />)).not.toContain('href')
    expect(ver(<VistaDeCalificar trabajo={sinPermiso} periodos={[]} />)).not.toContain('<form')
  }
  const texto = (cambios: Partial<Esquemas['Trabajo']>) =>
    ver(<AccionDeCalificar trabajo={trabajo({ puedoCalificar: false, ...cambios })} />)
  expect(texto({})).toContain('Ya calificaste este mes')
  expect(texto({ estado: 'POR_EMPEZAR' })).toContain('cuando empiece')
  expect(texto({ estado: 'POR_EMPEZAR', oferta: deUnDia })).toContain('cuando termine')
  expect(texto({ estado: 'TERMINADO', oferta: deUnDia })).toContain('Ya calificaste este trabajo')
})

test('el formulario ofrece cinco notas, las etiquetas del estudiante y 300 letras', () => {
  const html = ver(<VistaDeCalificar trabajo={trabajo({})} periodos={[]} error="Falló el envío" />)
  expect(html.match(/type="radio"/g)).toHaveLength(5)
  expect([...html.matchAll(/type="checkbox" value="(\w+)"/g)].map((una) => una[1])).toEqual([
    'RESPETO_MIS_CLASES',
    'PAGO_A_TIEMPO',
    'EXPLICO_BIEN',
    'BUEN_AMBIENTE',
  ])
  expect(html).toContain('maxLength="300"')
  expect(html).toContain('Las dos notas se muestran juntas')
  expect(html).toContain('Falló el envío')
})

test('un mes ya calificado no impide calificar el siguiente', () => {
  const mia = {
    nota: 4,
    autor: 'Dani',
    tituloDelTrabajo: fija.titulo,
    enviadaEn: '2026-11-20T10:00:00-05:00',
  }
  const periodos = [{ periodo: '2026-11', mia, delOtro: null, visible: false }]
  const html = ver(<VistaDeCalificar trabajo={trabajo({})} periodos={periodos} />)
  expect(html).toContain('<form')
  expect(html).toContain('4 de 5')
})
