import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { pedir } from '../../api/cliente'
import type { components } from '../../api/tipos'
import { useCatalogos } from '../../hooks/useCatalogos'
import { useSesion } from '../../hooks/useSesion'
import {
  enlaceAMaps,
  formatearLugar,
  formatearTurno,
  partirPago,
  textoDeError,
} from '../../utilidades/formatos'
import { Cargando, ErrorConReintentar, Vacio } from '../trabajos/estados'
import { DibujoDeCategoria } from '../trabajos/TarjetaDeTrabajo'
import { AccionDeCalificar } from './AccionDeCalificar'
import { EstadoDePostulacion } from './EstadoDePostulacion'
import { YaTienesCamello } from './YaTienesCamello'

type Esquemas = components['schemas']
type PostulacionEnviada = Esquemas['PostulacionEnviada']
type Trabajo = Esquemas['Trabajo']
type Catalogos = Esquemas['Catalogos']

function TarjetaDeTrabajoActivo({
  trabajo,
  kmDesdeUce,
  alCalificar,
}: {
  trabajo: Trabajo
  kmDesdeUce?: number
  alCalificar?: () => void
}) {
  const { oferta } = trabajo
  const { monto, unidad } = partirPago(oferta)
  return (
    <article className="tarjeta-trabajo tarjeta-aceptado">
      <div className="tarjeta-imagen">
        <DibujoDeCategoria categoria={oferta.categoria} />
      </div>
      <h3>{oferta.titulo}</h3>
      <p className="tarjeta-meta">
        {formatearTurno(oferta.turno)}
        <br />
        {formatearLugar(oferta.barrio, kmDesdeUce)}
      </p>
      <p className="direccion-trabajo">
        <span>{trabajo.direccion}</span>{' '}
        <a href={enlaceAMaps(trabajo.direccion)} target="_blank" rel="noreferrer">
          Cómo llegar
        </a>
      </p>
      <p className="pago-destacado">
        <span className="pago-monto">{monto}</span> <span className="pago-unidad">{unidad}</span>
      </p>
      <p className="estado-trabajo">
        {trabajo.estado === 'EN_CURSO' ? 'Es tu trabajo' : 'Por empezar'}
      </p>
      <AccionDeCalificar trabajo={trabajo} variante="primario" alCalificar={alCalificar} />
    </article>
  )
}

function TarjetaDePostulacion({
  postulacion,
  kmDesdeUce,
}: {
  postulacion: PostulacionEnviada
  kmDesdeUce?: number
}) {
  const { oferta } = postulacion
  const { monto, unidad } = partirPago(oferta)
  return (
    <article className="tarjeta-trabajo tarjeta-postulacion">
      <div className="tarjeta-imagen">
        <DibujoDeCategoria categoria={oferta.categoria} />
      </div>
      <h3>
        <Link className="tarjeta-disparador" to={`/trabajo/${oferta.id}`}>
          {oferta.titulo}
        </Link>
      </h3>
      <p className="tarjeta-meta">
        {formatearTurno(oferta.turno)}
        <br />
        {formatearLugar(oferta.barrio, kmDesdeUce)}
      </p>
      <p className="pago-destacado">
        <span className="pago-monto">{monto}</span> <span className="pago-unidad">{unidad}</span>
      </p>
      <div className="estado-postulacion">
        <EstadoDePostulacion estado={postulacion.estado} />
      </div>
    </article>
  )
}

export function VistaDeAceptados({
  postulaciones,
  trabajos,
  catalogos = null,
  alCalificar,
}: {
  postulaciones: PostulacionEnviada[]
  trabajos: Trabajo[]
  catalogos?: Catalogos | null
  alCalificar?: () => void
}) {
  const kmDe = (barrio: string) => catalogos?.barrios.find((uno) => uno.nombre === barrio)?.kmDesdeUce

  return (
    <>
      <section className="seccion" aria-label="Tus trabajos activos">
        <h2>Tus trabajos activos</h2>
        {trabajos.length === 0 ? (
          <Vacio>
            No tienes trabajos activos. Cuando te acepten, aparecerán aquí con su dirección.
          </Vacio>
        ) : (
          <div className="lista-trabajos">
            {trabajos.map((trabajo) => (
              <TarjetaDeTrabajoActivo
                key={trabajo.id}
                trabajo={trabajo}
                kmDesdeUce={kmDe(trabajo.oferta.barrio)}
                alCalificar={alCalificar}
              />
            ))}
          </div>
        )}
      </section>

      <section className="seccion" aria-label="Tus postulaciones">
        <h2>Tus postulaciones</h2>
        {postulaciones.length === 0 ? (
          <Vacio>Aún no tienes postulaciones. Postula en Trabajos.</Vacio>
        ) : (
          <div className="lista-trabajos">
            {postulaciones.map((postulacion) => (
              <TarjetaDePostulacion
                key={postulacion.id}
                postulacion={postulacion}
                kmDesdeUce={kmDe(postulacion.oferta.barrio)}
              />
            ))}
          </div>
        )}
      </section>
    </>
  )
}

/** Aceptados: primero los trabajos activos con dirección exacta; debajo tus postulaciones. */
export function Aceptados() {
  const sesion = useSesion()
  const { carga: cargaCatalogos } = useCatalogos()
  const catalogos = cargaCatalogos.estado === 'listo' ? cargaCatalogos.catalogos : null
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
      <h1>Trabajos aceptados</h1>
      {cargando ? (
        <Cargando texto="Cargando tus aceptados…" />
      ) : error ? (
        <ErrorConReintentar mensaje={error} alReintentar={reintentar} />
      ) : (
        <VistaDeAceptados
          postulaciones={postulaciones ?? []}
          trabajos={trabajos ?? []}
          catalogos={catalogos}
          alCalificar={reintentar}
        />
      )}
      {trabajos && <YaTienesCamello trabajos={trabajos} cuentaId={sesion?.cuenta.id} />}
    </div>
  )
}
