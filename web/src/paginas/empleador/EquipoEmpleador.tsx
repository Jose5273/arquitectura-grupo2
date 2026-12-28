import { useEffect, useId, useState, type FormEvent } from 'react'
import { pedir } from '../../api/cliente'
import type { components } from '../../api/tipos'
import { Boton } from '../../componentes/Boton'
import { Campo } from '../../componentes/Campo'
import { Etiqueta } from '../../componentes/Etiqueta'
import { Tarjeta } from '../../componentes/Tarjeta'
import { formatearTurno } from '../../utilidades/formatos'
import { Cargando, ErrorConReintentar, Vacio } from '../trabajos/estados'
import { extraerError, type EstadoError } from './erroresFormulario'
import {
  ETIQUETAS_EMPLEADOR,
  nombreDeEstadoDeTrabajo,
  nombreDeEtiqueta,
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
  const idEtiquetas = useId()
  const idComentario = useId()

  return (
    <form className="empleador-form-calificar" onSubmit={alEnviar} noValidate>
      {errores.general && (
        <p className="campo-error" role="alert">
          {errores.general}
        </p>
      )}
      <Campo
        etiqueta="Nota (entero del 1 al 5)"
        type="number"
        inputMode="numeric"
        min={1}
        max={5}
        step={1}
        value={nota}
        error={errores.campos.nota}
        onChange={(evento) => alCambiarNota(evento.target.value)}
        required
      />

      <fieldset
        className="empleador-grupo-campos"
        aria-invalid={errores.campos.etiquetas ? true : undefined}
        aria-describedby={errores.campos.etiquetas ? idEtiquetas : undefined}
      >
        <legend>Lo que destacarías (hasta 4)</legend>
        <div className="chips">
          {ETIQUETAS_EMPLEADOR.map((etiqueta) => (
            <button
              key={etiqueta}
              type="button"
              className="chip"
              aria-pressed={etiquetas.includes(etiqueta)}
              onClick={() => alAlternarEtiqueta(etiqueta)}
            >
              {nombreDeEtiqueta(etiqueta)}
            </button>
          ))}
        </div>
        {errores.campos.etiquetas && (
          <p id={idEtiquetas} className="campo-error" role="alert">
            {errores.campos.etiquetas}
          </p>
        )}
      </fieldset>

      <div className="campo">
        <label htmlFor={idComentario}>Comentario (opcional, hasta 300 caracteres)</label>
        <textarea
          id={idComentario}
          value={comentario}
          maxLength={300}
          aria-invalid={errores.campos.comentario ? true : undefined}
          aria-describedby={errores.campos.comentario ? `${idComentario}-error` : undefined}
          onChange={(evento) => alCambiarComentario(evento.target.value)}
        />
        {errores.campos.comentario && (
          <p id={`${idComentario}-error`} className="campo-error" role="alert">
            {errores.campos.comentario}
          </p>
        )}
      </div>

      <div className="empleador-acciones">
        <Boton type="submit" chico disabled={enviando}>
          {enviando ? 'Guardando...' : 'Guardar calificación'}
        </Boton>
        <Boton variante="borde" chico onClick={alCancelar} disabled={enviando}>
          Cancelar
        </Boton>
      </div>
    </form>
  )
}

export function EquipoEmpleador() {
  const [trabajos, setTrabajos] = useState<Trabajo[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [mensaje, setMensaje] = useState('')
  const [nota, setNota] = useState('5')
  const [comentario, setComentario] = useState('')
  const [etiquetas, setEtiquetas] = useState<EtiquetaDeCalificacion[]>(['FUE_PUNTUAL'])
  const [erroresCalificacion, setErroresCalificacion] = useState<EstadoError>({ campos: {} })
  const [enviando, setEnviando] = useState(false)
  const [calificandoId, setCalificandoId] = useState<number | null>(null)

  async function cargar() {
    setCargando(true)
    setError(null)
    try {
      const lista = await pedir('get', '/trabajos')
      setTrabajos(lista)
    } catch (err) {
      setError(extraerError(err, 'No pudimos cargar tu equipo.').general ?? null)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    void cargar()
  }, [])

  function abrirCalificacion(trabajoId: number) {
    if (calificandoId === trabajoId) {
      setCalificandoId(null)
      return
    }
    setNota('5')
    setComentario('')
    setEtiquetas(['FUE_PUNTUAL'])
    setErroresCalificacion({ campos: {} })
    setCalificandoId(trabajoId)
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
      setCalificandoId(null)
      setMensaje('Calificación enviada.')
      await cargar()
    } catch (err) {
      setErroresCalificacion(extraerError(err, 'No se pudo guardar la calificación.'))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="empleador-pagina">
      <header className="empleador-encabezado">
        <h1>Equipo</h1>
        <p className="ayuda">Gestiona el avance de los trabajos aceptados y califica a cada estudiante.</p>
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
        <ul className="empleador-lista">
          {trabajos.map((trabajo) => (
            <li key={trabajo.id}>
              <Tarjeta className="empleador-tarjeta">
                <div className="empleador-cabecera-fila">
                  <div>
                    <h2>{trabajo.estudiante.nombre}</h2>
                    <p className="empleador-dato">{trabajo.oferta.titulo}</p>
                  </div>
                  <Etiqueta tono={trabajo.estado === 'TERMINADO' ? 'arena' : 'tinta'}>
                    {nombreDeEstadoDeTrabajo(trabajo.estado)}
                  </Etiqueta>
                </div>

                <p className="empleador-dato">
                  {formatearTurno(trabajo.oferta.turno)} · Dirección: {trabajo.direccion}
                </p>

                <div className="empleador-acciones">
                  {trabajo.estado === 'POR_EMPEZAR' && trabajo.oferta.turno.tipo === 'SEMANAL' && (
                    <Boton chico onClick={() => void avanzar(trabajo.id, 'EN_CURSO')}>
                      Marcar en curso
                    </Boton>
                  )}
                  {(trabajo.estado === 'POR_EMPEZAR' || trabajo.estado === 'EN_CURSO') && (
                    <Boton
                      variante={trabajo.estado === 'POR_EMPEZAR' && trabajo.oferta.turno.tipo === 'SEMANAL' ? 'borde' : 'primario'}
                      chico
                      onClick={() => void avanzar(trabajo.id, 'TERMINADO')}
                    >
                      Marcar terminado
                    </Boton>
                  )}
                  {trabajo.puedoCalificar && (
                    <Boton variante="borde" chico onClick={() => abrirCalificacion(trabajo.id)}>
                      {calificandoId === trabajo.id ? 'Cerrar calificación' : 'Calificar'}
                    </Boton>
                  )}
                </div>

                {calificandoId === trabajo.id && (
                  <FormularioCalificacion
                    nota={nota}
                    etiquetas={etiquetas}
                    comentario={comentario}
                    errores={erroresCalificacion}
                    enviando={enviando}
                    alCambiarNota={setNota}
                    alAlternarEtiqueta={alternarEtiqueta}
                    alCambiarComentario={setComentario}
                    alEnviar={(evento) => void enviarCalificacion(evento, trabajo.id)}
                    alCancelar={() => setCalificandoId(null)}
                  />
                )}
              </Tarjeta>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}