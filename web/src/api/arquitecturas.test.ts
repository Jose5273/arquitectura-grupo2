import { afterEach, expect, test, vi } from 'vitest'
import { arquitecturaActual, elegirArquitectura, listarArquitecturas } from './arquitecturas'

afterEach(() => vi.unstubAllEnvs())

test('sin configurar nada responden los ejemplos', () => {
  expect(arquitecturaActual().codigo).toBe('ejemplos')
})

test('VITE_API_URL elige la arquitectura, con o sin barra final', () => {
  vi.stubEnv('VITE_API_URL', 'http://localhost:8083/v1/')
  expect(arquitecturaActual().codigo).toBe('hexagonal')
})

test('lo elegido en la web gana a VITE_API_URL', () => {
  vi.stubEnv('VITE_API_URL', 'http://localhost:8083/v1')
  elegirArquitectura('microservicios')
  expect(arquitecturaActual().url).toBe('http://localhost:8084/v1')
})

test('una dirección desconocida se agrega a la lista', () => {
  vi.stubEnv('VITE_API_URL', 'https://camello.example/v1')
  expect(listarArquitecturas()).toHaveLength(6)
  expect(arquitecturaActual().url).toBe('https://camello.example/v1')
})
