import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { expect, test } from 'vitest'
import { arquitecturaActual } from '../../api/arquitecturas'
import { ErrorDeApi } from '../../api/errores'
import { ofertas } from '../../api/ejemplos/ofertas'
import type { components } from '../../api/tipos'
import { formatearTurno } from '../../utilidades/formatos'
import { AccionDeCalificar } from './AccionDeCalificar'
import { VistaDeAceptados } from './Aceptados'
import { VistaDePostular } from './BotonPostular'
import { VistaDeCalificar } from './Calificar'
import { cargarNotasRecibidas, VistaDeHistorial } from './Historial'
import {
  leerTrabajosVistos,
  marcarTrabajoVisto,
  primerTrabajoPorVer,
  YaTienesCamello,
} from './YaTienesCamello'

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

test('aceptados muestra el estado de cada postulación y la dirección exacta', () => {
  const postulacion = (id: number, estado: Esquemas['EstadoDePostulacion']) => ({
    id,
    ofertaId: 1,
    estado,
    afinidad: { total: 67, habilidades: 20, experiencia: 20, cercania: 12, gustos: 15 },
    enviadaEn: '2026-12-22T10:00:00-05:00',
    oferta: fija,
  })
  const html = ver(
    <VistaDeAceptados
      postulaciones={[postulacion(1, 'ENVIADA'), postulacion(2, 'ACEPTADA'), postulacion(3, 'RECHAZADA')]}
      trabajos={[trabajo({})]}
    />,
  )
  for (const texto of ['Enviada', 'Aceptada', 'Rechazada']) expect(html).toContain(texto)
  expect(html).toContain(encodeURIComponent('Calle de ejemplo N24-10, Quito'))
})

test('historial muestra tarjetas con lo ganado en un día, el pago mensual y «Te calificó»', async () => {
  const html = ver(
    <VistaDeHistorial
      trabajos={[
        trabajo({ id: 1, estado: 'TERMINADO', oferta: deUnDia }),
        trabajo({ id: 2, estado: 'TERMINADO', oferta: fija, puedoCalificar: false }),
        trabajo({ id: 3, estado: 'TERMINADO', oferta: deUnDia, puedoCalificar: false }),
      ]}
      notasPorTrabajo={{ 2: 5, 3: null }}
    />,
  )
  expect(html).toContain('lista-trabajos')
  expect(html).toContain(deUnDia.nombreNegocio)
  expect(html).toContain('16 de enero, un solo día')
  expect(html).toContain(formatearTurno(fija.turno))
  expect(html).toMatch(/\$25<\/span> <span[^>]*>ganados/)
  expect(html).toMatch(/\$60<\/span> <span[^>]*>al mes/)
  expect(html).toContain('boton-primario')
  expect(html).toContain('Te calificó')
  expect(html).toContain('5 de 5')
  expect(html).toContain('Ya calificaste este trabajo.')

  const mapa = await cargarNotasRecibidas(
    [
      trabajo({ id: 1, puedoCalificar: true }),
      trabajo({ id: 2, puedoCalificar: false }),
      trabajo({ id: 3, puedoCalificar: false }),
    ],
    async (id) => {
      if (id === 3) throw new Error('fallo')
      return [
        {
          periodo: '2026-11',
          visible: true,
          mia: null,
          delOtro: { nota: 3, autor: 'N', tituloDelTrabajo: 'T', enviadaEn: '2026-11-30T10:00:00-05:00' },
        },
        {
          periodo: '2026-12',
          visible: true,
          mia: null,
          delOtro: { nota: 5, autor: 'N', tituloDelTrabajo: 'T', enviadaEn: '2026-12-30T10:00:00-05:00' },
        },
      ]
    },
  )
  expect(mapa).toEqual({ 2: 5 })
})

