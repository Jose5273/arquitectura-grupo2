import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { pedir } from '../../api/cliente'
import type { components } from '../../api/tipos'
import { Boton } from '../../componentes/Boton'
import { Etiqueta } from '../../componentes/Etiqueta'
import { formatearTurno } from '../../utilidades/formatos'
import { Cargando, ErrorConReintentar, Vacio } from '../trabajos/estados'
import { AvatarPersona } from './AvatarPersona'
import { extraerError, type EstadoError } from './erroresFormulario'
import {
  ETIQUETAS_EMPLEADOR,
  nombreDeEstadoDeTrabajo,
  nombreDeEtiqueta,
  primerNombre,
  type EtiquetaDeCalificacion,
} from './etiquetas'
import { validarCalificacion } from './validaciones'

type Trabajo = components['schemas']['Trabajo']

export function FormularioCalificacion({
  nota,
  etiquetas,
  comentario,
  errores,
  enviando,
  alCambiarNota,
  alAlternarEtiqueta,
  alCambiarComentario,
  alEnviar,
  alCancelar,
}: {
  nota: string
  etiquetas: EtiquetaDeCalificacion[]
  comentario: string
  errores: EstadoError
  enviando: boolean
  alCambiarNota: (valor: string) => void
  alAlternarEtiqueta: (etiqueta: EtiquetaDeCalificacion) => void
  alCambiarComentario: (valor: string) => void
  alEnviar: (evento: FormEvent) => void
  alCancelar: () => void
}) {
  const idNotaError = useId()
  const idEtiquetas = useId()
  const idComentario = useId()
  const notaNumero = /^\d+$/.test(nota) ? Number(nota) : null

  return (
    <form className="formulario-calificar" onSubmit={alEnviar} noValidate>
      {errores.general && (
        <p className="campo-error" role="alert">
          {errores.general}
        </p>
      )}

      <fieldset
        className="grupo-calificar"
        aria-invalid={errores.campos.nota ? true : undefined}
        aria-describedby={errores.campos.nota ? idNotaError : undefined}
      >
        <legend className="sr-only">Nota del 1 al 5</legend>
        <div className="arcos-nota">
          {[1, 2, 3, 4, 5].map((valor) => (
            <label key={valor} className="arco-nota">
              <input
                type="radio"
                name="nota"
                value={valor}
                checked={notaNumero === valor}
                onChange={() => alCambiarNota(String(valor))}
              />
              <span className={`arco-barra ${notaNumero !== null && valor <= notaNumero ? 'lleno' : ''}`}>
                <span className="arco-valor">{valor}</span>
              </span>
            </label>
          ))}
        </div>
        <p className="emp-calificar-nota-texto" aria-live="polite">
          {notaNumero !== null ? `${notaNumero} de 5` : 'Elige una nota del 1 al 5'}
        </p>
        {errores.campos.nota && (
          <p id={idNotaError} className="campo-error" role="alert">
            {errores.campos.nota}
          </p>
        )}
      </fieldset>

      <fieldset
        className="grupo-calificar"
        aria-invalid={errores.campos.etiquetas ? true : undefined}
        aria-describedby={errores.campos.etiquetas ? idEtiquetas : undefined}
      >
        <legend className="sr-only">Lo que destacarías (hasta 4)</legend>
        <div className="etiquetas-calificar">
          {ETIQUETAS_EMPLEADOR.map((etiqueta) => (
            <label key={etiqueta} className="etiqueta-opcion">
              <input
                type="checkbox"
                value={etiqueta}
                checked={etiquetas.includes(etiqueta)}
                onChange={() => alAlternarEtiqueta(etiqueta)}
              />
              {nombreDeEtiqueta(etiqueta)}
            </label>
          ))}
        </div>
        {errores.campos.etiquetas && (
          <p id={idEtiquetas} className="campo-error" role="alert">
            {errores.campos.etiquetas}
          </p>
        )}
      </fieldset>

      <div className="campo-comentario">
        <label htmlFor={idComentario} className="sr-only">
          Cuenta algo más, si quieres
        </label>
        <textarea
          id={idComentario}
          placeholder="Cuenta algo más, si quieres"
          value={comentario}
          maxLength={300}
          aria-invalid={errores.campos.comentario ? true : undefined}
          aria-describedby={errores.campos.comentario ? `${idComentario}-error` : undefined}
          onChange={(evento) => alCambiarComentario(evento.target.value)}
        />
        <p className="contador-comentario">{comentario.length} de 300</p>
        {errores.campos.comentario && (
          <p id={`${idComentario}-error`} className="campo-error" role="alert">
            {errores.campos.comentario}
          </p>
        )}
      </div>

      <p className="aviso-calificar">Las dos notas se muestran juntas, cuando ambos califican.</p>

      <Boton type="submit" disabled={enviando || notaNumero === null}>
        {enviando ? 'Enviando...' : 'Enviar calificación'}
      </Boton>
      <Boton variante="borde" chico onClick={alCancelar} disabled={enviando}>
        Cancelar
      </Boton>
    </form>
  )
}

