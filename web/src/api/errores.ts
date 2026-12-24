import type { components } from './tipos'

type ErrorDelContrato = components['schemas']['Error']

/** Los códigos del contrato y dos propios de la web. */
export type CodigoDeError = ErrorDelContrato['codigo'] | 'SIN_CONEXION' | 'RESPUESTA_INVALIDA'

export class ErrorDeApi extends Error {
  constructor(
    readonly codigo: CodigoDeError,
    mensaje: string,
    readonly campos: NonNullable<ErrorDelContrato['campos']> = [],
  ) {
    super(mensaje)
    this.name = 'ErrorDeApi'
  }
}
