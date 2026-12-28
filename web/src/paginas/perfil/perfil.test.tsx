import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { pedir } from '../../api/cliente'
import { catalogos } from '../../api/ejemplos/cuentas'
import { estado } from '../../api/ejemplos/estado'
import { ErrorDeApi } from '../../api/errores'
import { guardarSesion } from '../../api/sesion'
import { alternarGuardado, BotonGuardar } from '../../componentes/BotonGuardar'
import { armarPerfilCompleto, borradorDesdePerfil } from '../../utilidades/perfil'
import { VistaDeDetalle } from '../trabajos/DetalleDeTrabajo'
import { VistaRapida } from '../trabajos/Inicio'
import { TarjetaDeTrabajo } from '../trabajos/TarjetaDeTrabajo'
import { FormularioDePerfil } from './FormularioDePerfil'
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

test('el PUT conserva elecciones, semestre y fechaNacimiento al editar otros campos', async () => {
  const antes = await pedir('get', '/estudiantes/yo')
  expect(antes.perfil).not.toBeNull()
  const borrador = borradorDesdePerfil(antes.perfil!)
  borrador.carrera = { ...borrador.carrera, carrera: 'Pedagogía' }
  borrador.habilidades = ['Dar clases', 'Lectura', 'Excel']

  const cuerpo = armarPerfilCompleto(antes.perfil!, borrador)
  const actualizado = await pedir('put', '/estudiantes/yo', { cuerpo })

  expect(actualizado.perfil?.carrera).toBe('Pedagogía')
  expect(actualizado.perfil?.habilidades).toEqual(['Dar clases', 'Lectura', 'Excel'])
  expect(actualizado.perfil?.semestre).toBe(antes.perfil!.semestre)
  expect(actualizado.perfil?.fechaNacimiento).toBe(antes.perfil!.fechaNacimiento)
  expect(actualizado.perfil?.elecciones).toEqual(antes.perfil!.elecciones)
  expect(actualizado.perfil?.clases).toEqual(antes.perfil!.clases)
  expect(actualizado.perfil?.sector).toBe(antes.perfil!.sector)
})

test('quitar el sector lo guarda como null y conserva el resto del perfil', async () => {
  const antes = await pedir('get', '/estudiantes/yo')
  const borrador = borradorDesdePerfil(antes.perfil!)
  borrador.sector = null

  await pedir('put', '/estudiantes/yo', { cuerpo: armarPerfilCompleto(antes.perfil!, borrador) })
  const despues = await pedir('get', '/estudiantes/yo')

  expect(despues.perfil?.sector).toBeNull()
  expect(despues.perfil?.elecciones).toEqual(antes.perfil!.elecciones)
  expect(despues.perfil?.carrera).toBe(antes.perfil!.carrera)
})

test('los cambios en el perfil siguen después de cerrar sesión y volver a entrar', async () => {
  const sesion1 = await pedir('post', '/sesiones', {
    cuerpo: { correo: 'dani@uce.edu.ec', codigo: '1234' },
  })
  guardarSesion(sesion1)

  const antes = await pedir('get', '/estudiantes/yo')
  const borrador = borradorDesdePerfil(antes.perfil!)
  borrador.habilidades = ['Computadoras', 'Redes', 'Excel']
  borrador.sector = 'La Floresta'
  await pedir('put', '/estudiantes/yo', { cuerpo: armarPerfilCompleto(antes.perfil!, borrador) })

  await pedir('delete', '/sesiones/actual')
  guardarSesion(null)

  const sesion2 = await pedir('post', '/sesiones', {
    cuerpo: { correo: 'dani@uce.edu.ec', codigo: '4321' },
  })
  guardarSesion(sesion2)

  const despues = await pedir('get', '/estudiantes/yo')
  expect(despues.perfil?.habilidades).toEqual(['Computadoras', 'Redes', 'Excel'])
  expect(despues.perfil?.sector).toBe('La Floresta')
  expect(despues.perfil?.elecciones).toEqual(antes.perfil!.elecciones)
})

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

test('el PUT conserva clases sin materia opcional y elecciones válidas', async () => {
  const antes = await pedir('get', '/estudiantes/yo')
  const borrador = borradorDesdePerfil(antes.perfil!)
  borrador.clases = [{ dia: 'JUEVES', desde: '10:00', hasta: '12:00' }]

  const cuerpo = armarPerfilCompleto(antes.perfil!, borrador)
  expect(cuerpo.clases).toEqual([{ dia: 'JUEVES', desde: '10:00', hasta: '12:00' }])
  expect(cuerpo.elecciones).toEqual(antes.perfil!.elecciones)

  const actualizado = await pedir('put', '/estudiantes/yo', { cuerpo })
  expect(actualizado.perfil?.clases).toEqual([{ dia: 'JUEVES', desde: '10:00', hasta: '12:00' }])
  expect(actualizado.perfil?.elecciones).toEqual(antes.perfil!.elecciones)
})

test('el formulario de perfil reutiliza los campos de CAM-17 y no deja editar el correo', () => {
  const html = ver(
    <FormularioDePerfil
      correo={estudianteInicial.correo}
      perfilOriginal={estudianteInicial.perfil!}
      catalogos={catalogos}
      alGuardar={() => {}}
      alCancelar={() => {}}
      hoy="2026-12-25"
    />,
  )
  expect(html).toContain('dani@uce.edu.ec')
  expect(html).toContain('no se puede editar')
  expect(html).not.toContain('type="email"')
  expect(html).toContain('Sistemas de Información')
  expect(html).toContain('Sugeridas para tu carrera')
  expect(html).toContain('Agregar clase')
  expect(html).toContain('Solo tú lo ves')
  expect(html).toContain('Prefiero no decirlo')
  expect(html).toContain('Guardar cambios')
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
