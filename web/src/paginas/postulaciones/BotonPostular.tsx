import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { pedir } from '../../api/cliente'
import { ErrorDeApi } from '../../api/errores'
import type { components } from '../../api/tipos'
import { Boton } from '../../componentes/Boton'
import { textoDeError } from '../../utilidades/formatos'
import { ErrorConReintentar } from '../trabajos/estados'
import { EstadoDePostulacion } from './EstadoDePostulacion'

type Esquemas = components['schemas']

interface PropsDeVista {
  estado?: Esquemas['EstadoDePostulacion']
  cerrada: boolean
  hayChoque: boolean
  enviando?: boolean
  error?: unknown
  alEnviar?: () => void
}

function AvisoDeEnvio({ error }: { error: unknown }) {
  const incompleto = error instanceof ErrorDeApi && error.codigo === 'PERFIL_INCOMPLETO'
  return (
    <p role="alert">
      {incompleto ? (
        <>
          Completa tu perfil para poder postular. <Link to="/perfil">Completar mi perfil</Link>
        </>
      ) : (
        textoDeError(error)
      )}
    </p>
  )
}

/** «Postular» pide confirmación en el mismo sitio, así sirve también dentro de la vista rápida. */
export function VistaDePostular({
  estado,
  cerrada,
  hayChoque,
  enviando = false,
  error,
  alEnviar,
}: PropsDeVista) {
  const [confirmando, setConfirmando] = useState(false)
  const devolverFoco = useRef(false)

  if (estado) {
    return (
      <p role="status">
        Tu postulación: <EstadoDePostulacion estado={estado} />
      </p>
    )
  }
  if (cerrada) return <p>Esta oferta ya está cerrada.</p>

  return (
    <div className="postular">
      {error !== undefined && <AvisoDeEnvio error={error} />}
      {confirmando ? (
        <>
          <p>¿Enviar tu postulación? El negocio verá tu perfil.</p>
          <div className="postular-acciones">
            <Boton chico autoFocus disabled={enviando} onClick={alEnviar}>
              {enviando ? 'Enviando…' : 'Sí, enviar'}
            </Boton>
            <Boton
              variante="borde"
              chico
              disabled={enviando}
              onClick={() => {
                devolverFoco.current = true
                setConfirmando(false)
              }}
            >
              Cancelar
            </Boton>
          </div>
        </>
      ) : (
        <>
          <Boton
            chico
            disabled={hayChoque}
            onClick={() => setConfirmando(true)}
            ref={(boton) => {
              if (boton && devolverFoco.current) boton.focus()
              devolverFoco.current = false
            }}
          >
            Postular
          </Boton>
          {hayChoque && <p>No puedes postular porque choca con tu horario.</p>}
        </>
      )}
    </div>
  )
}

export function BotonPostular({ oferta, choque }: Pick<Esquemas['Recomendacion'], 'oferta' | 'choque'>) {
  const [postulaciones, setPostulaciones] = useState<Esquemas['PostulacionEnviada'][] | null>(null)
  const [errorDeCarga, setErrorDeCarga] = useState<string | null>(null)
  const [reintentos, setReintentos] = useState(0)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState<unknown>()
  const recargar = () => setReintentos((n) => n + 1)

  useEffect(() => {
    let vigente = true
    setErrorDeCarga(null)
    pedir('get', '/postulaciones/enviadas')
      .then((lista) => vigente && setPostulaciones(lista))
      .catch((fallo: unknown) => vigente && setErrorDeCarga(textoDeError(fallo)))
    return () => {
      vigente = false
    }
  }, [reintentos])

  async function enviar() {
    setEnviando(true)
    setError(undefined)
    try {
      const nueva = await pedir('post', '/postulaciones', { cuerpo: { ofertaId: oferta.id } })
      setPostulaciones((lista) => [nueva, ...(lista ?? [])])
    } catch (fallo) {
      setError(fallo)
      // Pudo postular desde otra pestaña: al recargar se ve el estado en vez del botón.
      if (fallo instanceof ErrorDeApi && fallo.codigo === 'YA_POSTULASTE') recargar()
    } finally {
      setEnviando(false)
    }
  }

  if (errorDeCarga) return <ErrorConReintentar mensaje={errorDeCarga} alReintentar={recargar} />
  if (!postulaciones) return null
  return (
    <VistaDePostular
      estado={postulaciones.find((una) => una.ofertaId === oferta.id)?.estado}
      cerrada={oferta.estado === 'CERRADA'}
      hayChoque={choque !== null}
      enviando={enviando}
      error={error}
      alEnviar={enviar}
    />
  )
}
