import { useEffect, useId, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { pedir } from '../../api/cliente'
import type { components } from '../../api/tipos'
import { Boton } from '../../componentes/Boton'
import { Etiqueta } from '../../componentes/Etiqueta'
import { formatearNota } from '../../utilidades/formatos'
import { ArcosDeNota } from '../perfil/SeccionDeNotas'
import { Cargando, ErrorConReintentar, Vacio } from '../trabajos/estados'
import { AvatarPersona } from './AvatarPersona'
import { extraerError } from './erroresFormulario'
import { nombreDeEstadoDeOferta, nombreDeEstadoDePostulacion } from './etiquetas'

type Oferta = components['schemas']['Oferta']
type PostulacionRecibida = components['schemas']['PostulacionRecibida']
type Estado = components['schemas']['EstadoDePostulacion']

export function ContenidoPerfilPostulante({
  postulacion,
  alDecidir,
  mostrarHistorial,
  alAlternarHistorial,
  enviando = false,
  errorModal = null,
}: {
  postulacion: PostulacionRecibida
  alDecidir: (postulacionId: number, estado: Estado) => void
  mostrarHistorial: boolean
  alAlternarHistorial: () => void
  enviando?: boolean
  errorModal?: string | null
}) {
  const { id, estado, postulante } = postulacion
  return (
    <div className="emp-perfil-modal">
      <AvatarPersona fotoUrl={postulante.fotoUrl} nombre={postulante.nombre} grande />
      <div>
        <h2>{postulante.nombre}</h2>
        <p className="empleador-dato">
          {postulante.carrera}, {postulante.semestre}.º semestre
        </p>
      </div>

      <div className="emp-nota-inline">
        {postulante.nota.promedio !== null && <ArcosDeNota valor={postulante.nota.promedio} />}
        <span className="empleador-dato">
          {formatearNota(postulante.nota)}
          {postulante.nota.cantidad > 0 ? ` (${postulante.nota.cantidad})` : ''}
        </span>
      </div>

      {postulante.habilidades.length > 0 ? (
        <ul className="lista-etiquetas" aria-label="Habilidades">
          {postulante.habilidades.map((habilidad) => (
            <li key={habilidad}>
              <Etiqueta tono="arena">{habilidad}</Etiqueta>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empleador-dato">Sin habilidades registradas.</p>
      )}

      <Boton
        variante="borde"
        aria-expanded={mostrarHistorial}
        onClick={alAlternarHistorial}
      >
        {mostrarHistorial ? 'Ocultar historial de trabajos' : 'Ver historial de trabajos'}
      </Boton>

      {mostrarHistorial && (
        <div className="emp-historial-postulante">
          <strong>Trabajos terminados</strong>
          {postulante.historial.length === 0 ? (
            <p className="empleador-dato">Aún no tiene trabajos terminados en camello.</p>
          ) : (
            <ul>
              {postulante.historial.map((item, idx) => (
                <li key={`${item.titulo}-${idx}`}>
                  {item.titulo} ·{' '}
                  {item.nota !== null
                    ? `${String(item.nota).replace('.', ',')} de 5`
                    : 'Nota aún no visible'}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {errorModal && (
        <p className="campo-error" role="alert">
          {errorModal}
        </p>
      )}

      {estado === 'ENVIADA' ? (
        <>
          <Boton disabled={enviando} onClick={() => alDecidir(id, 'ACEPTADA')}>Aceptar</Boton>
          <Boton variante="borde" disabled={enviando} onClick={() => alDecidir(id, 'RECHAZADA')}>
            Esta vez no
          </Boton>
        </>
      ) : (
        <Boton variante="borde" disabled={enviando} onClick={() => alDecidir(id, 'ENVIADA')}>
          Deshacer elección
        </Boton>
      )}
    </div>
  )
}

function ModalPerfilPostulante({
  postulacion,
  alCerrar,
  alDecidir,
}: {
  postulacion: PostulacionRecibida
  alCerrar: () => void
  alDecidir: (postulacionId: number, estado: Estado) => Promise<string | null>
}) {
  const dialogo = useRef<HTMLDialogElement>(null)
  const [mostrarHistorial, setMostrarHistorial] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [errorModal, setErrorModal] = useState<string | null>(null)

  useEffect(() => {
    const el = dialogo.current
    if (el && typeof el.showModal === 'function' && !el.open) el.showModal()
  }, [])

  async function manejarDecision(postulacionId: number, estado: Estado) {
    setEnviando(true)
    setErrorModal(null)
    const mensajeError = await alDecidir(postulacionId, estado)
    setEnviando(false)
    if (mensajeError) {
      setErrorModal(mensajeError)
      return
    }
    dialogo.current?.close()
  }

  return (
    <dialog
      ref={dialogo}
      className="vista-rapida-dialogo emp-dialogo-perfil"
      aria-label={`Perfil de ${postulacion.postulante.nombre}`}
      onClose={alCerrar}
      onClick={(evento) => {
        if (evento.target === dialogo.current && !enviando) dialogo.current?.close()
      }}
    >
      <div className="vista-rapida">
        <div className="emp-modal-cabecera">
          <button
            type="button"
            className="emp-boton-cerrar"
            aria-label="Cerrar"
            disabled={enviando}
            onClick={() => dialogo.current?.close()}
          >
            ×
          </button>
        </div>
        <ContenidoPerfilPostulante
          postulacion={postulacion}
          mostrarHistorial={mostrarHistorial}
          alAlternarHistorial={() => setMostrarHistorial((prev) => !prev)}
          enviando={enviando}
          errorModal={errorModal}
          alDecidir={(postulacionId, estado) => void manejarDecision(postulacionId, estado)}
        />
      </div>
    </dialog>
  )
}

export function ListaDePostulantes({
  postulaciones,
  alDecidir,
  alVerPerfil,
}: {
  postulaciones: PostulacionRecibida[]
  alDecidir: (postulacionId: number, estado: Estado) => void
  alVerPerfil?: (postulacion: PostulacionRecibida) => void
}) {
  if (postulaciones.length === 0) return <Vacio>No hay postulaciones para esta oferta.</Vacio>

  return (
    <ul className="emp-grid-arcos">
      {postulaciones.map((postulacion) => {
        const { id, estado, afinidad, postulante } = postulacion
        const tono = estado === 'ACEPTADA' ? 'tinta' : estado === 'RECHAZADA' ? 'arena' : 'clara'
        return (
          <li key={id}>
            <article className="emp-tarjeta-arco">
              <div className="emp-tarjeta-arco-foto">
                <AvatarPersona fotoUrl={postulante.fotoUrl} nombre={postulante.nombre} grande />
              </div>

              <div className="empleador-cabecera-fila">
                <div>
                  <h2>
                    <button
                      type="button"
                      className="emp-tarjeta-nombre-boton"
                      onClick={() => alVerPerfil?.(postulacion)}
                    >
                      {postulante.nombre}
                    </button>
                  </h2>
                  <p className="empleador-dato">
                    {postulante.carrera}, {postulante.semestre}.º semestre
                  </p>
                </div>
                <Etiqueta tono={tono}>{nombreDeEstadoDePostulacion(estado)}</Etiqueta>
              </div>

              <ul className="arcos-emp" aria-label={`Desglose de afinidad de ${postulante.nombre}`}>
                {[
                  { nombre: 'Habilidades', valor: afinidad.habilidades, max: 40 },
                  { nombre: 'Experiencia', valor: afinidad.experiencia, max: 25 },
                  { nombre: 'Cercanía', valor: afinidad.cercania, max: 20 },
                  { nombre: 'Gustos', valor: afinidad.gustos, max: 15 },
                ].map((parte) => (
                  <li key={parte.nombre} className="arco-emp">
                    <div className="arco-emp-marco">
                      <div
                        className="arco-emp-relleno"
                        style={{
                          height: `${Math.min(100, Math.round((parte.valor / parte.max) * 100))}%`,
                        }}
                      />
                      <span className="arco-emp-numero">{parte.valor}</span>
                    </div>
                    <span className="arco-emp-nombre">{parte.nombre}</span>
                  </li>
                ))}
              </ul>

              <p className="afinidad-linea">{afinidad.total} de 100</p>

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
                      Esta vez no
                    </Boton>
                  </>
                ) : (
                  <Boton variante="borde" chico onClick={() => alDecidir(id, 'ENVIADA')}>
                    Deshacer elección
                  </Boton>
                )}
              </div>
            </article>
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
  const [perfilAbierto, setPerfilAbierto] = useState<PostulacionRecibida | null>(null)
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

  async function decidir(postulacionId: number, estado: Estado): Promise<string | null> {
    setError(null)
    try {
      const actualizada = await pedir('put', '/postulaciones/{postulacionId}/estado', {
        ruta: { postulacionId },
        cuerpo: { estado },
      })
      setPostulaciones((prev) =>
        prev.map((item) => (item.id === postulacionId ? actualizada : item)),
      )
      return null
    } catch (err) {
      const mensaje = extraerError(err, 'No se pudo actualizar la decisión.').general ?? 'No se pudo actualizar la decisión.'
      setError(mensaje)
      return mensaje
    }
  }

  return (
    <div className="empleador-pagina">
      <header className="empleador-encabezado">
        <h1>¿Con quién te quedas?</h1>
        <p className="ayuda">Ordenados de mayor a menor afinidad. Toca un nombre para ver su perfil e historial.</p>
      </header>

      {ofertas.length > 0 && (
        <div className="campo emp-selector-pildora">
          <label className="sr-only" htmlFor={idSelectOferta}>
            Oferta
          </label>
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
          alVerPerfil={setPerfilAbierto}
        />
      )}

      {perfilAbierto && (
        <ModalPerfilPostulante
          postulacion={perfilAbierto}
          alCerrar={() => setPerfilAbierto(null)}
          alDecidir={decidir}
        />
      )}
    </div>
  )
}