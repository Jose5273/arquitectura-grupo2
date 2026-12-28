import { useEffect, useId, useState } from 'react'
import { useSearchParams } from 'react-router'
import { pedir } from '../../api/cliente'
import type { components } from '../../api/tipos'
import { Boton } from '../../componentes/Boton'
import { Etiqueta } from '../../componentes/Etiqueta'
import { Tarjeta } from '../../componentes/Tarjeta'
import { formatearNota } from '../../utilidades/formatos'
import { Cargando, ErrorConReintentar, Vacio } from '../trabajos/estados'
import { extraerError } from './erroresFormulario'
import { nombreDeEstadoDeOferta, nombreDeEstadoDePostulacion } from './etiquetas'

type Oferta = components['schemas']['Oferta']
type PostulacionRecibida = components['schemas']['PostulacionRecibida']
type Estado = components['schemas']['EstadoDePostulacion']

export function ListaDePostulantes({
  postulaciones,
  alDecidir,
}: {
  postulaciones: PostulacionRecibida[]
  alDecidir: (postulacionId: number, estado: Estado) => void
}) {
  if (postulaciones.length === 0) return <Vacio>No hay postulaciones para esta oferta.</Vacio>

  return (
    <ul className="empleador-lista">
      {postulaciones.map(({ id, estado, afinidad, postulante }) => {
        const tono = estado === 'ACEPTADA' ? 'tinta' : estado === 'RECHAZADA' ? 'arena' : 'clara'
        return (
          <li key={id}>
            <Tarjeta className="empleador-tarjeta">
              <div className="empleador-cabecera-fila">
                <div>
                  <h2>{postulante.nombre}</h2>
                  <p className="empleador-dato">
                    {postulante.carrera} · Semestre {postulante.semestre}
                  </p>
                </div>
                <Etiqueta tono={tono}>{nombreDeEstadoDePostulacion(estado)}</Etiqueta>
              </div>

              <p className="afinidad-linea">Afinidad total: {afinidad.total} de 100</p>

              <ul className="arcos" aria-label={`Desglose de afinidad de ${postulante.nombre}`}>
                {[
                  { nombre: 'Habilidades', valor: afinidad.habilidades, max: 40 },
                  { nombre: 'Experiencia', valor: afinidad.experiencia, max: 25 },
                  { nombre: 'Cercanía', valor: afinidad.cercania, max: 20 },
                  { nombre: 'Gustos', valor: afinidad.gustos, max: 15 },
                ].map((parte) => (
                  <li key={parte.nombre} className="arco">
                    <div className="arco-marco">
                      <div
                        className="arco-relleno"
                        style={{ height: `${Math.min(100, Math.round((parte.valor / parte.max) * 100))}%` }}
                      />
                    </div>
                    <span className="arco-numero">{parte.valor}</span>
                    <span className="arco-nombre">{parte.nombre}</span>
                  </li>
                ))}
              </ul>

              {postulante.habilidades.length > 0 ? (
                <ul className="lista-etiquetas">
                  {postulante.habilidades.map((habilidad) => (
                    <li key={habilidad}>
                      <Etiqueta tono="clara">{habilidad}</Etiqueta>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="empleador-dato">Sin habilidades registradas.</p>
              )}

              <p className="empleador-dato">
                Nota: {formatearNota(postulante.nota)}
                {postulante.nota.cantidad > 0 ? ` (${postulante.nota.cantidad})` : ''}
              </p>

              <div className="empleador-acciones">
                {estado === 'ENVIADA' ? (
                  <>
                    <Boton chico onClick={() => alDecidir(id, 'ACEPTADA')}>
                      Aceptar
                    </Boton>
                    <Boton variante="borde" chico onClick={() => alDecidir(id, 'RECHAZADA')}>
                      Rechazar
                    </Boton>
                  </>
                ) : (
                  <Boton variante="borde" chico onClick={() => alDecidir(id, 'ENVIADA')}>
                    Deshacer elección
                  </Boton>
                )}
              </div>
            </Tarjeta>
          </li>
        )
      })}
    </ul>
  )
}

export function PostulantesEmpleador() {
  const idSelectOferta = useId()
  const [params, setParams] = useSearchParams()
  const [ofertas, setOfertas] = useState<Oferta[]>([])
  const [postulaciones, setPostulaciones] = useState<PostulacionRecibida[]>([])
  const [error, setError] = useState<string | null>(null)
  const [cargandoOfertas, setCargandoOfertas] = useState(true)
  const [cargandoPostulantes, setCargandoPostulantes] = useState(false)
  const [recarga, setRecarga] = useState(0)

  const ofertaEnUrl = Number(params.get('ofertaId') || 0)
  const ofertaId = ofertaEnUrl || ofertas[0]?.id || 0

  useEffect(() => {
    let vigente = true
    setCargandoOfertas(true)
    pedir('get', '/ofertas/mias', { consulta: { pagina: 0, tamano: 30 } })
      .then((pagina) => {
        if (!vigente) return
        setOfertas(pagina.elementos)
        if (!ofertaEnUrl && pagina.elementos[0]) {
          setParams({ ofertaId: String(pagina.elementos[0].id) }, { replace: true })
        }
      })
      .catch((err) => {
        if (vigente) setError(extraerError(err, 'No pudimos cargar tus ofertas.').general ?? null)
      })
      .finally(() => {
        if (vigente) setCargandoOfertas(false)
      })
    return () => {
      vigente = false
    }
    // Solo carga la lista de ofertas al montar la pantalla.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recarga])

  useEffect(() => {
    if (!ofertaId) return
    let vigente = true
    setCargandoPostulantes(true)
    setError(null)
    pedir('get', '/postulaciones/recibidas', { consulta: { ofertaId } })
      .then((lista) => {
        if (vigente) setPostulaciones(lista)
      })
      .catch((err) => {
        if (vigente) setError(extraerError(err, 'No pudimos cargar las postulaciones.').general ?? null)
      })
      .finally(() => {
        if (vigente) setCargandoPostulantes(false)
      })
    return () => {
      vigente = false
    }
  }, [ofertaId, recarga])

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
    <div className="empleador-pagina">
      <header className="empleador-encabezado">
        <h1>Postulantes</h1>
        <p className="ayuda">Ordenados de mayor a menor afinidad. Solo ves datos académicos y de experiencia.</p>
      </header>

      {ofertas.length > 0 && (
        <div className="campo empleador-selector-oferta">
          <label htmlFor={idSelectOferta}>Oferta</label>
          <select
            id={idSelectOferta}
            value={ofertaId || ''}
            onChange={(evento) => setParams({ ofertaId: evento.target.value })}
          >
            {ofertas.map((oferta) => (
              <option key={oferta.id} value={oferta.id}>
                {oferta.titulo} ({nombreDeEstadoDeOferta(oferta.estado)})
              </option>
            ))}
          </select>
        </div>
      )}

      {error && (
        <ErrorConReintentar mensaje={error} alReintentar={() => setRecarga((n) => n + 1)} />
      )}

      {cargandoOfertas || cargandoPostulantes ? (
        <Cargando texto="Cargando postulantes..." />
      ) : ofertas.length === 0 ? (
        <Vacio>Todavía no tienes ofertas publicadas para ver postulantes.</Vacio>
      ) : (
        <ListaDePostulantes
          postulaciones={postulaciones}
          alDecidir={(postulacionId, estado) => void decidir(postulacionId, estado)}
        />
      )}
    </div>
  )
}