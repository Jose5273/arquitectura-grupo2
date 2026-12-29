import { ErrorDeApi } from '../errores'
import type { components } from '../tipos'
import { buscar } from './buscar'
import { catalogos, negocios } from './cuentas'
import { estado } from './estado'
import type { Ejemplos } from './index'

type Cuenta = components['schemas']['Cuenta']

const abrirSesion = (cuenta: Cuenta, perfilCompleto: boolean) => ({
  token: 'ejemplo',
  tokenDeRenovacion: 'ejemplo',
  venceEn: new Date(Date.now() + 3_600_000).toISOString(),
  cuenta: {
    id: cuenta.id,
    rol: cuenta.rol,
    nombre: cuenta.nombre,
    correo: cuenta.correo,
    correoVerificado: true,
  },
  perfilCompleto,
})

const sesionDeEstudiante = () => abrirSesion(estado.estudiante, estado.estudiante.perfil !== null)
const sesionDeEmpleador = () => abrirSesion(estado.empleador, estado.empleador.negocio !== null)

export const operacionesDeCuentas = {
  'get /salud': () => ({ estado: 'ARRIBA', arquitectura: 'monolitica' }),
  'get /catalogos': () => catalogos,

  'post /cuentas': ({ cuerpo }) => {
    const rol = cuerpo.get('rol') === 'EMPLEADOR' ? 'EMPLEADOR' : 'ESTUDIANTE'
    const nombre = String(cuerpo.get('nombre'))
    const correo = String(cuerpo.get('correo'))
    if (correo === estado.estudiante.correo || correo === estado.empleador.correo) {
      throw new ErrorDeApi('CUENTA_EXISTENTE', 'Ese correo ya está registrado.')
    }
    if (rol === 'ESTUDIANTE' && !correo.endsWith('@uce.edu.ec')) {
      throw new ErrorDeApi('DATOS_INVALIDOS', 'Revisa los campos marcados.', [
        { campo: 'correo', mensaje: 'Usa tu correo @uce.edu.ec' },
      ])
    }
    const cuenta: Cuenta = { id: estado.siguienteId++, rol, nombre, correo, correoVerificado: false }
    const sinNotas = { promedio: null, cantidad: 0 }
    if (rol === 'ESTUDIANTE') {
      estado.estudiante = { ...cuenta, fotoUrl: '', perfil: null, nota: sinNotas }
    } else {
      estado.empleador = { ...cuenta, negocio: null, direccion: null }
    }
    return cuenta
  },
  'post /codigos': () => undefined,

  /** Sirve cualquier código, menos 0000, que muestra el error. */
  'post /sesiones': ({ cuerpo }) => {
    if (cuerpo.codigo === '0000') {
      throw new ErrorDeApi('CODIGO_INVALIDO', 'Pide un código nuevo e inténtalo otra vez.')
    }
    return cuerpo.correo.endsWith('@uce.edu.ec') ? sesionDeEstudiante() : sesionDeEmpleador()
  },
  'post /sesiones/renovacion': () => sesionDeEstudiante(),
  'delete /sesiones/actual': () => undefined,

  'get /estudiantes/yo': () => estado.estudiante,
  'put /estudiantes/yo': ({ cuerpo }) => (estado.estudiante = { ...estado.estudiante, perfil: cuerpo }),
  'get /negocios/yo': () => estado.empleador,
  'put /negocios/yo': ({ cuerpo: { direccion, pideRevisionDe, ...datos } }) => {
    const actual = estado.empleador.negocio ?? negocios[0]
    const seguridad = {
      ...actual.seguridad,
      ...(pideRevisionDe?.includes('IDENTIDAD') ? { identidad: 'EN_REVISION' as const } : {}),
      ...(pideRevisionDe?.includes('DIRECCION') ? { direccion: 'EN_REVISION' as const } : {}),
    }
    const negocio = { ...actual, ...datos, seguridad }
    const indice = negocios.findIndex((uno) => uno.id === negocio.id)
    if (indice >= 0) negocios[indice] = negocio
    return (estado.empleador = { ...estado.empleador, negocio, direccion })
  },
  'get /negocios/{negocioId}': ({ ruta }) => buscar(negocios, ruta.negocioId),
} satisfies Partial<Ejemplos>
