import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { elegirArquitectura } from './arquitecturas'
import { pedir } from './cliente'
import { guardarSesion, leerSesion, type Sesion } from './sesion'

const sesion = (token: string): Sesion => ({
  token,
  tokenDeRenovacion: `renovar-${token}`,
  venceEn: '2027-01-01T10:00:00-05:00',
  cuenta: { id: 1, rol: 'ESTUDIANTE', nombre: 'Dani', correo: 'dani@uce.edu.ec', correoVerificado: true },
  perfilCompleto: true,
})
const json = (estado: number, datos: unknown) => new Response(JSON.stringify(datos), { status: estado })
const sinSesion = () => json(401, { codigo: 'SIN_SESION', detail: 'Inicia sesión para continuar.' })
const servidor = vi.fn<(url: string, pedido: RequestInit) => Promise<Response>>()
const tokenDe = (pedido: RequestInit) => new Headers(pedido.headers).get('Authorization')

beforeEach(() => {
  servidor.mockReset()
  vi.stubGlobal('fetch', servidor)
  vi.stubGlobal('window', { addEventListener() {}, removeEventListener() {} })
  elegirArquitectura('hexagonal')
})
afterEach(() => elegirArquitectura('ejemplos'))

test('usa la dirección de la arquitectura elegida, los filtros y el token', async () => {
  guardarSesion(sesion('a'))
  servidor.mockResolvedValue(json(200, { elementos: [] }))
  await pedir('get', '/recomendaciones', { consulta: { texto: 'café & té', soloCaben: true } })
  const [url, pedido] = servidor.mock.calls[0]
  expect(url).toBe('http://localhost:8083/v1/recomendaciones?texto=caf%C3%A9+%26+t%C3%A9&soloCaben=true')
  expect(tokenDe(pedido)).toBe('Bearer a')
})

test('completa la ruta y acepta respuestas sin contenido', async () => {
  servidor.mockResolvedValue(new Response(null, { status: 204 }))
  await expect(pedir('put', '/guardados/{ofertaId}', { ruta: { ofertaId: 7 } })).resolves.toBeUndefined()
  expect(servidor.mock.calls[0][0]).toBe('http://localhost:8083/v1/guardados/7')
})

test('entrega el código y los campos del error del contrato', async () => {
  const campos = [{ campo: 'correo', mensaje: 'Usa tu correo @uce.edu.ec' }]
  servidor.mockResolvedValue(json(400, { codigo: 'DATOS_INVALIDOS', detail: 'Revisa.', campos }))
  await expect(pedir('post', '/codigos', { cuerpo: { correo: 'x' } })).rejects.toMatchObject({
    codigo: 'DATOS_INVALIDOS', message: 'Revisa.', campos,
  })
})

test('distingue la falta de conexión de una respuesta que no es JSON', async () => {
  servidor.mockRejectedValueOnce(new TypeError('Failed to fetch'))
  await expect(pedir('get', '/salud')).rejects.toMatchObject({ codigo: 'SIN_CONEXION' })
  servidor.mockResolvedValueOnce(new Response('<html>', { status: 502 }))
  await expect(pedir('get', '/salud')).rejects.toMatchObject({ codigo: 'RESPUESTA_INVALIDA' })
})

test('varias peticiones con el token vencido renuevan una sola vez', async () => {
  guardarSesion(sesion('vieja'))
  servidor.mockImplementation(async (url, pedido) => {
    if (url.endsWith('/sesiones/renovacion')) return json(201, sesion('nueva'))
    return tokenDe(pedido) === 'Bearer nueva' ? json(200, []) : sinSesion()
  })
  await Promise.all([pedir('get', '/trabajos'), pedir('get', '/postulaciones/enviadas')])
  expect(servidor.mock.calls.filter(([url]) => url.endsWith('/renovacion'))).toHaveLength(1)
  expect(leerSesion()?.token).toBe('nueva')
})

test('si la renovación se rechaza cierra la sesión, pero sin conexión la conserva', async () => {
  guardarSesion(sesion('vieja'))
  servidor.mockResolvedValueOnce(sinSesion()).mockRejectedValueOnce(new TypeError())
  await expect(pedir('get', '/trabajos')).rejects.toMatchObject({ codigo: 'SIN_CONEXION' })
  expect(leerSesion()).not.toBeNull()
  servidor.mockImplementation(async () => sinSesion())
  await expect(pedir('get', '/trabajos')).rejects.toMatchObject({ codigo: 'SIN_SESION' })
  expect(leerSesion()).toBeNull()
})

test('cada arquitectura guarda su propia sesión', () => {
  guardarSesion(sesion('a'))
  elegirArquitectura('monolitica')
  expect(leerSesion()).toBeNull()
  elegirArquitectura('hexagonal')
  expect(leerSesion()?.token).toBe('a')
})
