import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  API_URL,
  correoUnico,
  crearFotoPng,
  pedir,
  registrarEIniciarSesion,
} from './utilidades.mjs'

describe(`Pruebas de aceptación Camello (${API_URL})`, () => {
  const estado = {
    catalogos: null,
    empleador: null,
    estudiante: null,
    negocioId: null,
    ofertaId: null,
    postulacionId: null,
    trabajoId: null,
  }

  it('01. consultarSalud (GET /salud)', async () => {
    const res = await pedir('GET', '/salud')
    assert.equal(res.status, 200)
    assert.ok(res.datos, 'La respuesta de salud no debe ser vacía')
  })

  it('02. consultarCatalogos (GET /catalogos)', async () => {
    const res = await pedir('GET', '/catalogos')
    assert.equal(res.status, 200)
    assert.ok(Array.isArray(res.datos.barrios) && res.datos.barrios.length > 0)
    assert.ok(Array.isArray(res.datos.carreras) && res.datos.carreras.length > 0)
    assert.ok(Array.isArray(res.datos.categorias) && res.datos.categorias.length > 0)
    assert.ok(Array.isArray(res.datos.tiposDeNegocio) && res.datos.tiposDeNegocio.length > 0)
    estado.catalogos = res.datos
  })

  it('03. errores sin sesión y datos inválidos en cuentas/sesiones', async () => {
    const sinSesion = await pedir('GET', '/negocios/yo')
    assert.equal(sinSesion.status, 401)
    assert.equal(sinSesion.datos?.codigo, 'SIN_SESION')

    const formInvalido = new FormData()
    formInvalido.append('rol', 'ESTUDIANTE')
    formInvalido.append('nombre', 'Ana Prueba')
    formInvalido.append('correo', correoUnico('externo', 'gmail.com'))
    formInvalido.append('aceptaTerminos', 'true')
    formInvalido.append('foto', crearFotoPng())
    const correoExterno = await pedir('POST', '/cuentas', { formData: formInvalido })
    assert.equal(correoExterno.status, 400)
    assert.equal(correoExterno.datos?.codigo, 'DATOS_INVALIDOS')
  })

  it('04. crearCuenta, pedirCodigo, iniciarSesion (empleador)', async () => {
    const correo = correoUnico('emp', 'gmail.com')
    const { cuenta, sesion } = await registrarEIniciarSesion({
      rol: 'EMPLEADOR',
      nombre: 'Raúl Empleador',
      correo,
    })
    assert.equal(cuenta.rol, 'EMPLEADOR')
    assert.ok(sesion.token)
    assert.ok(sesion.tokenDeRenovacion)
    estado.empleador = { cuenta, sesion, correo }

    const formDup = new FormData()
    formDup.append('rol', 'EMPLEADOR')
    formDup.append('nombre', 'Raúl Duplicado')
    formDup.append('correo', correo)
    formDup.append('aceptaTerminos', 'true')
    formDup.append('foto', crearFotoPng())
    const dup = await pedir('POST', '/cuentas', { formData: formDup })
    assert.equal(dup.status, 409)
    assert.equal(dup.datos?.codigo, 'CUENTA_EXISTENTE')

    const codMalo = await pedir('POST', '/sesiones', { cuerpo: { correo, codigo: '0000' } })
    assert.equal(codMalo.status, 401)
    assert.equal(codMalo.datos?.codigo, 'CODIGO_INVALIDO')
  })

  it('05. renovarSesion (POST /sesiones/renovacion)', async () => {
    const res = await pedir('POST', '/sesiones/renovacion', {
      cuerpo: { tokenDeRenovacion: estado.empleador.sesion.tokenDeRenovacion },
    })
    assert.equal(res.status, 201)
    assert.ok(res.datos.token)
    estado.empleador.sesion = res.datos
  })

  it('06. verMiNegocio y guardarMiNegocio (GET/PUT /negocios/yo)', async () => {
    const token = estado.empleador.sesion.token
    const inicial = await pedir('GET', '/negocios/yo', { token })
    assert.equal(inicial.status, 200)

    const tipo = estado.catalogos.tiposDeNegocio[0]
    const barrio = estado.catalogos.barrios[0].nombre

    const invalido = await pedir('PUT', '/negocios/yo', {
      token,
      cuerpo: {
        nombreNegocio: 'Librería Aceptación',
        tipo,
        barrio,
        direccion: 'Av. 12 de Octubre y Colón',
        buscaAyudaEn: ['Excel'],
        estilos: ['EXPLICA_AL_INICIO'],
        promesas: [],
      },
    })
    assert.equal(invalido.status, 400)
    assert.equal(invalido.datos?.codigo, 'DATOS_INVALIDOS')

    const guardado = await pedir('PUT', '/negocios/yo', {
      token,
      cuerpo: {
        nombreNegocio: 'Librería Aceptación',
        tipo,
        barrio,
        direccion: 'Av. 12 de Octubre y Colón',
        buscaAyudaEn: ['Computadoras', 'Excel'],
        estilos: [
          'EXPLICA_AL_INICIO',
          'TRANQUILO',
          'ENSENA_DESDE_CERO',
          'HORARIO_CONVERSABLE',
          'EN_EQUIPO',
        ],
        promesas: ['PAGA_EL_MISMO_DIA'],
        pideRevisionDe: ['IDENTIDAD'],
      },
    })
    assert.equal(guardado.status, 200, JSON.stringify(guardado.datos))
    assert.equal(guardado.datos.negocio.nombreNegocio, 'Librería Aceptación')
    assert.equal(guardado.datos.direccion, 'Av. 12 de Octubre y Colón')
    assert.equal(guardado.datos.negocio.seguridad.identidad, 'EN_REVISION')
    estado.negocioId = guardado.datos.negocio.id
  })

  it('07. verNegocio público sin dirección exacta (GET /negocios/{negocioId})', async () => {
    const res = await pedir('GET', `/negocios/${estado.negocioId}`, { token: estado.empleador.sesion.token })
    assert.equal(res.status, 200)
    assert.equal(res.datos.nombreNegocio, 'Librería Aceptación')
    assert.equal(res.datos.direccion, undefined)

    const noExiste = await pedir('GET', '/negocios/99999999', { token: estado.empleador.sesion.token })
    assert.equal(noExiste.status, 404)
    assert.equal(noExiste.datos?.codigo, 'NO_EXISTE')
  })

  it('08. crearCuenta, pedirCodigo, iniciarSesion (estudiante)', async () => {
    const correo = correoUnico('est', 'uce.edu.ec')
    const { cuenta, sesion } = await registrarEIniciarSesion({
      rol: 'ESTUDIANTE',
      nombre: 'Ana Estudiante',
      correo,
    })
    assert.equal(cuenta.rol, 'ESTUDIANTE')
    assert.equal(sesion.perfilCompleto, false)
    estado.estudiante = { cuenta, sesion, correo }

    const prohibido = await pedir('GET', '/negocios/yo', { token: sesion.token })
    assert.equal(prohibido.status, 403)
  })

  it('09. verMiPerfilDeEstudiante y guardarMiPerfilDeEstudiante (GET/PUT /estudiantes/yo) [CAM-20]', async () => {
    const token = estado.estudiante.sesion.token
    const inicial = await pedir('GET', '/estudiantes/yo', { token })
    assert.equal(inicial.status, 200)

    const carrera = (typeof estado.catalogos.carreras[0] === 'string' ? estado.catalogos.carreras[0] : estado.catalogos.carreras[0].nombre)
    const barrio = estado.catalogos.barrios[0].nombre
    const elecciones = Array.isArray(estado.catalogos.gustos) && estado.catalogos.gustos.length > 0
      ? estado.catalogos.gustos.flatMap((g) => Array(g.aparicionesEnElJuego).fill(g.codigo)).slice(0, 6)
      : []

    const guardado = await pedir('PUT', '/estudiantes/yo', {
      token,
      cuerpo: {
        carrera,
        semestre: 6,
        fechaNacimiento: '2004-05-15',
        habilidades: ['Computadoras', 'Excel'],
        sector: barrio,
        clases: [{ dia: 'LUNES', desde: '08:00', hasta: '10:00', materia: 'Bases de datos' }],
        elecciones,
      },
    })
    assert.equal(guardado.status, 200, JSON.stringify(guardado.datos))
    assert.equal(guardado.datos.perfil?.carrera, carrera)
  })

  it('10. publicarOferta, listarMisOfertas, verOferta, guardarFotoDeOferta [CAM-28]', async () => {
    const token = estado.empleador.sesion.token
    const creada = await pedir('POST', '/ofertas', {
      token,
      cuerpo: {
        titulo: 'Soporte técnico de prueba',
        descripcion: 'Ayuda con equipos de oficina y respaldo de archivos.',
        categoria: 'SOPORTE_TECNICO',
        habilidades: ['Computadoras', 'Excel'],
        turno: { tipo: 'SEMANAL', dia: 'MARTES', desde: '14:00', hasta: '16:00' },
        pagoPorDia: 15,
        formaDePago: 'EFECTIVO',
      },
    })
    assert.equal(creada.status, 201)
    assert.equal(creada.datos.estado, 'PUBLICADA')
    estado.ofertaId = creada.datos.id

    const mias = await pedir('GET', '/ofertas/mias', {
      token,
      consulta: { pagina: 0, tamano: 20 },
    })
    assert.equal(mias.status, 200)
    assert.ok(mias.datos.elementos.some((o) => o.id === estado.ofertaId))

    const detalle = await pedir('GET', `/ofertas/${estado.ofertaId}`, { token })
    assert.equal(detalle.status, 200)
    assert.equal(detalle.datos.id, estado.ofertaId)

    const fotoForm = new FormData()
    fotoForm.append('foto', crearFotoPng('oferta.png'))
    const conFoto = await pedir('PUT', `/ofertas/${estado.ofertaId}/foto`, {
      token,
      formData: fotoForm,
    })
    assert.equal(conFoto.status, 200)
    assert.ok(conFoto.datos.fotoUrl)
  })

  it('11. listarRecomendaciones, verRecomendacion, guardarOferta, quitarGuardada', async () => {
    const token = estado.estudiante.sesion.token
    const lista = await pedir('GET', '/recomendaciones', {
      token,
      consulta: { pagina: 0, tamano: 20 },
    })
    assert.equal(lista.status, 200)
    assert.ok(Array.isArray(lista.datos.elementos))

    const una = await pedir('GET', `/recomendaciones/${estado.ofertaId}`, { token })
    assert.equal(una.status, 200)
    assert.equal(una.datos.oferta.id, estado.ofertaId)

    const guardar = await pedir('PUT', `/guardados/${estado.ofertaId}`, { token })
    assert.ok(guardar.status === 200 || guardar.status === 204)

    const quitar = await pedir('DELETE', `/guardados/${estado.ofertaId}`, { token })
    assert.ok(quitar.status === 200 || quitar.status === 204)
  })

  it('12. postular, listarPostulacionesEnviadas, listarPostulacionesRecibidas, decidirPostulacion', async () => {
    const tokenEst = estado.estudiante.sesion.token
    const tokenEmp = estado.empleador.sesion.token

    const post = await pedir('POST', '/postulaciones', {
      token: tokenEst,
      cuerpo: { ofertaId: estado.ofertaId },
    })
    assert.equal(post.status, 201)
    estado.postulacionId = post.datos.id

    const enviadas = await pedir('GET', '/postulaciones/enviadas', { token: tokenEst })
    assert.equal(enviadas.status, 200)
    assert.ok(enviadas.datos.some((p) => p.id === estado.postulacionId))

    const recibidas = await pedir('GET', '/postulaciones/recibidas', {
      token: tokenEmp,
      consulta: { ofertaId: estado.ofertaId },
    })
    assert.equal(recibidas.status, 200)
    assert.ok(recibidas.datos.some((p) => p.id === estado.postulacionId))

    const aceptada = await pedir('PUT', `/postulaciones/${estado.postulacionId}/estado`, {
      token: tokenEmp,
      cuerpo: { estado: 'ACEPTADA' },
    })
    assert.equal(aceptada.status, 200)
    assert.equal(aceptada.datos.estado, 'ACEPTADA')
  })

  it('13. listarTrabajos, avanzarTrabajo, calificar, verCalificacionesDelTrabajo, listarCalificacionesRecibidas', async () => {
    const tokenEst = estado.estudiante.sesion.token
    const tokenEmp = estado.empleador.sesion.token

    const trabajos = await pedir('GET', '/trabajos', { token: tokenEmp })
    assert.equal(trabajos.status, 200)
    const trabajo = trabajos.datos.find((t) => t.oferta.id === estado.ofertaId)
    assert.ok(trabajo, 'Debe existir el trabajo generado al aceptar la postulación')
    estado.trabajoId = trabajo.id

    const enCurso = await pedir('PUT', `/trabajos/${estado.trabajoId}/estado`, {
      token: tokenEmp,
      cuerpo: { estado: 'EN_CURSO' },
    })
    assert.equal(enCurso.status, 200)
    assert.equal(enCurso.datos.estado, 'EN_CURSO')

    const terminado = await pedir('PUT', `/trabajos/${estado.trabajoId}/estado`, {
      token: tokenEmp,
      cuerpo: { estado: 'TERMINADO' },
    })
    assert.equal(terminado.status, 200)
    assert.equal(terminado.datos.estado, 'TERMINADO')

    const notaDecimal = await pedir('POST', `/trabajos/${estado.trabajoId}/calificaciones`, {
      token: tokenEmp,
      cuerpo: { nota: 4.5, etiquetas: ['FUE_PUNTUAL'] },
    })
    assert.equal(notaDecimal.status, 400)

    const calEmp = await pedir('POST', `/trabajos/${estado.trabajoId}/calificaciones`, {
      token: tokenEmp,
      cuerpo: { nota: 5, etiquetas: ['FUE_PUNTUAL'], comentario: 'Excelente trabajo' },
    })
    assert.equal(calEmp.status, 201)

    const calEst = await pedir('POST', `/trabajos/${estado.trabajoId}/calificaciones`, {
      token: tokenEst,
      cuerpo: { nota: 5, etiquetas: ['PAGO_A_TIEMPO'], comentario: 'Muy buen ambiente' },
    })
    assert.equal(calEst.status, 201)

    const verCal = await pedir('GET', `/trabajos/${estado.trabajoId}/calificaciones`, {
      token: tokenEst,
    })
    assert.equal(verCal.status, 200)

    const recibidas = await pedir('GET', '/calificaciones', {
      token: tokenEmp, consulta: { cuentaId: estado.estudiante.cuenta.id },
    })
    assert.equal(recibidas.status, 200)
    assert.ok(Array.isArray(recibidas.datos))
  })

  it('14. cerrarSesion (DELETE /sesiones/actual)', async () => {
    const resEmp = await pedir('DELETE', '/sesiones/actual', {
      token: estado.empleador.sesion.token,
    })
    assert.ok(resEmp.status === 200 || resEmp.status === 204)

    const resEst = await pedir('DELETE', '/sesiones/actual', {
      token: estado.estudiante.sesion.token,
    })
    assert.ok(resEst.status === 200 || resEst.status === 204)
  })
})
