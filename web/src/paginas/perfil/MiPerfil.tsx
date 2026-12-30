import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import { direccionDeFoto } from '../../api/arquitecturas'
import { pedir } from '../../api/cliente'
import type { components } from '../../api/tipos'
import { Boton } from '../../componentes/Boton'
import { Etiqueta } from '../../componentes/Etiqueta'
import { Tarjeta } from '../../componentes/Tarjeta'
import { useCatalogos } from '../../hooks/useCatalogos'
import { useSesion } from '../../hooks/useSesion'
import { formatearFecha, textoDeError } from '../../utilidades/formatos'
import { mostrarHora, nombreDelDia } from '../../utilidades/horas'
import { resumenDeGustos } from '../../utilidades/juego'
import {
  formatearExperiencia,
  formatearOcupacion,
  formatearSectorPrivado,
  perfilConElecciones,
  quitarDeGuardados,
} from '../../utilidades/perfil'
import { JuegoDeGustos } from '../cuentas/JuegoDeGustos'
import { Cargando, ErrorConReintentar, Vacio } from '../trabajos/estados'
import { VistaRapida } from '../trabajos/VistaRapida'
import { ListaDeTrabajos } from '../trabajos/ListaDeTrabajos'
import { FormularioDePerfil } from './FormularioDePerfil'
import { SeccionDeNotas } from './SeccionDeNotas'

type Esquemas = components['schemas']
type Estudiante = Esquemas['Estudiante']
type Calificacion = Esquemas['Calificacion']
type PaginaDeRecomendaciones = Esquemas['PaginaDeRecomendaciones']
type Recomendacion = Esquemas['Recomendacion']
type Catalogos = Esquemas['Catalogos']
type Gusto = Esquemas['Gusto']

export async function cargarCantidadDeTrabajosTerminados(
  consultar: () => Promise<Esquemas['Trabajo'][]> = () =>
    pedir('get', '/trabajos', { consulta: { estado: 'TERMINADO' } }),
): Promise<number | null> {
  try {
    const trabajos = await consultar()
    return trabajos.length
  } catch {
    return null
  }
}

export function ArcosDeGustos({
  elecciones,
  gustos,
  alJugar,
}: {
  elecciones: Gusto[]
  gustos: Catalogos['gustos']
  alJugar?: () => void
}) {
  const { titulo, arcos } = resumenDeGustos(elecciones, gustos)
  const tituloPersonal = titulo.replace(/^Lo tuyo/, 'Lo mío')
  return (
    <section className="perfil-seccion" aria-label="Tu estilo de trabajo">
      <h2>{tituloPersonal}</h2>
      <ul className="perfil-gustos-arcos">
        {arcos.map((arco) => (
          <li key={arco.codigo} className="perfil-gusto">
            <span className="perfil-gusto-marco" aria-hidden="true">
              <span
                className={`perfil-gusto-relleno ${arco.esGanador ? 'ganador' : ''}`}
                style={{ height: `${Math.round(arco.proporcion * 100)}%` }}
              />
            </span>
            <span className="perfil-gusto-nombre">
              {arco.nombre}{' '}
              <span className="sr-only">
                : {arco.veces} de {arco.apariciones}
              </span>
            </span>
          </li>
        ))}
      </ul>
      {alJugar && (
        <div className="perfil-jugar-envoltura">
          <Boton variante="borde" onClick={alJugar}>
            Jugar otra vez
          </Boton>
        </div>
      )}
    </section>
  )
}

