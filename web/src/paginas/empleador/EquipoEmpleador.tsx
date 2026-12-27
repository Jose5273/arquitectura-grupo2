import { useEffect, useState, type FormEvent } from 'react'
import { pedir } from '../../api/cliente'
import type { components } from '../../api/tipos'
import { extraerError } from './erroresFormulario'

type Trabajo = components['schemas']['Trabajo']
type Etiqueta = NonNullable<components['schemas']['CalificacionNueva']['etiquetas']>[number]

const ETIQUETAS_EMPLEADOR: Etiqueta[] = [
  'FUE_PUNTUAL',
  'APRENDE_RAPIDO',
  'RESUELVE_SOLO',
  'TRATA_BIEN',
]

export function EquipoEmpleador() {
  const [trabajos, setTrabajos] = useState<Trabajo[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [mensaje, setMensaje] = useState('')
  const [nota, setNota] = useState('5')
  const [comentario, setComentario] = useState('')
  const [etiquetas, setEtiquetas] = useState<Etiqueta[]>(['FUE_PUNTUAL'])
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

  async function avanzar(trabajoId: number, estado: 'EN_CURSO' | 'TERMINADO') {
    setError(null)
    setMensaje('')
    try {
      const actualizado = await pedir('put', '/trabajos/{trabajoId}/estado', {
        ruta: { trabajoId },
        cuerpo: { estado },
      })
      setTrabajos((prev) => prev.map((t) => (t.id === trabajoId ? actualizado : t)))
      setMensaje(`Trabajo actualizado a ${estado}.`)
    } catch (err) {
      setError(extraerError(err, 'No se pudo avanzar el estado.').general ?? null)
    }
  }

  function alternarEtiqueta(etiqueta: Etiqueta) {
    setEtiquetas((prev) =>
      prev.includes(etiqueta) ? prev.filter((item) => item !== etiqueta) : [...prev, etiqueta],
    )
  }

  async function enviarCalificacion(evento: FormEvent, trabajoId: number) {
    evento.preventDefault()
    setError(null)
    setMensaje('')
    try {
      await pedir('post', '/trabajos/{trabajoId}/calificaciones', {
        ruta: { trabajoId },
        cuerpo: {
          nota: Number(nota),
          etiquetas,
          comentario: comentario.trim() || undefined,
        },
      })
      setComentario('')
      setCalificandoId(null)
      setMensaje('Calificación enviada.')
      await cargar()
    } catch (err) {
      setError(extraerError(err, 'No se pudo guardar la calificación.').general ?? null)
    }
  }

  return (
    <section className="contenedor-pagina">
      <h1>Equipo</h1>
      {mensaje && <p role="status">{mensaje}</p>}
      {error && <p role="alert">{error}</p>}

      {cargando ? (
        <p>Cargando equipo...</p>
      ) : trabajos.length === 0 ? (
        <p>Todavía no tienes estudiantes asignados.</p>
      ) : (
        <ul>
          {trabajos.map((trabajo) => (
            <li key={trabajo.id} className="tarjeta">
              <h3>
                {trabajo.estudiante.nombre} — {trabajo.oferta.titulo}
              </h3>
              <p>Estado: {trabajo.estado}</p>
              <p>Dirección: {trabajo.direccion}</p>
              <div>
                {trabajo.estado === 'POR_EMPEZAR' && (
                  <>
                    {!trabajo.oferta.turno || trabajo.oferta.turno.tipo === 'SEMANAL' ? (
                      <button type="button" onClick={() => void avanzar(trabajo.id, 'EN_CURSO')}>
                        Marcar en curso
                      </button>
                    ) : null}
                    <button type="button" onClick={() => void avanzar(trabajo.id, 'TERMINADO')}>
                      Marcar terminado
                    </button>
                  </>
                )}
                {trabajo.estado === 'EN_CURSO' && (
                  <button type="button" onClick={() => void avanzar(trabajo.id, 'TERMINADO')}>
                    Marcar terminado
                  </button>
                )}
                {trabajo.puedoCalificar && (
                  <button
                    type="button"
                    onClick={() => setCalificandoId(calificandoId === trabajo.id ? null : trabajo.id)}
                  >
                    Calificar
                  </button>
                )}
              </div>

              {calificandoId === trabajo.id && (
                <form onSubmit={(e) => void enviarCalificacion(e, trabajo.id)}>
                  <label>
                    Nota (1 a 5)
                    <input
                      type="number"
                      min="1"
                      max="5"
                      step="0.5"
                      value={nota}
                      onChange={(e) => setNota(e.target.value)}
                      required
                    />
                  </label>
                  <div>
                    {ETIQUETAS_EMPLEADOR.map((etiqueta) => (
                      <label key={etiqueta}>
                        <input
                          type="checkbox"
                          checked={etiquetas.includes(etiqueta)}
                          onChange={() => alternarEtiqueta(etiqueta)}
                        />
                        {etiqueta}
                      </label>
                    ))}
                  </div>
                  <label>
                    Comentario
                    <textarea
                      value={comentario}
                      onChange={(e) => setComentario(e.target.value)}
                      maxLength={300}
                    />
                  </label>
                  <button type="submit">Guardar calificación</button>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
