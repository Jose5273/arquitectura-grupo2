import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { pedir } from '../../api/cliente'
import { catalogos } from '../../api/ejemplos/cuentas'
import { estado } from '../../api/ejemplos/estado'
import { ErrorDeApi } from '../../api/errores'
import { guardarSesion } from '../../api/sesion'
import { alternarGuardado, BotonGuardar } from '../../componentes/BotonGuardar'
import { armarPerfilCompleto, borradorDesdePerfil, perfilConElecciones } from '../../utilidades/perfil'
import { VistaDeDetalle } from '../trabajos/DetalleDeTrabajo'
import { VistaRapida } from '../trabajos/VistaRapida'
import { FormularioDePerfil } from './FormularioDePerfil'
import {
  ArcosDeGustos,
  cargarCantidadDeTrabajosTerminados,
  FichaDeDatosPersonales,
  SeccionGuardados,
} from './MiPerfil'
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

test('la ficha de datos personales muestra correo solo lectura y sector con «Solo tú lo ves»', () => {
  const html = ver(<FichaDeDatosPersonales estudiante={estudianteInicial} alEditar={() => {}} />)
  expect(html).toContain('Datos personales')
  expect(html).toContain('Dani Paredes')
  expect(html).toContain('dani@uce.edu.ec')
  expect(html).not.toContain('<input')
  expect(html).toContain('12 de mayo de 2004')
  expect(html).toContain('Estudiante de Sistemas de Información, 7.º semestre')
  expect(html).toContain('La Gasca. Solo tú lo ves')
  expect(html).toContain('Editar perfil')
  expect(html).not.toContain('Número de cuenta')
})

test('la ficha de datos personales muestra los tres textos de experiencia entre ocupación y sector', () => {
  const conVarios = ver(
    <FichaDeDatosPersonales estudiante={estudianteInicial} trabajosTerminados={4} />,
  )
  expect(conVarios).toContain('Experiencia')
  expect(conVarios).toContain('4 trabajos realizados')
  expect(conVarios.indexOf('Ocupación')).toBeLessThan(conVarios.indexOf('Experiencia'))
  expect(conVarios.indexOf('Experiencia')).toBeLessThan(conVarios.indexOf('Sector donde vives'))

  expect(
    ver(<FichaDeDatosPersonales estudiante={estudianteInicial} trabajosTerminados={1} />),
  ).toContain('1 trabajo realizado')

  expect(
    ver(<FichaDeDatosPersonales estudiante={estudianteInicial} trabajosTerminados={0} />),
  ).toContain('Todavía ninguno')
})

test('la ficha de datos personales se muestra igual sin la fila Experiencia si falla la consulta de trabajos', async () => {
  expect(await cargarCantidadDeTrabajosTerminados()).toBe(2)

  const cantidad = await cargarCantidadDeTrabajosTerminados(async () => {
    throw new ErrorDeApi('SIN_CONEXION', 'Sin conexión.')
  })
  expect(cantidad).toBeNull()

  const html = ver(
    <FichaDeDatosPersonales estudiante={estudianteInicial} trabajosTerminados={cantidad} />,
  )
  expect(html).toContain('Datos personales')
  expect(html).toContain('Dani Paredes')
  expect(html).toContain('Ocupación')
  expect(html).toContain('Sector donde vives')
  expect(html).not.toContain('Experiencia')
})

test('la ficha de datos personales usa direccionDeFoto para la foto del estudiante', () => {
  vi.stubEnv('VITE_API_URL', 'http://localhost:8081/v1')
  const html = ver(
    <FichaDeDatosPersonales
      estudiante={{ ...estudianteInicial, fotoUrl: '/fotos/dani.png' }}
      alEditar={() => {}}
    />,
  )
  expect(html).toContain('src="http://localhost:8081/v1/fotos/dani.png"')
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

test('BotonGuardar usa aria-pressed y aparece en vista rápida y detalle', async () => {
  const sinGuardar = ver(<BotonGuardar ofertaId={2} guardada={false} />)
  expect(sinGuardar).toContain('aria-pressed="false"')
  expect(sinGuardar).toContain('Guardar')

  const guardado = ver(<BotonGuardar ofertaId={1} guardada={true} />)
  expect(guardado).toContain('aria-pressed="true"')
  expect(guardado).toContain('Guardado')

  const { elementos } = await pedir('get', '/recomendaciones')
  const una = elementos[0]
  for (const vista of [
    ver(<VistaRapida recomendacion={una} kmDesdeUce={0.8} alCerrar={() => {}} />),
    ver(<VistaDeDetalle recomendacion={una} kmDesdeUce={0.8} />),
  ]) {
    expect(vista).toContain('aria-pressed=')
    expect(vista).not.toContain('Solo tú lo ves')
  }
})

test('la sección de guardados muestra las ofertas guardadas y su estado vacío', async () => {
  const pagina = await pedir('get', '/recomendaciones', { consulta: { soloGuardadas: true } })
  const llena = ver(
    <SeccionGuardados
      pagina={pagina}
      catalogos={catalogos}
      cargando={false}
      error={null}
      alReintentar={() => {}}
    />,
  )
  expect(llena).toContain('Trabajos guardados')
  expect(llena).toContain('Soporte técnico en una librería')
  expect(llena).toContain('/trabajo/1')

  const vacia = ver(
    <SeccionGuardados
      pagina={{ pagina: 0, tamano: 20, total: 0, elementos: [] }}
      catalogos={catalogos}
      cargando={false}
      error={null}
      alReintentar={() => {}}
    />,
  )
  expect(vacia).toContain('Todavía no tienes trabajos guardados')
  expect(vacia).toContain('Explorar trabajos')
})

test('los arcos de gustos muestran el ganador en terracota honda y los conteos accesibles', () => {
  const html = ver(
    <ArcosDeGustos
      elecciones={estudianteInicial.perfil!.elecciones}
      gustos={catalogos.gustos}
      alJugar={() => {}}
    />,
  )
  expect(html).toContain('Lo mío es arreglar cosas')
  expect(html).toContain('Jugar otra vez')
  expect(html).toContain('perfil-gusto-relleno ganador')
  expect(html).toContain('3 de 3')
})

test('guardar nuevas elecciones del juego no borra ningún campo del perfil', async () => {
  const antes = await pedir('get', '/estudiantes/yo')
  const nuevas: ('CREAR' | 'ORGANIZAR')[] = [
    'CREAR',
    'CREAR',
    'ORGANIZAR',
    'CREAR',
    'CREAR',
    'ORGANIZAR',
  ]
  const cuerpo = perfilConElecciones(antes.perfil!, nuevas)
  const actualizado = await pedir('put', '/estudiantes/yo', { cuerpo })

  expect(actualizado.perfil?.elecciones).toEqual(nuevas)
  expect(actualizado.perfil?.carrera).toBe(antes.perfil?.carrera)
  expect(actualizado.perfil?.semestre).toBe(antes.perfil?.semestre)
  expect(actualizado.perfil?.fechaNacimiento).toBe(antes.perfil?.fechaNacimiento)
  expect(actualizado.perfil?.habilidades).toEqual(antes.perfil?.habilidades)
  expect(actualizado.perfil?.sector).toBe(antes.perfil?.sector)
  expect(actualizado.perfil?.clases).toEqual(antes.perfil?.clases)
})
