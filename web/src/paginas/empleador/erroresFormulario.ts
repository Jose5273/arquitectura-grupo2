import { ErrorDeApi } from '../../api/errores'
import { erroresPorCampo } from '../../utilidades/campos'

export interface EstadoError {
  general?: string
  campos: Record<string, string>
}

export function extraerError(error: unknown, respaldo: string): EstadoError {
  if (error instanceof ErrorDeApi) {
    const campos: Record<string, string> = { ...erroresPorCampo(error.campos) }
    for (const item of error.campos) {
      campos[item.campo] ??= item.mensaje
    }
    return { general: error.message || respaldo, campos }
  }
  return { general: respaldo, campos: {} }
}