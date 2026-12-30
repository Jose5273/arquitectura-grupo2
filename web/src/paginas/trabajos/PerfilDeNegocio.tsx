import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router'
import { direccionDeFoto } from '../../api/arquitecturas'
import { pedir } from '../../api/cliente'
import { ErrorDeApi } from '../../api/errores'
import type { components } from '../../api/tipos'
import { Etiqueta } from '../../componentes/Etiqueta'
import {
  nombreDeEstilo,
  nombreDePromesa,
  textoDeError,
} from '../../utilidades/formatos'
import { Cargando, ErrorConReintentar } from './estados'
import { ListaDeTrabajos } from './ListaDeTrabajos'
import { NotaEnArcos } from './NotaEnArcos'
import { ListaDeSeguridad } from './ListaDeSeguridad'

type Esquemas = components['schemas']
type Negocio = Esquemas['Negocio']
type Calificacion = Esquemas['Calificacion']
type PaginaDeRecomendaciones = Esquemas['PaginaDeRecomendaciones']
type Catalogos = Esquemas['Catalogos']

/** El perfil público de un negocio: foto, nota, estilos, promesas y seguridad. */
export function VistaDeNegocio({ negocio, children }: { negocio: Negocio; children?: ReactNode }) {
  const { nota, estilos, promesas, responsable, barrio, desde } = negocio
  return (
    <div className="contenido-negocio">
      {negocio.fotoUrl ? (
        <img className="foto-negocio" src={direccionDeFoto(negocio.fotoUrl)} alt="" />
      ) : (
        <img className="foto-negocio sin-foto" src="/dibujos/persona-empleador.svg" alt="" />
      )}
      <div className="datos-negocio">
        <div className="presentacion-negocio">
          <h1>{negocio.nombreNegocio}</h1>
          <p>
            {responsable}, {barrio}. En Camello desde {desde.slice(0, 4)}
          </p>
          <NotaEnArcos valor={nota.promedio} />
        </div>
        <section className="seguridad-negocio" aria-label="¿Es seguro?">
          <h2>¿Es seguro?</h2>
          <ListaDeSeguridad negocio={negocio} />
        </section>
        <section className="trabajo-negocio" aria-label="Cómo es trabajar aquí">
          <h2>Cómo es trabajar aquí</h2>
          <ul className="lista-estilos">
            {estilos.map((estilo) => (
              <li key={estilo}>
                <Etiqueta tono="arena">{nombreDeEstilo(estilo)}</Etiqueta>
              </li>
            ))}
          </ul>
          {promesas.length > 0 && (
            <p>
              <strong>Promete:</strong> {promesas.map(nombreDePromesa).join('. ')}.
            </p>
          )}
        </section>
        {children}
      </div>
    </div>
  )
}

export function PerfilDeNegocio() {
  const { negocioId } = useParams()
  const id = Number(negocioId)
  const navigate = useNavigate()
  const secuencia = useRef(0)

  const [negocio, setNegocio] = useState<Negocio | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [noExiste, setNoExiste] = useState(false)
  const [reintentos, setReintentos] = useState(0)

  const [calificaciones, setCalificaciones] = useState<Calificacion[] | null>(null)
  const [errorCalificaciones, setErrorCalificaciones] = useState<string | null>(null)

  const [trabajosNegocio, setTrabajosNegocio] = useState<PaginaDeRecomendaciones | null>(null)
  const [catalogos, setCatalogos] = useState<Catalogos | null>(null)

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
    setNoExiste(false)
    setNegocio(null)
    setCalificaciones(null)
    setErrorCalificaciones(null)
    setTrabajosNegocio(null)
    setCatalogos(null)

    pedir('get', '/negocios/{negocioId}', { ruta: { negocioId: id } })
      .then((respuesta) => {
        if (mia !== secuencia.current) return
        setNegocio(respuesta)
        pedir('get', '/catalogos')
          .then((c) => {
            if (mia === secuencia.current) setCatalogos(c)
          })
          .catch(() => {
            if (mia === secuencia.current) setCatalogos(null)
          })
        // Sus camellos: ofertas de este negocio, buscadas por su nombre.
        pedir('get', '/recomendaciones', { consulta: { texto: respuesta.nombreNegocio } })
          .then((datos) => {
            if (mia !== secuencia.current) return
            const elementos = datos.elementos.filter((una) => una.oferta.negocioId === respuesta.id)
            if (elementos.length > 0) {
              setTrabajosNegocio({ ...datos, elementos })
            }
          })
          .catch(() => {
            // Si falla o no hay, no se muestra la sección.
            if (mia === secuencia.current) setTrabajosNegocio(null)
          })
      })
      .catch((fallo: unknown) => {
        if (mia !== secuencia.current) return
        setError(textoDeError(fallo))
        setNoExiste(fallo instanceof ErrorDeApi && fallo.codigo === 'NO_EXISTE')
      })
      .finally(() => {
        if (mia === secuencia.current) setCargando(false)
      })

    // Lo que dicen los estudiantes: notas recibidas por este negocio.
    pedir('get', '/calificaciones', { consulta: { cuentaId: id } })
      .then((respuesta) => {
        if (mia === secuencia.current) setCalificaciones(respuesta)
      })
      .catch((fallo: unknown) => {
        if (mia !== secuencia.current) return
        setErrorCalificaciones(textoDeError(fallo))
      })
  }, [id, reintentos])

  const reintentar = () => setReintentos((n) => n + 1)

  return (
    <div className="pagina-negocio">
      <button type="button" className="enlace-texto volver" onClick={() => navigate(-1)}>
        Volver
      </button>

      {!negocio && <h1 className="sr-only">Negocio</h1>}
      {cargando && <Cargando texto="Cargando el negocio…" />}
      {error && (
        <ErrorConReintentar mensaje={error} alReintentar={noExiste ? undefined : reintentar} />
      )}

      {!cargando && !error && negocio && (
        <>
          <VistaDeNegocio negocio={negocio}>
            <section aria-label="Lo que dicen los estudiantes">
              <h2>Lo que dicen los estudiantes</h2>
              {!calificaciones && !errorCalificaciones && <Cargando texto="Cargando notas…" />}
              {errorCalificaciones && (
                <ErrorConReintentar mensaje={errorCalificaciones} alReintentar={reintentar} />
              )}
              {calificaciones?.length === 0 && <p>Todavía no tiene notas.</p>}
              {calificaciones?.map((calificacion, indice) => (
                <div key={`${calificacion.enviadaEn}-${indice}`} className="calificacion">
                  <NotaEnArcos valor={calificacion.nota} />
                  {calificacion.comentario && <p>“{calificacion.comentario}”</p>}
                  <p className="autor">{calificacion.autor}</p>
                </div>
              ))}
            </section>
          </VistaDeNegocio>

          {trabajosNegocio && (
            <section className="sus-camellos" aria-label="Trabajos de este negocio">
              <h2>Sus camellos</h2>
              <ListaDeTrabajos pagina={trabajosNegocio} catalogos={catalogos} />
            </section>
          )}
        </>
      )}
    </div>
  )
}
