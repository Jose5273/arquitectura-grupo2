export interface Arquitectura {
  codigo: string
  nombre: string
  /** Es null cuando responden los ejemplos y no un backend. */
  url: string | null
}

const EJEMPLOS: Arquitectura = { codigo: 'ejemplos', nombre: 'Datos de ejemplo', url: null }

const ARQUITECTURAS: Arquitectura[] = [
  EJEMPLOS,
  { codigo: 'monolitica', nombre: 'Monolítica', url: 'http://localhost:8081/v1' },
  { codigo: 'monolito-modular', nombre: 'Monolito modular', url: 'http://localhost:8082/v1' },
  { codigo: 'hexagonal', nombre: 'Hexagonal', url: 'http://localhost:8083/v1' },
  { codigo: 'microservicios', nombre: 'Microservicios', url: 'http://localhost:8084/v1' },
]

const CLAVE = 'camello.arquitectura'

const urlConfigurada = () => (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

export function listarArquitecturas(): Arquitectura[] {
  const url = urlConfigurada()
  if (!url || ARQUITECTURAS.some((una) => una.url === url)) return ARQUITECTURAS
  return [...ARQUITECTURAS, { codigo: 'configurada', nombre: 'Dirección configurada', url }]
}

/** La que se eligió en la web; si no, la de VITE_API_URL; si no, los ejemplos. */
export function arquitecturaActual(): Arquitectura {
  const todas = listarArquitecturas()
  const elegida = localStorage.getItem(CLAVE)
  return (
    todas.find((una) => una.codigo === elegida) ??
    todas.find((una) => una.url === urlConfigurada()) ??
    EJEMPLOS
  )
}

/** Las fotos subidas llegan como `/fotos/...` y las sirve la API, no la web. */
export function direccionDeFoto(fotoUrl: string): string {
  return fotoUrl.startsWith('/fotos/') ? (arquitecturaActual().url ?? '') + fotoUrl : fotoUrl
}

export function elegirArquitectura(codigo: string) {
  localStorage.setItem(CLAVE, codigo)
}
