import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { pedir } from '../../api/cliente'
import { ErrorDeApi } from '../../api/errores'
import type { components } from '../../api/tipos'
import { BotonGuardar } from '../../componentes/BotonGuardar'
import { BotonPostular } from '../postulaciones/BotonPostular'
import {
  bloquesDelDiaParaOferta,
  claseAntesDelTurno,
} from '../../utilidades/calendario'
import {
  formatearDinero,
  formatearKm,
  formatearTurno,
  nombreDePago,
  nombreDePromesa,
  nombreDiaDeTurno,
  partirPago,
  textoDeError,
} from '../../utilidades/formatos'
import { Cargando, ErrorConReintentar } from './estados'
import { FichaDeNegocio } from './FichaDeNegocio'
import { ListaDeSeguridad } from './ListaDeSeguridad'
import { MapaDelBarrio } from './MapaDelBarrio'
import { CercaDeTuCasa, FotoOImagen } from './TarjetaDeTrabajo'

export { MapaDelBarrio }

type Esquemas = components['schemas']
type Recomendacion = Esquemas['Recomendacion']
type Negocio = Esquemas['Negocio']
type Clase = Esquemas['Clase']
type Trabajo = Esquemas['Trabajo']

const PARTES = [
  { clave: 'habilidades', nombre: 'Habilidades', maximo: 40 },
  { clave: 'experiencia', nombre: 'Experiencia', maximo: 25 },
  { clave: 'cercania', nombre: 'Cercanía', maximo: 20 },
  { clave: 'gustos', nombre: 'Gustos', maximo: 15 },
] as const

