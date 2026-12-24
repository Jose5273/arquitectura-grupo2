import { beforeEach, vi } from 'vitest'

// Las pruebas corren en Node, que no tiene el almacenamiento del navegador.
const datos = new Map<string, string>()

vi.stubGlobal('localStorage', {
  getItem: (clave: string) => datos.get(clave) ?? null,
  setItem: (clave: string, valor: string) => void datos.set(clave, valor),
  removeItem: (clave: string) => void datos.delete(clave),
})

beforeEach(() => datos.clear())
