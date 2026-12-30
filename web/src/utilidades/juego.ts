import type { components } from '../api/tipos'

type Gusto = components['schemas']['Gusto']
type Catalogos = components['schemas']['Catalogos']

type Ronda = readonly [Gusto, Gusto]

// shortcut: pares provisionales, cambiarlos al ver las pantallas del Figma.
export const RONDAS: readonly Ronda[] = [
  ['ARREGLAR', 'ENSENAR'],
  ['CREAR', 'ORGANIZAR'],
  ['ATENDER', 'ARREGLAR'],
  ['ORGANIZAR', 'ENSENAR'],
  ['ARREGLAR', 'CREAR'],
  ['ORGANIZAR', 'ATENDER'],
]

const ORDEN_DE_GUSTOS: readonly Gusto[] = [
  'ARREGLAR',
  'ENSENAR',
  'CREAR',
  'ORGANIZAR',
  'ATENDER',
]

const NOMBRES_DE_GUSTOS: Record<Gusto, string> = {
  ARREGLAR: 'Arreglar',
  ENSENAR: 'Enseñar',
  CREAR: 'Crear',
  ORGANIZAR: 'Organizar',
  ATENDER: 'Atender',
}

const TITULOS_DE_GUSTOS: Record<Gusto, string> = {
  ARREGLAR: 'Lo tuyo es arreglar cosas',
  ENSENAR: 'Lo tuyo es enseñar',
  CREAR: 'Lo tuyo es crear',
  ORGANIZAR: 'Lo tuyo es organizar',
  ATENDER: 'Lo tuyo es atender a la gente',
}

export function contarApariciones(elementos: readonly Ronda[] | readonly Gusto[]) {
  const cuenta = new Map<Gusto, number>()
  for (const gusto of elementos.flat() as readonly Gusto[]) {
    cuenta.set(gusto, (cuenta.get(gusto) ?? 0) + 1)
  }
  return cuenta
}

export function gustoGanador(elecciones: readonly Gusto[]): Gusto {
  const cuenta = contarApariciones(elecciones)
  let ganador = ORDEN_DE_GUSTOS[0]
  let maximo = -1
  for (const gusto of ORDEN_DE_GUSTOS) {
    const veces = cuenta.get(gusto) ?? 0
    if (veces > maximo) {
      maximo = veces
      ganador = gusto
    }
  }
  return ganador
}

type ArcoDeGusto = {
  codigo: Gusto
  nombre: string
  veces: number
  apariciones: number
  proporcion: number
  esGanador: boolean
}

export function resumenDeGustos(
  elecciones: readonly Gusto[],
  gustos: Catalogos['gustos'],
): { ganador: Gusto; titulo: string; arcos: ArcoDeGusto[] } {
  const cuenta = contarApariciones(elecciones)
  const aparicionesPorCodigo = new Map(gustos.map((g) => [g.codigo, g.aparicionesEnElJuego]))
  const ganador = gustoGanador(elecciones)
  const arcos = ORDEN_DE_GUSTOS.map((codigo) => {
    const veces = cuenta.get(codigo) ?? 0
    const apariciones = aparicionesPorCodigo.get(codigo) ?? 0
    const proporcion = apariciones > 0 ? Math.min(1, veces / apariciones) : 0
    return {
      codigo,
      nombre: NOMBRES_DE_GUSTOS[codigo],
      veces,
      apariciones,
      proporcion,
      esGanador: codigo === ganador,
    }
  })
  return { ganador, titulo: TITULOS_DE_GUSTOS[ganador], arcos }
}

/**
 * La afinidad divide las veces que se eligió un gusto entre las veces que aparece en el
 * juego según el catálogo. Si las rondas no coinciden con el catálogo, ese cálculo miente.
 */
export function cuadraConCatalogo(rondas: readonly Ronda[], gustos: Catalogos['gustos']) {
  const cuenta = contarApariciones(rondas)
  return (
    cuenta.size === gustos.length &&
    gustos.every(({ codigo, aparicionesEnElJuego }) => cuenta.get(codigo) === aparicionesEnElJuego)
  )
}