test('calificar aparece solo con permiso, en trabajos fijos y de un día', () => {
  expect(ver(<AccionDeCalificar trabajo={trabajo({ oferta: fija })} />)).toContain('Calificar este mes')
  expect(ver(<AccionDeCalificar trabajo={trabajo({ oferta: deUnDia })} />)).toContain('Calificar trabajo')
  for (const oferta of [fija, deUnDia]) {
    expect(ver(<AccionDeCalificar trabajo={trabajo({ oferta })} />)).toContain('<button')
    const sinPermiso = trabajo({ oferta, puedoCalificar: false })
    expect(ver(<AccionDeCalificar trabajo={sinPermiso} />)).not.toContain('<button')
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
  expect(html).toContain('placeholder="Cuenta algo más, si quieres"')
  expect(html).toContain('Las dos notas se muestran juntas')
  expect(html).toContain('Falló el envío')
  expect(html).not.toContain('¡Una nota!')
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

test('postular se bloquea con choque o cerrada, y muestra el estado si ya postuló', () => {
  const base = { cerrada: false, hayChoque: false }
  expect(ver(<VistaDePostular {...base} />)).not.toContain('disabled')
  expect(ver(<VistaDePostular {...base} hayChoque />)).toContain('disabled')
  expect(ver(<VistaDePostular {...base} cerrada />)).not.toContain('<button')
  expect(ver(<VistaDePostular {...base} estado="RECHAZADA" />)).toContain('Rechazada')
})

test('cada error al postular dice qué pasó, y el perfil incompleto lleva al perfil', () => {
  const conError = (codigo: ErrorDeApi['codigo'], mensaje: string) =>
    ver(<VistaDePostular cerrada={false} hayChoque={false} error={new ErrorDeApi(codigo, mensaje)} />)
  expect(conError('CHOCA_CON_HORARIO', 'Choca con Física.')).toContain('Choca con Física.')
  expect(conError('OFERTA_CERRADA', 'Ya eligieron a otra persona.')).toContain('Ya eligieron')
  expect(conError('YA_POSTULASTE', 'Ya postulaste a este trabajo.')).toContain('Ya postulaste')
  expect(conError('PERFIL_INCOMPLETO', 'x')).toContain('href="/perfil"')
})

test('aceptados distingue «Es tu trabajo» y «Por empezar»', () => {
  const html = ver(
    <VistaDeAceptados
      postulaciones={[]}
      trabajos={[
        trabajo({ id: 1, estado: 'EN_CURSO' }),
        trabajo({ id: 2, estado: 'POR_EMPEZAR', puedoCalificar: false }),
      ]}
    />,
  )
  expect(html).toContain('Es tu trabajo')
  expect(html).toContain('Por empezar')
})

test('YaTienesCamello muestra el trabajo pendiente una vez por cuenta y tolera datos dañados', () => {
  const clave1 = `camello.aceptadosVistos.${arquitecturaActual().codigo}.1`
  const clave2 = `camello.aceptadosVistos.${arquitecturaActual().codigo}.2`
  localStorage.removeItem(clave1)
  localStorage.removeItem(clave2)
  const porEmpezar = trabajo({ id: 44, estado: 'POR_EMPEZAR', oferta: fija })
  const enCurso = trabajo({ id: 45, estado: 'EN_CURSO', oferta: fija })
  const deUnDiaPendiente = trabajo({ id: 46, estado: 'POR_EMPEZAR', oferta: deUnDia })

  expect(primerTrabajoPorVer([enCurso, porEmpezar], 1)?.id).toBe(44)
  const html = ver(<YaTienesCamello trabajos={[porEmpezar]} cuentaId={1} />)
  expect(html).toContain('¡Ya tienes camello!')
  expect(html).toContain('Librería El Portal te espera el martes.')
  expect(html).toContain('Verlo en mi calendario')
  expect(html).toContain('Todos los martes')

  const htmlUnDia = ver(<YaTienesCamello trabajos={[deUnDiaPendiente]} cuentaId={1} />)
  expect(htmlUnDia).toContain('Cafetería La Gasca te espera el 16 de enero.')
  expect(htmlUnDia).toContain('16 de enero')

  marcarTrabajoVisto(1, 44)
  expect(primerTrabajoPorVer([porEmpezar], 1)).toBeNull()
  // Otra cuenta en el mismo navegador sigue viéndolo.
  expect(primerTrabajoPorVer([porEmpezar], 2)?.id).toBe(44)

  // Dato dañado en localStorage no rompe la lectura.
  localStorage.setItem(clave1, '{no es json')
  expect([...leerTrabajosVistos(1)]).toEqual([])
  expect(primerTrabajoPorVer([porEmpezar], 1)?.id).toBe(44)
  localStorage.removeItem(clave1)
  localStorage.removeItem(clave2)
})
