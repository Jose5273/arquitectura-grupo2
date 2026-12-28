import { useEffect, useState } from 'react'
import { pedir } from '../api/cliente'
import { textoDeError } from '../utilidades/formatos'
import { Boton } from './Boton'
import { Icono } from './Icono'

const TRAZO_MARCADOR = 'M6 4H18V20L12 16L6 20Z'

export interface ResultadoDeGuardado {
  guardada: boolean
  error: string | null
}

export type EnvioDeGuardado = (metodo: 'put' | 'delete', ofertaId: number) => Promise<void>

const enviarAlServidor: EnvioDeGuardado = (metodo, ofertaId) =>
  pedir(metodo, '/guardados/{ofertaId}', { ruta: { ofertaId } }).then(() => undefined)

/**
 * Envía PUT o DELETE /guardados/{ofertaId}.
 * Si falla, devuelve el estado anterior y el aviso elegido por código de error.
 */
export async function alternarGuardado(
  ofertaId: number,
  estabaGuardada: boolean,
  enviar: EnvioDeGuardado = enviarAlServidor,
): Promise<ResultadoDeGuardado> {
  const siguiente = !estabaGuardada
  try {
    await enviar(siguiente ? 'put' : 'delete', ofertaId)
    return { guardada: siguiente, error: null }
  } catch (fallo) {
    return { guardada: estabaGuardada, error: textoDeError(fallo) }
  }
}

interface Props {
  ofertaId: number
  guardada: boolean
  /** Se llama solo cuando el servidor confirma el cambio. */
  alCambiar?: (ofertaId: number, guardada: boolean) => void
}

/**
 * Botón para guardar o quitar una oferta de guardados.
 * Cambia enseguida para dar respuesta rápida; si la API falla, vuelve al estado anterior y avisa.
 */
export function BotonGuardar({ ofertaId, guardada, alCambiar }: Props) {
  const [marcada, setMarcada] = useState(guardada)
  const [ocupado, setOcupado] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setMarcada(guardada)
  }, [guardada])

  async function manejarClick() {
    if (ocupado) return
    const anterior = marcada
    setMarcada(!anterior)
    setError(null)
    setOcupado(true)

    const resultado = await alternarGuardado(ofertaId, anterior)
    setMarcada(resultado.guardada)
    setError(resultado.error)
    setOcupado(false)
    if (!resultado.error) alCambiar?.(ofertaId, resultado.guardada)
  }

  return (
    <div className="boton-guardar-envoltura">
      <Boton
        variante="borde"
        chico
        className="boton-guardar"
        aria-pressed={marcada}
        disabled={ocupado}
        onClick={manejarClick}
      >
        <Icono trazo={TRAZO_MARCADOR} />
        {marcada ? 'Guardado' : 'Guardar'}
      </Boton>
      {error && (
        <p className="campo-error aviso-guardar" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
