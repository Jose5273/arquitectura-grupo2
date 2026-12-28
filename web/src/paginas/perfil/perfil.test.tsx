import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { pedir } from '../../api/cliente'
import { estado } from '../../api/ejemplos/estado'
import { ErrorDeApi } from '../../api/errores'
import { guardarSesion } from '../../api/sesion'
import { alternarGuardado, BotonGuardar } from '../../componentes/BotonGuardar'
import { VistaDeDetalle } from '../trabajos/DetalleDeTrabajo'
import { VistaRapida } from '../trabajos/Inicio'
import { TarjetaDeTrabajo } from '../trabajos/TarjetaDeTrabajo'
import { SeccionDeNotas } from './SeccionDeNotas'

const estudianteInicial = structuredClone(estado.estudiante)
const guardadasIniciales = new Set(estado.guardadas)

afterEach(() => {
  vi.unstubAllEnvs()
  estado.estudiante = structuredClone(estudianteInicial)
  estado.guardadas = new Set(guardadasIniciales)
  guardarSesion(null)
})

const ver = (elemento: React.ReactNode) =>
  renderToStaticMarkup(<MemoryRouter>{elemento}</MemoryRouter>)

test('guardar dos veces y quitar dos veces la misma oferta no da error', async () => {
  await expect(pedir('put', '/guardados/{ofertaId}', { ruta: { ofertaId: 2 } })).resolves.toBeUndefined()
  await expect(pedir('put', '/guardados/{ofertaId}', { ruta: { ofertaId: 2 } })).resolves.toBeUndefined()
  const guardadas = await pedir('get', '/recomendaciones', { consulta: { soloGuardadas: true } })
  expect(guardadas.elementos.map((una) => una.oferta.id)).toContain(2)

  await expect(pedir('delete', '/guardados/{ofertaId}', { ruta: { ofertaId: 2 } })).resolves.toBeUndefined()
  await expect(pedir('delete', '/guardados/{ofertaId}', { ruta: { ofertaId: 2 } })).resolves.toBeUndefined()
  const sinDos = await pedir('get', '/recomendaciones', { consulta: { soloGuardadas: true } })
  expect(sinDos.elementos.map((una) => una.oferta.id)).not.toContain(2)
})

test('alternarGuardado vuelve al estado anterior y avisa si la petición falla', async () => {
  const fallaConexion = async () => {
    throw new ErrorDeApi('SIN_CONEXION', 'Sin conexión.')
  }
  const alGuardar = await alternarGuardado(2, false, fallaConexion)
  expect(alGuardar.guardada).toBe(false)
  expect(alGuardar.error).toContain('No pudimos conectarnos')

  const alQuitar = await alternarGuardado(2, true, async () => {
    throw new ErrorDeApi('NO_EXISTE', 'No existe.')
  })
  expect(alQuitar.guardada).toBe(true)
  expect(alQuitar.error).toContain('No encontramos')
})

test('las notas muestran promedio, arcos, reseñas y estado vacío', async () => {
  const calificaciones = await pedir('get', '/calificaciones', {
    consulta: { cuentaId: estudianteInicial.id },
  })
  const conNotas = ver(
    <SeccionDeNotas
      nota={estudianteInicial.nota}
      calificaciones={calificaciones}
      cargando={false}
      error={null}
      alReintentar={() => {}}
    />,
  )
  expect(conNotas).toContain('4,8 de 5')
  expect(conNotas).toContain('5 de 5')
  expect(conNotas).toContain('«Dejó todo funcionando.»')
  expect(conNotas).toContain('Cafetería La Gasca')
  expect(conNotas).toContain('Fue puntual')

  const sinNotas = ver(
    <SeccionDeNotas
      nota={{ promedio: null, cantidad: 0 }}
      calificaciones={[]}
      cargando={false}
      error={null}
      alReintentar={() => {}}
    />,
  )
  expect(sinNotas).toContain('Sin notas todavía')
  expect(sinNotas).toContain('Todavía no tienes notas visibles')
})

test('BotonGuardar usa aria-pressed y aparece en tarjeta, vista rápida y detalle', async () => {
  const sinGuardar = ver(<BotonGuardar ofertaId={2} guardada={false} />)
  expect(sinGuardar).toContain('aria-pressed="false"')
  expect(sinGuardar).toContain('Guardar')

  const guardado = ver(<BotonGuardar ofertaId={1} guardada={true} />)
  expect(guardado).toContain('aria-pressed="true"')
  expect(guardado).toContain('Guardado')

  const { elementos } = await pedir('get', '/recomendaciones')
  const una = elementos[0]
  for (const vista of [
    ver(<TarjetaDeTrabajo recomendacion={una} kmDesdeUce={0.8} />),
    ver(<VistaRapida recomendacion={una} kmDesdeUce={0.8} alCerrar={() => {}} />),
    ver(<VistaDeDetalle recomendacion={una} kmDesdeUce={0.8} />),
  ]) {
    expect(vista).toContain('aria-pressed=')
    expect(vista).not.toContain('Solo tú lo ves')
  }
})