/** Las cuatro partes de la afinidad: arcos bajos y anchos con el número dentro. */
export function ArcosDeAfinidad({ afinidad }: { afinidad: Recomendacion['afinidad'] }) {
  return (
    <section className="propuesta-afinidad" aria-label="Tu afinidad con este trabajo">
      <h2>Va contigo {afinidad.total} de 100</h2>
      <ul className="arcos-afinidad">
        {PARTES.map(({ clave, nombre, maximo }) => {
          const valor = afinidad[clave]
          return (
            <li className="arco-afinidad" key={clave}>
              {/* Más alto cuanto más pesa esa parte en el total, como en el Figma. */}
              <span className="arco-afinidad-marco" style={{ height: `${30 + maximo * 0.78}px` }}>
                <span
                  className="arco-afinidad-relleno"
                  style={{ height: `${Math.round((valor / maximo) * 100)}%` }}
                  aria-hidden="true"
                />
                <span className="arco-afinidad-numero">{valor}</span>
              </span>
              <span className="arco-afinidad-nombre">
                {nombre} <span className="sr-only">: {valor} de {maximo}</span>
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export function VistaDeDetalle({
  recomendacion,
  kmDesdeUce,
  negocio,
  clases,
  trabajos,
  habilidadesEstudiante,
  cargandoAgenda = false,
  errorAgenda = null,
  alReintentarAgenda,
  alCambiarGuardado,
}: {
  recomendacion: Recomendacion
  kmDesdeUce?: number
  negocio?: Negocio | null
  clases?: Clase[] | null
  trabajos?: Trabajo[] | null
  habilidadesEstudiante?: string[] | null
  cargandoAgenda?: boolean
  errorAgenda?: string | null
  alReintentarAgenda?: () => void
  alCambiarGuardado?: (ofertaId: number, guardada: boolean) => void
}) {
  const { oferta, choque, afinidad, cercaDeTuCasa } = recomendacion
  const { monto, unidad } = partirPago(oferta)
  const lugar =
    kmDesdeUce === undefined
      ? oferta.barrio
      : `${oferta.barrio}, a unos ${formatearKm(kmDesdeUce)} de la U`
  const sabe = (habilidad: string) =>
    habilidadesEstudiante?.some(
      (propia) => propia.trim().toLowerCase() === habilidad.trim().toLowerCase(),
    ) ?? false

  const clasePrevia = clases ? claseAntesDelTurno(clases, oferta.turno) : null
  const bloquesDia =
    clases && trabajos ? bloquesDelDiaParaOferta(oferta, clases, trabajos) : null

  return (
    <div className="pagina-propuesta">
      <p className="propuesta-volver">
        <Link to="/trabajo">Volver a trabajos</Link>
      </p>

      <section className="propuesta-cabecera" aria-label="Resumen de la propuesta">
        <div className="propuesta-imagen">
          <FotoOImagen recomendacion={recomendacion} />
          {cercaDeTuCasa && <CercaDeTuCasa />}
        </div>

        <div className="propuesta-resumen">
          <h1>{oferta.titulo}</h1>
          <p className="propuesta-meta">
            {formatearTurno(oferta.turno)}
            <br />
            {lugar}
          </p>
          <p className="pago-destacado pago-destacado-grande">
            <span className="pago-monto">{monto}</span>{' '}
            <span className="pago-unidad">
              {oferta.pagoMensualEstimado !== null && oferta.turno.tipo === 'SEMANAL'
                ? `${unidad}, ${formatearDinero(oferta.pagoPorDia)} cada ${nombreDiaDeTurno(oferta.turno)}`
                : unidad}
            </span>
          </p>
          <p className="ayuda">Forma de pago: {nombreDePago(oferta.formaDePago)}</p>
          {choque && <p className="choque">Choca con {choque.con}</p>}
          <div className="detalle-acciones">
            <BotonPostular oferta={oferta} choque={choque} />
            <BotonGuardar
              ofertaId={oferta.id}
              guardada={recomendacion.guardada}
              alCambiar={alCambiarGuardado}
            />
          </div>
        </div>
      </section>

      <div className="propuesta-cuerpo">
        <div className="propuesta-columna">
          <section className="detalle-seccion" aria-label="Qué vas a hacer">
            <h2>Qué vas a hacer</h2>
            <p className="propuesta-descripcion">“{oferta.descripcion}”</p>
            {oferta.tareas && oferta.tareas.length > 0 && (
              <ul className="lista-tareas">
                {oferta.tareas.map((tarea) => (
                  <li key={tarea}>{tarea}</li>
                ))}
              </ul>
            )}
          </section>

          <section className="detalle-seccion" aria-label="Qué necesitas saber">
            <h2>Qué necesitas saber</h2>
            <ul className="lista-etiquetas">
              {oferta.habilidades.map((habilidad) => (
                <li
                  key={habilidad}
                  className={sabe(habilidad) ? 'etiqueta-sabe' : 'etiqueta-no-sabe'}
                >
                  {sabe(habilidad) ? `${habilidad}, lo sabes` : habilidad}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="propuesta-columna">
          <ArcosDeAfinidad afinidad={afinidad} />

          <section className="detalle-seccion" aria-label="Así queda tu día">
            <h2>Así queda tu {nombreDiaDeTurno(oferta.turno)}</h2>
            {cargandoAgenda && !bloquesDia && <Cargando texto="Cargando tu día…" />}
            {errorAgenda && !bloquesDia && (
              <ErrorConReintentar mensaje={errorAgenda} alReintentar={alReintentarAgenda} />
            )}
            {bloquesDia && (
              <ul className="lista-dia-propuesta">
                {bloquesDia.map((bloque, indice) => (
                  <li
                    key={`${bloque.tipo}-${bloque.desde}-${indice}`}
                    className={
                      bloque.tipo === 'OFERTA'
                        ? 'bloque-dia-trabajo'
                        : 'bloque-dia-clase'
                    }
                  >
                    <strong>{bloque.titulo}</strong>
                    <small>
                      {bloque.desde} a {bloque.hasta}
                    </small>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <section className="propuesta-como-llegar" aria-label="Cómo llegar">
        <h2>Cómo llegar</h2>
        <MapaDelBarrio
          barrio={oferta.barrio}
          kmDesdeUce={kmDesdeUce}
          clasePrevia={clasePrevia}
          desdeTurno={oferta.turno.desde}
        />
      </section>

      <section className="propuesta-negocio" aria-label="Quién te contrata">
        <h2>Quién te contrata</h2>
        <div className="propuesta-negocio-grid">
          <div className="propuesta-negocio-izquierda">
            <FichaDeNegocio
              negocioId={oferta.negocioId}
              nombreNegocio={oferta.nombreNegocio}
              negocio={negocio}
            />
            {negocio && negocio.promesas.length > 0 && (
              <p className="propuesta-promesas">
                <strong>Promete:</strong>{' '}
                {negocio.promesas.map(nombreDePromesa).join('. ')}.
              </p>
            )}
          </div>
          {negocio && (
            <div className="propuesta-negocio-derecha">
              <ListaDeSeguridad negocio={negocio} />
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export function DetalleDeTrabajo() {
  const { ofertaId } = useParams()
  const id = Number(ofertaId)
  const [recomendacion, setRecomendacion] = useState<Recomendacion | null>(null)
  const [catalogos, setCatalogos] = useState<Esquemas['Catalogos'] | null>(null)
  const [negocio, setNegocio] = useState<Negocio | null | undefined>(undefined)
  const [clases, setClases] = useState<Clase[] | null>(null)
  const [trabajos, setTrabajos] = useState<Trabajo[] | null>(null)
  const [habilidades, setHabilidades] = useState<string[] | null>(null)
  const [cargando, setCargando] = useState(true)
  const [cargandoAgenda, setCargandoAgenda] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [errorAgenda, setErrorAgenda] = useState<string | null>(null)
  const [perfilIncompleto, setPerfilIncompleto] = useState(false)
  const [noExiste, setNoExiste] = useState(false)
  const [reintentos, setReintentos] = useState(0)
  const [reintentosAgenda, setReintentosAgenda] = useState(0)
  const secuencia = useRef(0)

  useEffect(() => {
    if (!Number.isInteger(id) || id < 1) {
      setCargando(false)
      setNoExiste(true)
      setError(textoDeError(new ErrorDeApi('NO_EXISTE', 'No encontramos lo que buscas.')))
      return
    }
    const mia = ++secuencia.current
    setCargando(true)
    setError(null)
    setPerfilIncompleto(false)
    setNoExiste(false)
    pedir('get', '/recomendaciones/{ofertaId}', { ruta: { ofertaId: id } })
      .then((respuesta) => {
        if (mia === secuencia.current) setRecomendacion(respuesta)
      })
      .catch((fallo: unknown) => {
        if (mia !== secuencia.current) return
        setError(textoDeError(fallo))
        setPerfilIncompleto(fallo instanceof ErrorDeApi && fallo.codigo === 'PERFIL_INCOMPLETO')
        setNoExiste(fallo instanceof ErrorDeApi && fallo.codigo === 'NO_EXISTE')
      })
      .finally(() => {
        if (mia === secuencia.current) setCargando(false)
      })
  }, [id, reintentos])

  useEffect(() => {
    if (!recomendacion) return
    let cancelado = false
    setNegocio(undefined)
    pedir('get', '/negocios/{negocioId}', { ruta: { negocioId: recomendacion.oferta.negocioId } })
      .then((dato) => {
        if (!cancelado) setNegocio(dato)
      })
      .catch(() => {
        if (!cancelado) setNegocio(null)
      })
    return () => {
      cancelado = true
    }
  }, [recomendacion?.oferta.negocioId])

  useEffect(() => {
    // Los km salen del catálogo; si no llega, el detalle igual se muestra con el barrio.
    pedir('get', '/catalogos')
      .then(setCatalogos)
      .catch(() => setCatalogos(null))
  }, [])

  useEffect(() => {
    let cancelado = false
    setCargandoAgenda(true)
    setErrorAgenda(null)
    Promise.all([pedir('get', '/estudiantes/yo'), pedir('get', '/trabajos')])
      .then(([estudiante, listaTrabajos]) => {
        if (cancelado) return
        setClases(estudiante.perfil?.clases ?? [])
        setHabilidades(estudiante.perfil?.habilidades ?? [])
        setTrabajos(listaTrabajos)
      })
      .catch((fallo: unknown) => {
        if (cancelado) return
        setErrorAgenda(textoDeError(fallo))
      })
      .finally(() => {
        if (!cancelado) setCargandoAgenda(false)
      })
    return () => {
      cancelado = true
    }
  }, [reintentosAgenda])

  const kmDesdeUce = catalogos?.barrios.find(
    (uno) => uno.nombre === recomendacion?.oferta.barrio,
  )?.kmDesdeUce

  if (cargando) return <Cargando texto="Cargando el trabajo…" />
  if (error) {
    return (
      <div className="pagina-propuesta">
        <p className="propuesta-volver">
          <Link to="/trabajo">Volver a trabajos</Link>
        </p>
        <ErrorConReintentar
          mensaje={error}
          alReintentar={noExiste ? undefined : () => setReintentos((n) => n + 1)}
        />
        {perfilIncompleto && (
          <p>
            <Link to="/perfil">Completar mi perfil</Link>
          </p>
        )}
      </div>
    )
  }
  if (!recomendacion) return null

  return (
    <VistaDeDetalle
      recomendacion={recomendacion}
      kmDesdeUce={kmDesdeUce}
      negocio={negocio}
      clases={clases}
      trabajos={trabajos}
      habilidadesEstudiante={habilidades}
      cargandoAgenda={cargandoAgenda}
      errorAgenda={errorAgenda}
      alReintentarAgenda={() => setReintentosAgenda((n) => n + 1)}
      alCambiarGuardado={(_, guardada) =>
        setRecomendacion((actual) => (actual ? { ...actual, guardada } : actual))
      }
    />
  )
}