function ModalCalificarEstudiante({
  trabajo,
  nota,
  etiquetas,
  comentario,
  errores,
  enviando,
  alCambiarNota,
  alAlternarEtiqueta,
  alCambiarComentario,
  alEnviar,
  alCerrar,
}: {
  trabajo: Trabajo
  nota: string
  etiquetas: EtiquetaDeCalificacion[]
  comentario: string
  errores: EstadoError
  enviando: boolean
  alCambiarNota: (valor: string) => void
  alAlternarEtiqueta: (etiqueta: EtiquetaDeCalificacion) => void
  alCambiarComentario: (valor: string) => void
  alEnviar: (evento: FormEvent) => void
  alCerrar: () => void
}) {
  const dialogo = useRef<HTMLDialogElement>(null)
  const nombreCorto = primerNombre(trabajo.estudiante.nombre)

  useEffect(() => {
    const el = dialogo.current
    if (el && typeof el.showModal === 'function' && !el.open) el.showModal()
  }, [])

  return (
    <dialog
      ref={dialogo}
      className="vista-rapida-dialogo emp-dialogo-perfil"
      aria-label={`¿Cómo trabajó ${nombreCorto}?`}
      onClose={alCerrar}
      onClick={(evento) => {
        if (evento.target === dialogo.current && !enviando) dialogo.current?.close()
      }}
    >
      <div className="vista-rapida emp-calificar-modal">
        <div className="emp-modal-cabecera">
          <button
            type="button"
            className="emp-boton-cerrar"
            aria-label="Cerrar"
            onClick={() => dialogo.current?.close()}
            disabled={enviando}
          >
            ×
          </button>
        </div>
        <h2>¿Cómo trabajó {nombreCorto}?</h2>
        <p className="titulo-trabajo">{trabajo.oferta.titulo}</p>
        <FormularioCalificacion
          nota={nota}
          etiquetas={etiquetas}
          comentario={comentario}
          errores={errores}
          enviando={enviando}
          alCambiarNota={alCambiarNota}
          alAlternarEtiqueta={alAlternarEtiqueta}
          alCambiarComentario={alCambiarComentario}
          alEnviar={alEnviar}
          alCancelar={() => dialogo.current?.close()}
        />
      </div>
    </dialog>
  )
}

