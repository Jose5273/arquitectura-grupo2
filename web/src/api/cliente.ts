import { arquitecturaActual } from './arquitecturas'
import { ErrorDeApi } from './errores'
import type { Argumentos, Metodo, Respuesta, Ruta } from './operaciones'
import { guardarSesion, leerSesion, type Sesion } from './sesion'

export interface OpcionesLibres {
  ruta?: object
  consulta?: object
  cuerpo?: unknown
}

/** Única puerta a la API: `pedir('get', '/ofertas/{ofertaId}', { ruta: { ofertaId: 1 } })`. */
export async function pedir<M extends Metodo, R extends Ruta<M>>(
  metodo: M,
  ruta: R,
  ...argumentos: Argumentos<M, R>
): Promise<Respuesta<M, R>> {
  const opciones: OpcionesLibres = argumentos[0] ?? {}
  const { url } = arquitecturaActual()
  if (!url) {
    const { responderEjemplo } = await import('./ejemplos')
    return responderEjemplo(metodo, ruta, opciones) as Respuesta<M, R>
  }
  const direccion = url + armarRuta(ruta, opciones)
  const sesion = leerSesion()
  try {
    return (await enviar(metodo, direccion, opciones.cuerpo, sesion?.token)) as Respuesta<M, R>
  } catch (error) {
    if (!sesion || !(error instanceof ErrorDeApi) || error.codigo !== 'SIN_SESION') throw error
    const nueva = await renovar(url, sesion)
    if (!nueva) throw error
    return (await enviar(metodo, direccion, opciones.cuerpo, nueva.token)) as Respuesta<M, R>
  }
}

function armarRuta(ruta: string, { ruta: partes = {}, consulta = {} }: OpcionesLibres) {
  const valores = new Map(Object.entries(partes))
  const camino = ruta.replace(/\{(\w+)\}/g, (_, nombre) =>
    encodeURIComponent(String(valores.get(nombre))),
  )
  const filtros = Object.entries(consulta).filter(([, valor]) => valor !== undefined)
  const texto = new URLSearchParams(filtros.map(([nombre, valor]) => [nombre, String(valor)]))
  return filtros.length ? `${camino}?${texto}` : camino
}

async function enviar(metodo: Metodo, direccion: string, cuerpo?: unknown, token?: string) {
  const cabeceras = new Headers()
  if (token) cabeceras.set('Authorization', `Bearer ${token}`)
  // Con FormData el navegador pone la cabecera, porque debe incluir el separador.
  const esFormulario = cuerpo instanceof FormData
  if (cuerpo !== undefined && !esFormulario) cabeceras.set('Content-Type', 'application/json')

  let respuesta: Response
  let texto: string
  try {
    respuesta = await fetch(direccion, {
      method: metodo.toUpperCase(),
      headers: cabeceras,
      body: esFormulario ? cuerpo : JSON.stringify(cuerpo),
    })
    texto = await respuesta.text()
  } catch {
    throw new ErrorDeApi('SIN_CONEXION', 'No pudimos conectarnos. Inténtalo otra vez.')
  }

  const datos = leerJson(texto)
  if (respuesta.ok && datos !== null) return datos
  if (!respuesta.ok && datos?.codigo) throw new ErrorDeApi(datos.codigo, datos.detail, datos.campos)
  throw new ErrorDeApi('RESPUESTA_INVALIDA', 'El servidor respondió algo inesperado.')
}

/** Devuelve undefined si no hay contenido y null si no es JSON. */
function leerJson(texto: string) {
  if (!texto) return undefined
  try {
    return JSON.parse(texto)
  } catch {
    return null
  }
}

let renovacion: Promise<Sesion | null> | null = null

// El token de renovación sirve una sola vez: usarlo dos veces cierra la sesión.
// Por eso las peticiones comparten una renovación y las pestañas esperan su turno.
function renovar(url: string, usada: Sesion) {
  const hacer = () => renovarUnaVez(url, usada)
  const conTurno = async () =>
    // El navegador solo ofrece `locks` en localhost o con HTTPS.
    globalThis.navigator?.locks ? navigator.locks.request('camello.renovacion', hacer) : hacer()
  renovacion ??= conTurno().finally(() => (renovacion = null))
  return renovacion
}

async function renovarUnaVez(url: string, usada: Sesion): Promise<Sesion | null> {
  const actual = leerSesion()
  if (!actual || actual.token !== usada.token) return actual
  const { tokenDeRenovacion } = actual
  try {
    const nueva: Sesion = await enviar('post', `${url}/sesiones/renovacion`, { tokenDeRenovacion })
    guardarSesion(nueva)
    return nueva
  } catch (error) {
    // Sin conexión no se sabe si la sesión venció, así que se conserva.
    if (!(error instanceof ErrorDeApi) || error.codigo !== 'SIN_SESION') throw error
    guardarSesion(null)
    return null
  }
}
