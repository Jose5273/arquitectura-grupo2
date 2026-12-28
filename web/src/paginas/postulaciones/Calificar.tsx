import { type FormEvent, useEffect, useId, useState } from 'react'
import { Link, useParams } from 'react-router'
import { pedir } from '../../api/cliente'
import type { components } from '../../api/tipos'
import { Boton } from '../../componentes/Boton'
import { Tarjeta } from '../../componentes/Tarjeta'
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
    <Tarjeta>
      <h2>Notas anteriores</h2>
      <ul className="notas-previas">
        {periodos.map(({ periodo, mia, delOtro }) => (
          <li key={periodo}>
            <strong>{periodo}</strong> · Tú: {mia ? `${mia.nota} de 5` : 'sin nota'} · Negocio:{' '}
            {delOtro ? `${delOtro.nota} de 5` : 'aún no visible'}
          </li>
        ))}
      </ul>
    </Tarjeta>
  )
}

export function VistaDeCalificar({
  trabajo,
  periodos,
  enviada = false,
  enviando = false,
  error,
  alEnviar,
}: {
  trabajo: Esquemas['Trabajo']
  periodos: Esquemas['PeriodoCalificado'][]
  enviada?: boolean
  enviando?: boolean
  error?: string | null
  alEnviar?: (calificacion: CalificacionNueva) => void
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
      <h1>¿Cómo te fue?</h1>
      <p className="titulo-trabajo">{trabajo.oferta.titulo}</p>

      {enviada || !trabajo.puedoCalificar ? (
        <Tarjeta>
          <p role="status">
            {enviada
              ? 'Calificación enviada. Verás la del negocio cuando ambos califiquen.'
              : motivoSinCalificar(trabajo)}
          </p>
          <p>
            <Link to={trabajo.estado === 'TERMINADO' ? '/historial' : '/aceptados'}>Volver</Link>
          </p>
        </Tarjeta>
      ) : (
        <form className="formulario-calificar" onSubmit={enviar}>
          <fieldset className="grupo-calificar">
            <legend>Tu nota, del 1 al 5</legend>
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
          </fieldset>

          <fieldset className="grupo-calificar">
            <legend>¿Qué destacas? (opcional)</legend>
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
            <label htmlFor={comentarioId}>Cuenta algo más, si quieres</label>
            <textarea
              id={comentarioId}
              value={comentario}
              onChange={(evento) => setComentario(evento.target.value)}
              maxLength={300}
            />
            <p className="contador-comentario">{comentario.length} de 300</p>
          </div>

          <p className="aviso-calificar">Las dos notas se muestran juntas, cuando ambos califican.</p>
          {error && <p role="alert">{error}</p>}
          <Boton type="submit" disabled={nota === null || enviando}>
            {enviando ? 'Enviando…' : 'Enviar calificación'}
          </Boton>
        </form>
      )}

      <NotasPorPeriodo periodos={periodos} />
    </div>
  )
}

export function Calificar() {
  const id = Number(useParams().trabajoId)
  const [datos, setDatos] = useState<{
    trabajo: Esquemas['Trabajo']
    periodos: Esquemas['PeriodoCalificado'][]
  } | null>(null)
  const [errorDeCarga, setErrorDeCarga] = useState<string | null>(null)
  const [errorDeEnvio, setErrorDeEnvio] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [enviada, setEnviada] = useState(false)
  const [reintentos, setReintentos] = useState(0)

  useEffect(() => {
    let vigente = true
    setDatos(null)
    setErrorDeCarga(null)
    setErrorDeEnvio(null)
    setEnviada(false)
    if (!Number.isInteger(id) || id < 1) {
      setErrorDeCarga('No encontramos el trabajo.')
      return
    }
    // El contrato no tiene GET /trabajos/{id}: el trabajo se busca en la lista.
    Promise.all([
      pedir('get', '/trabajos'),
      pedir('get', '/trabajos/{trabajoId}/calificaciones', { ruta: { trabajoId: id } }),
    ])
      .then(([trabajos, periodos]) => {
        if (!vigente) return
        const trabajo = trabajos.find((uno) => uno.id === id)
        if (trabajo) setDatos({ trabajo, periodos })
        else setErrorDeCarga('No encontramos el trabajo.')
      })
      .catch((fallo: unknown) => vigente && setErrorDeCarga(textoDeError(fallo)))
    return () => {
      vigente = false
    }
  }, [id, reintentos])

  async function enviar(cuerpo: CalificacionNueva) {
    setEnviando(true)
    setErrorDeEnvio(null)
    try {
      await pedir('post', '/trabajos/{trabajoId}/calificaciones', { ruta: { trabajoId: id }, cuerpo })
      setEnviada(true)
    } catch (fallo) {
      setErrorDeEnvio(textoDeError(fallo))
    } finally {
      setEnviando(false)
    }
  }

  if (errorDeCarga) {
    return (
      <ErrorConReintentar mensaje={errorDeCarga} alReintentar={() => setReintentos((n) => n + 1)} />
    )
  }
  if (!datos) return <Cargando texto="Cargando la calificación…" />
  return (
    <VistaDeCalificar
      {...datos}
      enviada={enviada}
      enviando={enviando}
      error={errorDeEnvio}
      alEnviar={enviar}
    />
  )
}
