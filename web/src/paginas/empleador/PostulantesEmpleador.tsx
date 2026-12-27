import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { pedir } from '../../api/cliente'
import type { components } from '../../api/tipos'
import { extraerError } from './erroresFormulario'

type Oferta = components['schemas']['Oferta']
type PostulacionRecibida = components['schemas']['PostulacionRecibida']
type Estado = components['schemas']['EstadoDePostulacion']

export function PostulantesEmpleador() {
  const [params, setParams] = useSearchParams()
  const [ofertas, setOfertas] = useState<Oferta[]>([])
  const [postulaciones, setPostulaciones] = useState<PostulacionRecibida[]>([])
  const [error, setError] = useState<string | null>(null)
  const [cargando, setCargando] = useState(false)

  const ofertaId = Number(params.get('ofertaId') || ofertas[0]?.id || 0)

  useEffect(() => {
    void (async () => {
      try {
        const pagina = await pedir('get', '/ofertas/mias', { consulta: { pagina: 0, tamano: 30 } })
        setOfertas(pagina.elementos)
        if (!params.get('ofertaId') && pagina.elementos[0]) {
          setParams({ ofertaId: String(pagina.elementos[0].id) }, { replace: true })
        }
      } catch (err) {
        setError(extraerError(err, 'No pudimos cargar tus ofertas.').general ?? null)
      }
    })()
  }, [params, setParams])

  useEffect(() => {
    if (!ofertaId) return
    void (async () => {
      setCargando(true)
      setError(null)
      try {
        const lista = await pedir('get', '/postulaciones/recibidas', { consulta: { ofertaId } })
        setPostulaciones(lista)
      } catch (err) {
        setError(extraerError(err, 'No pudimos cargar las postulaciones.').general ?? null)
      } finally {
        setCargando(false)
      }
    })()
  }, [ofertaId])

  async function decidir(postulacionId: number, estado: Estado) {
    setError(null)
    try {
      const actualizada = await pedir('put', '/postulaciones/{postulacionId}/estado', {
        ruta: { postulacionId },
        cuerpo: { estado },
      })
      setPostulaciones((prev) =>
        prev.map((item) => (item.id === postulacionId ? actualizada : item)),
      )
    } catch (err) {
      setError(extraerError(err, 'No se pudo actualizar la decisión.').general ?? null)
    }
  }

  return (
    <section className="contenedor-pagina">
      <h1>Postulantes</h1>
      <label>
        Oferta
        <select
          value={ofertaId || ''}
          onChange={(e) => setParams({ ofertaId: e.target.value })}
        >
          {ofertas.map((oferta) => (
            <option key={oferta.id} value={oferta.id}>
              {oferta.titulo} ({oferta.estado})
            </option>
          ))}
        </select>
      </label>

      {error && <p role="alert">{error}</p>}
      {cargando ? (
        <p>Cargando postulantes...</p>
      ) : postulaciones.length === 0 ? (
        <p>No hay postulaciones para esta oferta.</p>
      ) : (
        <ul>
          {postulaciones.map(({ id, estado, afinidad, postulante }) => (
            <li key={id} className="tarjeta">
              <h3>
                {postulante.nombre} — Afinidad {afinidad.total}
              </h3>
              <p>
                {postulante.carrera} · Semestre {postulante.semestre}
              </p>
              <p>Habilidades: {postulante.habilidades.join(', ') || 'Sin registrar'}</p>
              <p>
                Nota: {postulante.nota.promedio ?? 'Sin nota'} ({postulante.nota.cantidad})
              </p>
              <p>Estado: {estado}</p>
              <div>
                {estado === 'ENVIADA' && (
                  <>
                    <button type="button" onClick={() => void decidir(id, 'ACEPTADA')}>
                      Aceptar
                    </button>
                    <button type="button" onClick={() => void decidir(id, 'RECHAZADA')}>
                      Rechazar
                    </button>
                  </>
                )}
                {estado !== 'ENVIADA' && (
                  <button type="button" onClick={() => void decidir(id, 'ENVIADA')}>
                    Deshacer elección
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