function ModalJuegoDeGustos({
  perfilOriginal,
  alGuardar,
  alCerrar,
}: {
  perfilOriginal: Esquemas['EstudianteEditable']
  alGuardar: (actualizado: Estudiante) => void
  alCerrar: () => void
}) {
  const dialogo = useRef<HTMLDialogElement>(null)
  const tituloId = useId()
  const [valor, setValor] = useState<(Gusto | null)[]>(() => Array(6).fill(null))
  const [ronda, setRonda] = useState(0)
  const [pendiente, setPendiente] = useState<Gusto[] | null>(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState<string | undefined>(undefined)

  useEffect(() => {
    dialogo.current?.showModal()
  }, [])

  async function guardarElecciones(elecciones: Gusto[]) {
    setPendiente(elecciones)
    setCargando(true)
    setError(undefined)
    try {
      const cuerpo = perfilConElecciones(perfilOriginal, elecciones)
      const actualizado = await pedir('put', '/estudiantes/yo', { cuerpo })
      alGuardar(actualizado)
    } catch (fallo) {
      setError(textoDeError(fallo))
    } finally {
      setCargando(false)
    }
  }

  return (
    <dialog
      ref={dialogo}
      className="juego-dialogo"
      aria-labelledby={tituloId}
      onClose={alCerrar}
    >
      <div className="juego-caja">
        <button
          type="button"
          className="juego-cerrar"
          aria-label="Cerrar"
          autoFocus
          onClick={() => dialogo.current?.close()}
        >
          ×
        </button>
        <h2 id={tituloId}>¿Qué prefieres hacer?</h2>
        <JuegoDeGustos
          valor={valor}
          onChange={setValor}
          ronda={ronda}
          alCambiarRonda={setRonda}
          alCompletar={guardarElecciones}
          cargando={cargando}
          error={error}
        />
        {error && pendiente && !cargando && (
          <div className="juego-reintentar">
            <Boton type="button" onClick={() => guardarElecciones(pendiente)}>
              Reintentar guardar
            </Boton>
          </div>
        )}
      </div>
    </dialog>
  )
}

export function FichaDeDatosPersonales({
  estudiante,
  trabajosTerminados = null,
  alEditar,
}: {
  estudiante: Estudiante
  trabajosTerminados?: number | null
  alEditar?: () => void
}) {
  const { perfil } = estudiante
  return (
    <Tarjeta className="datos-personales">
      <div className="perfil-cabecera">
        {estudiante.fotoUrl && (
          <img className="foto-perfil" src={direccionDeFoto(estudiante.fotoUrl)} alt="" />
        )}
        <div className="perfil-identidad">
          <h2>Datos personales</h2>
          <p className="ayuda">Tu correo se usa para ingresar y no se puede cambiar.</p>
        </div>
        {perfil && alEditar && (
          <Boton variante="borde" chico onClick={alEditar}>
            Editar perfil
          </Boton>
        )}
      </div>

      <dl className="ficha-datos">
        <div className="ficha-fila">
          <dt>Nombre</dt>
          <dd>{estudiante.nombre}</dd>
        </div>
        <div className="ficha-fila">
          <dt>Correo</dt>
          <dd>{estudiante.correo}</dd>
        </div>
        {perfil && (
          <>
            <div className="ficha-fila">
              <dt>Fecha de nacimiento</dt>
              <dd>{formatearFecha(perfil.fechaNacimiento)}</dd>
            </div>
            <div className="ficha-fila">
              <dt>Ocupación</dt>
              <dd>{formatearOcupacion(perfil.carrera, perfil.semestre)}</dd>
            </div>
            {trabajosTerminados !== null && (
              <div className="ficha-fila">
                <dt>Experiencia</dt>
                <dd>{formatearExperiencia(trabajosTerminados)}</dd>
              </div>
            )}
            <div className="ficha-fila">
              <dt>Sector donde vives</dt>
              <dd>{formatearSectorPrivado(perfil.sector)}</dd>
            </div>
          </>
        )}
      </dl>

      {perfil ? (
        <div className="perfil-resumen-bloques">
          <div>
            <h3>Habilidades</h3>
            <ul className="lista-etiquetas">
              {perfil.habilidades.map((habilidad) => (
                <li key={habilidad}>
                  <Etiqueta tono="arena">{habilidad}</Etiqueta>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Horario de clases</h3>
            {perfil.clases.length === 0 ? (
              <p className="ayuda">No tienes clases registradas.</p>
            ) : (
              <ul className="lista-clases-resumen">
                {perfil.clases.map((clase, indice) => (
                  <li key={`${clase.dia}-${clase.desde}-${indice}`} className="clase-resumen">
                    <strong>{nombreDelDia(clase.dia)}</strong>, {mostrarHora(clase.desde)} a{' '}
                    {mostrarHora(clase.hasta)}
                    {clase.materia ? ` · ${clase.materia}` : ''}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : (
        <p className="ayuda">Todavía no completaste los datos de tu perfil.</p>
      )}
    </Tarjeta>
  )
}

export function SeccionGuardados({
  pagina,
  catalogos,
  cargando,
  error,
  alReintentar,
  alCambiarPagina,
  alVistaRapida,
}: {
  pagina: PaginaDeRecomendaciones | null
  catalogos: Catalogos | null
  cargando: boolean
  error: string | null
  alReintentar: () => void
  alCambiarPagina?: (nueva: number) => void
  alVistaRapida?: (recomendacion: Recomendacion) => void
}) {
  const totalPaginas = pagina ? Math.max(1, Math.ceil(pagina.total / pagina.tamano)) : 1

  return (
    <section className="perfil-seccion" aria-label="Trabajos guardados">
      <h2>Trabajos guardados</h2>
      {cargando && !pagina && <Cargando texto="Cargando trabajos guardados…" />}
      {error && <ErrorConReintentar mensaje={error} alReintentar={alReintentar} />}
      {pagina && pagina.total === 0 && (
        <Tarjeta className="estado-bloque">
          <Vacio>Todavía no tienes trabajos guardados.</Vacio>
          <p className="sin-margen">
            <Link to="/trabajo">Explorar trabajos</Link>
          </p>
        </Tarjeta>
      )}
      {pagina && pagina.elementos.length > 0 && (
        <>
          <ListaDeTrabajos
            pagina={pagina}
            catalogos={catalogos}
            alVistaRapida={alVistaRapida}
          />
          {alCambiarPagina && pagina.total > pagina.tamano && (
            <div className="paginacion">
              <Boton
                variante="borde"
                chico
                disabled={pagina.pagina === 0}
                onClick={() => alCambiarPagina(pagina.pagina - 1)}
              >
                Anterior
              </Boton>
              <span aria-live="polite">
                Página {pagina.pagina + 1} de {totalPaginas}
              </span>
              <Boton
                variante="borde"
                chico
                disabled={pagina.pagina + 1 >= totalPaginas}
                onClick={() => alCambiarPagina(pagina.pagina + 1)}
              >
                Siguiente
              </Boton>
            </div>
          )}
        </>
      )}
    </section>
  )
}

export function MiPerfil() {
  const sesion = useSesion()
  const cuentaId = sesion?.cuenta.id
  const { carga: cargaCatalogos, reintentar: reintentarCatalogos } = useCatalogos()
  const catalogos = cargaCatalogos.estado === 'listo' ? cargaCatalogos.catalogos : null

  const [estudiante, setEstudiante] = useState<Estudiante | null>(null)
  const [cargandoPerfil, setCargandoPerfil] = useState(true)
  const [errorPerfil, setErrorPerfil] = useState<string | null>(null)
  const [reintentoPerfil, setReintentoPerfil] = useState(0)
  const [trabajosTerminados, setTrabajosTerminados] = useState<number | null>(null)

  const [editando, setEditando] = useState(false)
  const [jugando, setJugando] = useState(false)
  const [avisoGuardado, setAvisoGuardado] = useState('')

  const [calificaciones, setCalificaciones] = useState<Calificacion[] | null>(null)
  const [cargandoNotas, setCargandoNotas] = useState(true)
  const [errorNotas, setErrorNotas] = useState<string | null>(null)
  const [reintentoNotas, setReintentoNotas] = useState(0)

  const [paginaGuardados, setPaginaGuardados] = useState(0)
  const [guardados, setGuardados] = useState<PaginaDeRecomendaciones | null>(null)
  const [cargandoGuardados, setCargandoGuardados] = useState(true)
  const [errorGuardados, setErrorGuardados] = useState<string | null>(null)
  const [reintentoGuardados, setReintentoGuardados] = useState(0)
  const [vistaRapida, setVistaRapida] = useState<Recomendacion | null>(null)
  const secuenciaGuardados = useRef(0)

  useEffect(() => {
    let vigente = true
    setCargandoPerfil(true)
    setErrorPerfil(null)
    pedir('get', '/estudiantes/yo')
      .then((respuesta) => {
        if (vigente) setEstudiante(respuesta)
      })
      .catch((fallo: unknown) => {
        if (vigente) setErrorPerfil(textoDeError(fallo))
      })
      .finally(() => {
        if (vigente) setCargandoPerfil(false)
      })
    return () => {
      vigente = false
    }
  }, [reintentoPerfil])

  useEffect(() => {
    let vigente = true
    cargarCantidadDeTrabajosTerminados().then((cantidad) => {
      if (vigente) setTrabajosTerminados(cantidad)
    })
    return () => {
      vigente = false
    }
  }, [reintentoPerfil])

  useEffect(() => {
    if (!cuentaId) return
    let vigente = true
    setCargandoNotas(true)
    setErrorNotas(null)
    pedir('get', '/calificaciones', { consulta: { cuentaId } })
      .then((respuesta) => {
        if (vigente) setCalificaciones(respuesta)
      })
      .catch((fallo: unknown) => {
        if (vigente) setErrorNotas(textoDeError(fallo))
      })
      .finally(() => {
        if (vigente) setCargandoNotas(false)
      })
    return () => {
      vigente = false
    }
  }, [cuentaId, reintentoNotas])

  useEffect(() => {
    const mia = ++secuenciaGuardados.current
    setCargandoGuardados(true)
    setErrorGuardados(null)
    pedir('get', '/recomendaciones', {
      consulta: { soloGuardadas: true, pagina: paginaGuardados },
    })
      .then((respuesta) => {
        if (mia === secuenciaGuardados.current) setGuardados(respuesta)
      })
      .catch((fallo: unknown) => {
        if (mia !== secuenciaGuardados.current) return
        setErrorGuardados(textoDeError(fallo))
      })
      .finally(() => {
        if (mia === secuenciaGuardados.current) setCargandoGuardados(false)
      })
  }, [paginaGuardados, reintentoGuardados])

  /** Al quitar una oferta en Guardados, desaparece de esa lista enseguida. */
  function manejarCambioDeGuardado(ofertaId: number, guardada: boolean) {
    if (guardada) return
    if (!guardados) return
    const siguiente = quitarDeGuardados(guardados, ofertaId)
    setGuardados(siguiente)
    // Se vuelve a pedir la página: al quitar uno, el servidor corre los de la siguiente.
    if (siguiente.elementos.length === 0 && paginaGuardados > 0) setPaginaGuardados(paginaGuardados - 1)
    else setReintentoGuardados((n) => n + 1)
    setVistaRapida((actual) => (actual && actual.oferta.id === ofertaId ? null : actual))
  }

  const kmDe = (barrio: string) => catalogos?.barrios.find((uno) => uno.nombre === barrio)?.kmDesdeUce

  return (
    <div className="pagina-mi-perfil">
      <h1>Mi perfil</h1>

      {avisoGuardado && (
        <p className="aviso-info" role="status">
          {avisoGuardado}
        </p>
      )}

      <section className="perfil-seccion" aria-label="Mis datos">
        {cargandoPerfil && <Cargando texto="Cargando tu perfil…" />}
        {errorPerfil && (
          <ErrorConReintentar
            mensaje={errorPerfil}
            alReintentar={() => setReintentoPerfil((n) => n + 1)}
          />
        )}
        {!cargandoPerfil && !errorPerfil && estudiante && !editando && (
          <FichaDeDatosPersonales
            estudiante={estudiante}
            trabajosTerminados={trabajosTerminados}
            alEditar={() => {
              setAvisoGuardado('')
              setEditando(true)
            }}
          />
        )}
        {!cargandoPerfil && !errorPerfil && estudiante && estudiante.perfil && editando && (
          <>
            {cargaCatalogos.estado === 'cargando' && (
              <Tarjeta>
                <Cargando texto="Cargando opciones para editar tu perfil…" />
              </Tarjeta>
            )}
            {cargaCatalogos.estado === 'error' && (
              <Tarjeta>
                <ErrorConReintentar
                  mensaje={cargaCatalogos.mensaje}
                  alReintentar={reintentarCatalogos}
                />
              </Tarjeta>
            )}
            {cargaCatalogos.estado === 'listo' && (
              <FormularioDePerfil
                correo={estudiante.correo}
                perfilOriginal={estudiante.perfil}
                catalogos={cargaCatalogos.catalogos}
                alGuardar={(actualizado) => {
                  setEstudiante(actualizado)
                  setEditando(false)
                  setAvisoGuardado('Cambios guardados en tu perfil.')
                  setReintentoGuardados((n) => n + 1)
                }}
                alCancelar={() => setEditando(false)}
              />
            )}
          </>
        )}
      </section>

      {estudiante?.perfil && catalogos && !editando && (
        <ArcosDeGustos
          elecciones={estudiante.perfil.elecciones}
          gustos={catalogos.gustos}
          alJugar={() => {
            setAvisoGuardado('')
            setJugando(true)
          }}
        />
      )}

      {jugando && estudiante?.perfil && (
        <ModalJuegoDeGustos
          perfilOriginal={estudiante.perfil}
          alGuardar={(actualizado) => {
            setEstudiante(actualizado)
            setJugando(false)
            setAvisoGuardado('Preferencias actualizadas en tu perfil.')
            setReintentoGuardados((n) => n + 1)
          }}
          alCerrar={() => setJugando(false)}
        />
      )}

      <SeccionGuardados
        pagina={guardados}
        catalogos={catalogos}
        cargando={cargandoGuardados}
        error={errorGuardados}
        alReintentar={() => setReintentoGuardados((n) => n + 1)}
        alCambiarPagina={setPaginaGuardados}
        alVistaRapida={setVistaRapida}
      />

      {vistaRapida && (
        <VistaRapida
          recomendacion={vistaRapida}
          kmDesdeUce={kmDe(vistaRapida.oferta.barrio)}
          alCerrar={() => setVistaRapida(null)}
          alCambiarGuardado={manejarCambioDeGuardado}
        />
      )}

      <SeccionDeNotas
        nota={estudiante?.nota ?? null}
        calificaciones={calificaciones}
        cargando={cargandoNotas}
        error={errorNotas}
        alReintentar={() => setReintentoNotas((n) => n + 1)}
      />
    </div>
  )
}
