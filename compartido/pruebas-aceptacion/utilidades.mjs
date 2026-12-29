import { execFile } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)

export const API_URL = (process.env.API_URL || 'http://localhost:8081/v1').replace(/\/+$/, '')
export const ARCHIVO_CORREO = resolve(
  process.env.CORREO_LOCAL_ARCHIVO || 'arquitecturas/01-monolitica/correo-local/bandeja.log',
)
export const CORREO_DOCKER_CONTENEDOR =
  process.env.CORREO_DOCKER_CONTENEDOR || 'camello-monolitica-correo-1'
export const CORREO_DOCKER_RUTA =
  process.env.CORREO_DOCKER_RUTA || '/correo-local/bandeja.log'

// PNG válido de 1x1 píxel para registro de cuenta y foto de oferta.
const PNG_1X1_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='

export function crearFotoPng(nombre = 'foto.png') {
  const bytes = Buffer.from(PNG_1X1_BASE64, 'base64')
  return new File([bytes], nombre, { type: 'image/png' })
}

export function correoUnico(prefijo, dominio) {
  const sello = `${Date.now()}-${Math.floor(Math.random() * 100000)}`
  return `${prefijo}.${sello}@${dominio}`
}

export async function pedir(metodo, ruta, { token, cuerpo, formData, consulta } = {}) {
  const url = new URL(`${API_URL}${ruta.startsWith('/') ? ruta : `/${ruta}`}`)
  if (consulta) {
    for (const [clave, valor] of Object.entries(consulta)) {
      if (valor !== undefined && valor !== null && valor !== '') {
        url.searchParams.set(clave, String(valor))
      }
    }
  }

  const headers = {}
  if (token) headers.Authorization = `Bearer ${token}`

  let body
  if (formData) {
    body = formData
  } else if (cuerpo !== undefined) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(cuerpo)
  }

  const respuesta = await fetch(url, { method: metodo, headers, body })
  const texto = await respuesta.text()
  let datos = null
  if (texto) {
    try {
      datos = JSON.parse(texto)
    } catch {
      datos = texto
    }
  }
  return { status: respuesta.status, datos, headers: respuesta.headers }
}

async function leerBandejaDeCorreo() {
  try {
    return await readFile(ARCHIVO_CORREO, 'utf8')
  } catch {
    const { stdout } = await execFileAsync('docker', [
      'exec',
      CORREO_DOCKER_CONTENEDOR,
      'cat',
      CORREO_DOCKER_RUTA,
    ])
    return stdout
  }
}

/**
 * Lee el último código de verificación (4 a 6 dígitos) enviado a `correo`
 * en la bandeja local (formato de CorreoDePruebaLocal.java).
 */
export async function leerUltimoCodigoDeCorreo(correo, intentos = 10, esperaMs = 200) {
  const correoBuscado = correo.toLowerCase()
  for (let i = 0; i < intentos; i++) {
    try {
      const contenido = await leerBandejaDeCorreo()
      const bloques = contenido.split(/=====\s+[^\n]+\s+=====/).reverse()
      for (const bloque of bloques) {
        if (bloque.toLowerCase().includes(`para: ${correoBuscado}`)) {
          const coincidencia = bloque.trim().split(/\r?\n\r?\n/).slice(1).join(' ').match(/\b(\d{4})\b/)
          if (coincidencia) return coincidencia[1]
        }
      }
    } catch {
      // Puede tardar un instante en escribirse.
    }
    await new Promise((r) => setTimeout(r, esperaMs))
  }
  throw new Error(
    `No se encontró código de verificación para ${correo} en ${ARCHIVO_CORREO} ni en ${CORREO_DOCKER_CONTENEDOR}:${CORREO_DOCKER_RUTA}.`,
  )
}

export async function registrarEIniciarSesion({ rol, nombre, correo }) {
  const form = new FormData()
  form.append('rol', rol)
  form.append('nombre', nombre)
  form.append('correo', correo)
  form.append('aceptaTerminos', 'true')
  form.append('foto', crearFotoPng(`${rol.toLowerCase()}.png`))

  const registro = await pedir('POST', '/cuentas', { formData: form })
  if (registro.status !== 201) {
    throw new Error(`crearCuenta falló (${registro.status}): ${JSON.stringify(registro.datos)}`)
  }

  const pedidoCodigo = await pedir('POST', '/codigos', { cuerpo: { correo } })
  if (pedidoCodigo.status !== 202 && pedidoCodigo.status !== 204 && pedidoCodigo.status !== 200) {
    throw new Error(`pedirCodigo falló (${pedidoCodigo.status}): ${JSON.stringify(pedidoCodigo.datos)}`)
  }

  const codigo = await leerUltimoCodigoDeCorreo(correo)
  const sesion = await pedir('POST', '/sesiones', { cuerpo: { correo, codigo } })
  if (sesion.status !== 200 && sesion.status !== 201) {
    throw new Error(`iniciarSesion falló (${sesion.status}): ${JSON.stringify(sesion.datos)}`)
  }

  return { cuenta: registro.datos, sesion: sesion.datos }
}
