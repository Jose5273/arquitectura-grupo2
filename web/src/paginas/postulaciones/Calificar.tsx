import { type FormEvent, useEffect, useId, useRef, useState } from 'react'
import { pedir } from '../../api/cliente'
import type { components } from '../../api/tipos'
import { Boton } from '../../componentes/Boton'
import { textoDeError } from '../../utilidades/formatos'
import { Cargando, ErrorConReintentar } from '../trabajos/estados'
import { nombreDeEtiqueta, type EtiquetaDeCalificacion } from '../empleador/etiquetas'
import { motivoSinCalificar } from './AccionDeCalificar'

type Esquemas = components['schemas']
type CalificacionNueva = Esquemas['CalificacionNueva']
type EtiquetaDeNota = EtiquetaDeCalificacion

/** El contrato reserva estas cuatro al estudiante; las otras cuatro son del empleador. */
const ETIQUETAS: EtiquetaDeNota[] = [
  'RESPETO_MIS_CLASES',
  'PAGO_A_TIEMPO',
  'EXPLICO_BIEN',
  'BUEN_AMBIENTE',
]

/** «Me explicó bien» es el texto propio del estudiante; los demás salen de etiquetas. */
const textoDeEtiqueta = (etiqueta: EtiquetaDeNota) =>
  etiqueta === 'EXPLICO_BIEN' ? 'Me explicó bien' : nombreDeEtiqueta(etiqueta)

function NotasPorPeriodo({ periodos }: { periodos: Esquemas['PeriodoCalificado'][] }) {
  if (periodos.length === 0) return null
  return (
    <section className="calificar-periodos" aria-label="Notas anteriores">
      <h3>Notas anteriores</h3>
      <ul className="notas-previas">
        {periodos.map(({ periodo, mia, delOtro }) => (
          <li key={periodo}>
            <strong>{periodo}</strong> · Tú: {mia ? `${mia.nota} de 5` : 'sin nota'} · Negocio:{' '}
            {delOtro ? `${delOtro.nota} de 5` : 'aún no visible'}
          </li>
        ))}
      </ul>
    </section>
  )
}

