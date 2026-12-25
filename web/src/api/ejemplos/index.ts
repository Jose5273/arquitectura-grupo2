import type { Metodo, Opciones, Respuesta, Ruta } from '../operaciones'
import type { paths } from '../tipos'
import type { OpcionesLibres } from '../cliente'
import { operacionesDeCuentas } from './operacionesDeCuentas'
import { operacionesDeOfertas } from './operacionesDeOfertas'
import { operacionesDePostulaciones } from './operacionesDePostulaciones'

type Clave = { [M in Metodo]: `${M} ${Ruta<M>}` }[Metodo]

/** Si el contrato agrega una operación, esto no compila hasta darle un ejemplo. */
export type Ejemplos = {
  [K in Clave]: K extends `${infer M extends Metodo} ${infer R extends keyof paths}`
    ? (opciones: Opciones<M, R>) => Respuesta<M, R>
    : never
}

const ejemplos: Ejemplos = {
  ...operacionesDeCuentas,
  ...operacionesDeOfertas,
  ...operacionesDePostulaciones,
}

export function responderEjemplo(metodo: Metodo, ruta: string, opciones: OpcionesLibres) {
  const responder = ejemplos[`${metodo} ${ruta}` as Clave] as (opciones: OpcionesLibres) => unknown
  // Se copia para que una página no cambie los ejemplos sin querer.
  return structuredClone(responder(opciones))
}
