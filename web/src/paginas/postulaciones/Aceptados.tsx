import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { pedir } from '../../api/cliente'
import type { components } from '../../api/tipos'
import { AccionDeCalificar } from './AccionDeCalificar'
import { EstadoDePostulacion } from './EstadoDePostulacion'
import { textoDeError, formatearPago, formatearTurno } from '../../utilidades/formatos'
import { MapaDelBarrio } from '../trabajos/DetalleDeTrabajo'
import { Cargando, ErrorConReintentar, Vacio } from '../trabajos/estados'

type Esquemas = components['schemas']
type PostulacionEnviada = Esquemas['PostulacionEnviada']
type Trabajo = Esquemas['Trabajo']

export function VistaDeAceptados({
  postulaciones,
  trabajos,
}: {
  postulaciones: PostulacionEnviada[]
  trabajos: Trabajo[]
}) {
  return (
    <>
      <section className="seccion" aria-label="Tus postulaciones">
        <h2>Tus postulaciones</h2>
        {postulaciones.length === 0 ? (
          <Vacio>Aún no tienes postulaciones. Postula en Trabajos.</Vacio>
        ) : (
          <>
            {postulaciones.map((postulacion) => (
              <div key={postulacion.id} className="postulacion">
                <h3>
                  <Link to={`/trabajo/${postulacion.oferta.id}`}>{postulacion.oferta.titulo}</Link>
                </h3>
                <p>
                  {postulacion.oferta.barrio} ·{' '}
                  <EstadoDePostulacion estado={postulacion.estado} />
                </p>
              </div>
            ))}
          </>
        )}
      </section>

      <section className="seccion" aria-label="Tus trabajos activos">
        <h2>Tus trabajos activos</h2>
        {trabajos.length === 0 ? (
          <Vacio>No tienes trabajos activos. Cuando te acepten, aparecerán aquí con su dirección.</Vacio>
        ) : (
          <>
            {trabajos.map((trabajo) => (
              <article key={trabajo.id} className="trabajo-activo">
                <h3>{trabajo.oferta.titulo}</h3>
                <p className="direccion">{trabajo.direccion}</p>
                <p>
                  {formatearTurno(trabajo.oferta.turno)} · {trabajo.oferta.barrio}
                </p>
                <p className="pago-ganados">{formatearPago(trabajo.oferta)}</p>
                <MapaDelBarrio barrio={trabajo.oferta.barrio} destino={trabajo.direccion} />
                <AccionDeCalificar trabajo={trabajo} />
              </article>
            ))}
          </>
        )}
      </section>
    </>
  )
}

/** Aceptados: postulaciones enviadas con su estado, y trabajos activos con dirección exacta. */
export function Aceptados() {
  const [postulaciones, setPostulaciones] = useState<PostulacionEnviada[] | null>(null)
  const [trabajos, setTrabajos] = useState<Trabajo[] | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reintentos, setReintentos] = useState(0)
  const secuencia = useRef(0)

  useEffect(() => {
    const mia = ++secuencia.current
    setCargando(true)
    setError(null)
    Promise.all([
      pedir('get', '/postulaciones/enviadas'),
      pedir('get', '/trabajos', { consulta: { estado: 'POR_EMPEZAR' } }),
      pedir('get', '/trabajos', { consulta: { estado: 'EN_CURSO' } }),
    ])
      .then(([enviadas, porEmpezar, enCurso]) => {
        if (mia === secuencia.current) {
          setPostulaciones(enviadas)
          setTrabajos([...porEmpezar, ...enCurso])
        }
      })
      .catch((fallo: unknown) => {
        if (mia !== secuencia.current) return
        setError(textoDeError(fallo))
      })
      .finally(() => {
        if (mia === secuencia.current) setCargando(false)
      })
  }, [reintentos])

  const reintentar = () => setReintentos((n) => n + 1)

  return (
    <div className="aceptados">
      <h1>Aceptados</h1>
      {cargando ? (
        <Cargando texto="Cargando tus aceptados…" />
      ) : error ? (
        <ErrorConReintentar mensaje={error} alReintentar={reintentar} />
      ) : (
        <VistaDeAceptados postulaciones={postulaciones ?? []} trabajos={trabajos ?? []} />
      )}
    </div>
  )
}