export function EquipoEmpleador() {
  const [params, setParams] = useSearchParams()
  const [trabajos, setTrabajos] = useState<Trabajo[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [mensaje, setMensaje] = useState('')
  const [nota, setNota] = useState('')
  const [comentario, setComentario] = useState('')
  const [etiquetas, setEtiquetas] = useState<EtiquetaDeCalificacion[]>([])
  const [erroresCalificacion, setErroresCalificacion] = useState<EstadoError>({ campos: {} })
  const [enviando, setEnviando] = useState(false)
  const [calificandoId, setCalificandoId] = useState<number | null>(null)

  const calificarEnUrl = Number(params.get('calificar') || 0)

  async function cargar() {
    setCargando(true)
    setError(null)
    try {
      const lista = await pedir('get', '/trabajos')
      setTrabajos(lista)
      if (calificarEnUrl) {
        const encontrado = lista.find((t) => t.id === calificarEnUrl && t.puedoCalificar)
        if (encontrado) {
          setNota('')
          setComentario('')
          setEtiquetas([])
          setErroresCalificacion({ campos: {} })
          setCalificandoId(encontrado.id)
        }
      }
    } catch (err) {
      setError(extraerError(err, 'No pudimos cargar tu equipo.').general ?? null)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    void cargar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function abrirCalificacion(trabajoId: number) {
    setNota('')
    setComentario('')
    setEtiquetas([])
    setErroresCalificacion({ campos: {} })
    setCalificandoId(trabajoId)
  }

  function cerrarCalificacion() {
    setCalificandoId(null)
    if (calificarEnUrl) setParams({}, { replace: true })
  }

  async function avanzar(trabajoId: number, estado: 'EN_CURSO' | 'TERMINADO') {
    setError(null)
    setMensaje('')
    try {
      const actualizado = await pedir('put', '/trabajos/{trabajoId}/estado', {
        ruta: { trabajoId },
        cuerpo: { estado },
      })
      setTrabajos((prev) => prev.map((t) => (t.id === trabajoId ? actualizado : t)))
      setMensaje(`Trabajo actualizado a ${nombreDeEstadoDeTrabajo(estado).toLowerCase()}.`)
    } catch (err) {
      setError(extraerError(err, 'No se pudo avanzar el estado.').general ?? null)
    }
  }

  function alternarEtiqueta(etiqueta: EtiquetaDeCalificacion) {
    setEtiquetas((prev) =>
      prev.includes(etiqueta) ? prev.filter((item) => item !== etiqueta) : [...prev, etiqueta],
    )
  }

  async function enviarCalificacion(evento: FormEvent, trabajoId: number) {
    evento.preventDefault()
    setError(null)
    setMensaje('')
    setErroresCalificacion({ campos: {} })

    const validacion = validarCalificacion({ nota, etiquetas, comentario })
    if (!validacion.datos) {
      setErroresCalificacion({ general: 'Revisa los campos marcados.', campos: validacion.errores })
      return
    }

    setEnviando(true)
    try {
      await pedir('post', '/trabajos/{trabajoId}/calificaciones', {
        ruta: { trabajoId },
        cuerpo: validacion.datos,
      })
      cerrarCalificacion()
      setMensaje('Calificación enviada. Verás la del estudiante cuando ambos califican.')
      await cargar()
    } catch (err) {
      setErroresCalificacion(extraerError(err, 'No se pudo guardar la calificación.'))
    } finally {
      setEnviando(false)
    }
  }

  const trabajoEnModal = trabajos.find((item) => item.id === calificandoId) ?? null

  return (
    <div className="empleador-pagina">
      <header className="empleador-encabezado">
        <h1>Mi equipo</h1>
        <p className="ayuda">Califica a cada estudiante cuando ya trabajó contigo.</p>
      </header>

      {mensaje && (
        <p className="aviso-info" role="status">
          {mensaje}
        </p>
      )}
      {error && <ErrorConReintentar mensaje={error} alReintentar={() => void cargar()} />}

      {cargando ? (
        <Cargando texto="Cargando equipo..." />
      ) : trabajos.length === 0 ? (
        <Vacio>Todavía no tienes estudiantes asignados.</Vacio>
      ) : (
        <ul className="emp-grid-arcos">
          {trabajos.map((trabajo) => {
            const nombreCorto = primerNombre(trabajo.estudiante.nombre)
            const muestraEnCurso =
              trabajo.estado === 'POR_EMPEZAR' && trabajo.oferta.turno.tipo === 'SEMANAL'
            return (
              <li key={trabajo.id}>
                <article className="emp-tarjeta-arco">
                  <div className="emp-tarjeta-arco-foto">
                    <AvatarPersona
                      fotoUrl={trabajo.estudiante.fotoUrl}
                      nombre={trabajo.estudiante.nombre}
                      grande
                    />
                  </div>
                  <div className="empleador-cabecera-fila">
                    <h2>{trabajo.estudiante.nombre}</h2>
                    <Etiqueta tono={trabajo.estado === 'TERMINADO' ? 'arena' : 'tinta'}>
                      {nombreDeEstadoDeTrabajo(trabajo.estado)}
                    </Etiqueta>
                  </div>
                  <p>
                    <strong>{trabajo.oferta.titulo}</strong>
                  </p>
                  <p className="empleador-dato">{formatearTurno(trabajo.oferta.turno)}</p>
                  <p className="empleador-dato">Dirección: {trabajo.direccion}</p>

                  <div className="empleador-acciones">
                    {muestraEnCurso && (
                      <Boton chico onClick={() => void avanzar(trabajo.id, 'EN_CURSO')}>
                        Marcar en curso
                      </Boton>
                    )}
                    {(trabajo.estado === 'POR_EMPEZAR' || trabajo.estado === 'EN_CURSO') && (
                      <Boton
                        variante={muestraEnCurso ? 'borde' : 'primario'}
                        chico
                        onClick={() => void avanzar(trabajo.id, 'TERMINADO')}
                      >
                        Marcar terminado
                      </Boton>
                    )}
                    {trabajo.puedoCalificar && (
                      <Boton
                        variante={trabajo.estado === 'TERMINADO' ? 'primario' : 'borde'}
                        chico
                        onClick={() => abrirCalificacion(trabajo.id)}
                      >
                        Calificar a {nombreCorto}
                      </Boton>
                    )}
                  </div>
                </article>
              </li>
            )
          })}
        </ul>
      )}

      {trabajoEnModal && (
        <ModalCalificarEstudiante
          trabajo={trabajoEnModal}
          nota={nota}
          etiquetas={etiquetas}
          comentario={comentario}
          errores={erroresCalificacion}
          enviando={enviando}
          alCambiarNota={setNota}
          alAlternarEtiqueta={alternarEtiqueta}
          alCambiarComentario={setComentario}
          alEnviar={(evento) => void enviarCalificacion(evento, trabajoEnModal.id)}
          alCerrar={cerrarCalificacion}
        />
      )}
    </div>
  )
}