export function VistaDeCalificar({
  trabajo,
  periodos,
  enviada = false,
  enviando = false,
  error,
  alEnviar,
  alCerrar,
  tituloId,
}: {
  trabajo: Esquemas['Trabajo']
  periodos: Esquemas['PeriodoCalificado'][]
  enviada?: boolean
  enviando?: boolean
  error?: string | null
  alEnviar?: (calificacion: CalificacionNueva) => void
  alCerrar?: () => void
  tituloId?: string
}) {
  const [nota, setNota] = useState<number | null>(null)
  const [etiquetas, setEtiquetas] = useState<EtiquetaDeNota[]>([])
  const [comentario, setComentario] = useState('')
  const comentarioId = useId()

  function enviar(evento: FormEvent) {
    evento.preventDefault()
    if (nota !== null) alEnviar?.({ nota, etiquetas, comentario: comentario.trim() || undefined })
  }

  return (
    <div className="calificar">
      <h2 id={tituloId}>¿Cómo te fue?</h2>
      <p className="titulo-trabajo">{trabajo.oferta.titulo}</p>

      {enviada || !trabajo.puedoCalificar ? (
        <div className="calificar-confirmacion">
          <p role="status">
            {enviada
              ? 'Calificación enviada. Verás la del negocio cuando ambos califiquen.'
              : motivoSinCalificar(trabajo)}
          </p>
          {alCerrar && (
            <Boton type="button" variante="borde" onClick={alCerrar}>
              Cerrar
            </Boton>
          )}
        </div>
      ) : (
        <form className="formulario-calificar" onSubmit={enviar}>
          <fieldset className="grupo-calificar">
            <legend className="sr-only">Tu nota, del 1 al 5</legend>
            <div className="arcos-nota">
              {[1, 2, 3, 4, 5].map((valor) => (
                <label key={valor} className="arco-nota">
                  <input
                    type="radio"
                    name="nota"
                    value={valor}
                    checked={nota === valor}
                    onChange={() => setNota(valor)}
                  />
                  <span className={`arco-barra ${nota !== null && valor <= nota ? 'lleno' : ''}`}>
                    <span className="arco-valor">{valor}</span>
                  </span>
                </label>
              ))}
            </div>
            <p className="calificar-aliento" aria-live="polite">
              {nota === 5 ? '¡Una nota!' : ''}
            </p>
          </fieldset>

          <fieldset className="grupo-calificar">
            <legend className="sr-only">¿Qué destacas? (opcional)</legend>
            <div className="etiquetas-calificar">
              {ETIQUETAS.map((codigo) => (
                <label key={codigo} className="etiqueta-opcion">
                  <input
                    type="checkbox"
                    value={codigo}
                    checked={etiquetas.includes(codigo)}
                    onChange={(evento) =>
                      setEtiquetas(
                        evento.target.checked
                          ? [...etiquetas, codigo]
                          : etiquetas.filter((una) => una !== codigo),
                      )
                    }
                  />
                  {textoDeEtiqueta(codigo)}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="campo-comentario">
            <label htmlFor={comentarioId} className="sr-only">
              Cuenta algo más, si quieres
            </label>
            <textarea
              id={comentarioId}
              placeholder="Cuenta algo más, si quieres"
              value={comentario}
              onChange={(evento) => setComentario(evento.target.value)}
              maxLength={300}
            />
            <p className="contador-comentario">{comentario.length} de 300</p>
          </div>

          <p className="aviso-calificar">Las dos notas se muestran juntas, cuando ambos califican.</p>
          {error && (
            <p className="campo-error" role="alert">
              {error}
            </p>
          )}
          <Boton type="submit" disabled={nota === null || enviando}>
            {enviando ? 'Enviando…' : 'Enviar calificación'}
          </Boton>
        </form>
      )}

      <NotasPorPeriodo periodos={periodos} />
    </div>
  )
}

/** Ventana modal de 560 px para calificar un trabajo desde Aceptados o Historial. */
export function ModalCalificar({
  trabajo,
  alCerrar,
}: {
  trabajo: Esquemas['Trabajo']
  alCerrar: (enviada: boolean) => void
}) {
  const dialogo = useRef<HTMLDialogElement>(null)
  const tituloId = useId()
  const [periodos, setPeriodos] = useState<Esquemas['PeriodoCalificado'][] | null>(null)
  const [errorDeCarga, setErrorDeCarga] = useState<string | null>(null)
  const [errorDeEnvio, setErrorDeEnvio] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [enviada, setEnviada] = useState(false)
  const [reintentos, setReintentos] = useState(0)

  useEffect(() => {
    dialogo.current?.showModal()
  }, [])

  useEffect(() => {
    let vigente = true
    setErrorDeCarga(null)
    pedir('get', '/trabajos/{trabajoId}/calificaciones', { ruta: { trabajoId: trabajo.id } })
      .then((lista) => {
        if (vigente) setPeriodos(lista)
      })
      .catch((fallo: unknown) => {
        if (vigente) setErrorDeCarga(textoDeError(fallo))
      })
    return () => {
      vigente = false
    }
  }, [trabajo.id, reintentos])

  async function enviar(cuerpo: CalificacionNueva) {
    setEnviando(true)
    setErrorDeEnvio(null)
    try {
      await pedir('post', '/trabajos/{trabajoId}/calificaciones', {
        ruta: { trabajoId: trabajo.id },
        cuerpo,
      })
      setEnviada(true)
    } catch (fallo) {
      setErrorDeEnvio(textoDeError(fallo))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <dialog
      ref={dialogo}
      className="calificar-dialogo"
      aria-labelledby={tituloId}
      // Mientras se envía no se cierra: la lista quedaría sin la nota recién guardada.
      onCancel={(evento) => {
        if (enviando) evento.preventDefault()
      }}
      onClose={() => alCerrar(enviada)}
    >
      <div className="calificar-caja">
        <button
          type="button"
          className="calificar-cerrar"
          aria-label="Cerrar"
          autoFocus
          disabled={enviando}
          onClick={() => dialogo.current?.close()}
        >
          ×
        </button>

        {errorDeCarga ? (
          <ErrorConReintentar
            mensaje={errorDeCarga}
            alReintentar={() => setReintentos((n) => n + 1)}
          />
        ) : periodos === null ? (
          <Cargando texto="Cargando la calificación…" />
        ) : (
          <VistaDeCalificar
            trabajo={trabajo}
            periodos={periodos}
            enviada={enviada}
            enviando={enviando}
            error={errorDeEnvio}
            alEnviar={enviar}
            alCerrar={() => dialogo.current?.close()}
            tituloId={tituloId}
          />
        )}
      </div>
    </dialog>
  )
}
