import { useEffect, useState } from 'react'
import { direccionDeFoto } from '../../api/arquitecturas'
import { pedir } from '../../api/cliente'
import { ErrorDeApi } from '../../api/errores'
import { guardarSesion, marcarPerfilCompleto, type Sesion } from '../../api/sesion'
import type { components } from '../../api/tipos'
import { Boton } from '../../componentes/Boton'
import { CampoDeSector } from '../../componentes/CampoDeSector'
import { CamposDeCarrera } from '../../componentes/CamposDeCarrera'
import { CamposDeHabilidades } from '../../componentes/CamposDeHabilidades'
import { CamposDeHorario } from '../../componentes/CamposDeHorario'
import { useCatalogos } from '../../hooks/useCatalogos'
import { erroresPorCampo } from '../../utilidades/campos'
import { fechaDeHoy } from '../../utilidades/fechas'
import { RONDAS, resumenDeGustos } from '../../utilidades/juego'
import { validarClases } from '../../validadores/horario'
import {
  type DatosDeCarrera,
  validarCarrera,
  validarElecciones,
  validarHabilidades,
  validarSector,
} from '../../validadores/perfil'
import { JuegoDeGustos } from './JuegoDeGustos'

type Clase = components['schemas']['Clase']
type Estudiante = components['schemas']['Estudiante']
type EstudianteEditable = components['schemas']['EstudianteEditable']
type Gusto = components['schemas']['Gusto']
type Recomendacion = components['schemas']['Recomendacion']

const PASOS = [
  { titulo: '¿Qué estudias?', descripcion: '' },
  { titulo: '¿Qué sabes hacer?', descripcion: 'Elige al menos dos. Primero van las de tu carrera.' },
  {
    titulo: '¿Cuándo tienes clases?',
    descripcion: 'Toca tus horas ocupadas. Te avisamos cuando un trabajo choca con ellas.',
  },
  { titulo: '¿Qué prefieres?', descripcion: '' },
  { titulo: 'Así eres', descripcion: '' },
] as const

type Destacada = { total: number; mejor: Recomendacion }

function unirLista(elementos: readonly string[]): string {
  if (elementos.length === 0) return ''
  if (elementos.length === 1) return elementos[0]
  return `${elementos.slice(0, -1).join(', ')} y ${elementos[elementos.length - 1]}`
}

function elegirDestacada(total: number, elementos: readonly Recomendacion[]): Destacada | null {
  if (total <= 0 || elementos.length === 0) return null
  let mejor = elementos[0]
  for (const actual of elementos) {
    if (actual.afinidad.total > mejor.afinidad.total) mejor = actual
  }
  return { total, mejor }
}

/** Devuelve el primer paso que tiene un error de campo para llevar al estudiante directo allí. */
export function pasoDeError(errores: Record<string, string>): number | null {
  if (errores.carrera || errores.semestre || errores.fechaNacimiento || errores.sector) return 0
  if (errores.habilidades) return 1
  if (errores.clases) return 2
  if (errores.elecciones) return 3
  return null
}

async function salir() {
  try {
    await pedir('delete', '/sesiones/actual')
  } catch {
    // Aunque no haya conexión, el estudiante debe poder salir de este dispositivo.
  }
  guardarSesion(null)
}

export function CrearPerfil({ sesion }: { sesion: Sesion }) {
  const { carga, reintentar } = useCatalogos()
  const [paso, setPaso] = useState(0)
  const [rondaJuego, setRondaJuego] = useState(0)
  const [carrera, setCarrera] = useState<DatosDeCarrera>({
    carrera: '',
    semestre: null,
    fechaNacimiento: '',
  })
  const [habilidades, setHabilidades] = useState<string[]>([])
  const [clases, setClases] = useState<Clase[]>([])
  const [elecciones, setElecciones] = useState<(Gusto | null)[]>(() => RONDAS.map(() => null))
  const [sector, setSector] = useState<string | null>(null)
  const [estudianteGuardado, setEstudianteGuardado] = useState<Estudiante | null>(null)
  const [destacada, setDestacada] = useState<Destacada | null>(null)
  const [errores, setErrores] = useState<Record<string, string>>({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    let cancelado = false
    pedir('get', '/estudiantes/yo')
      .then((estudiante) => {
        if (!cancelado && estudiante.perfil !== null) marcarPerfilCompleto()
      })
      .catch(() => {
        // Si falla la consulta, el estudiante continúa llenando su perfil.
      })
    return () => {
      cancelado = true
    }
  }, [])

  const cabecera = (
    <header className="avance-perfil">
      <div className="avance-marca">
        <img src="/logo.png" alt="" width="50" height="50" />
        <span>camello</span>
      </div>
      <div className="avance-derecha">
        <ol className="arcos-pasos" aria-label={`Paso ${paso + 1} de ${PASOS.length}`}>
          {PASOS.map((uno, indice) => (
            <li
              key={uno.titulo}
              className={`arco-paso ${indice === paso ? 'actual' : indice < paso ? 'hecho' : ''}`}
              aria-current={indice === paso ? 'step' : undefined}
            >
              <span className="solo-lector">
                Paso {indice + 1}: {uno.titulo}
              </span>
            </li>
          ))}
        </ol>
        <button type="button" className="enlace-texto avance-salir" onClick={salir}>
          Salir
        </button>
      </div>
    </header>
  )

  if (carga.estado === 'cargando') {
    return (
      <div className="pagina-perfil">
        {cabecera}
        <main className="perfil-contenido">
          <div className="estado-bloque">
            <p role="status">Cargando opciones para crear tu perfil…</p>
          </div>
        </main>
      </div>
    )
  }

  if (carga.estado === 'error') {
    return (
      <div className="pagina-perfil">
        {cabecera}
        <main className="perfil-contenido">
          <div className="estado-bloque">
            <p role="alert">{carga.mensaje}</p>
            <Boton onClick={reintentar}>Reintentar</Boton>
          </div>
        </main>
      </div>
    )
  }

  const { catalogos } = carga
  const nombresDeCarreras = catalogos.carreras.map((una) => una.nombre)
  const nombresDeBarrios = catalogos.barrios.map((uno) => uno.nombre)

  if (nombresDeCarreras.length === 0) {
    return (
      <div className="pagina-perfil">
        {cabecera}
        <main className="perfil-contenido">
          <div className="estado-bloque">
            <p role="status">Todavía no hay carreras disponibles para continuar.</p>
            <Boton onClick={reintentar}>Reintentar</Boton>
          </div>
        </main>
      </div>
    )
  }

  const carreraElegida = catalogos.carreras.find((una) => una.nombre === carrera.carrera)
  const sugerencias = carreraElegida?.habilidades ?? []
  const hoy = fechaDeHoy()

  function validarPaso(indice: number, eleccionesActuales = elecciones): Record<string, string> {
    if (indice === 0) {
      const problemaSector = validarSector(sector, nombresDeBarrios)
      return {
        ...validarCarrera(carrera, nombresDeCarreras, hoy),
        ...(problemaSector ? { sector: problemaSector } : {}),
      }
    }
    if (indice === 1) {
      const problema = validarHabilidades(habilidades)
      return problema ? { habilidades: problema } : {}
    }
    if (indice === 2) {
      const problema = validarClases(clases)
      return problema ? { clases: problema } : {}
    }
    if (indice === 3) {
      const problema = validarElecciones(eleccionesActuales)
      return problema ? { elecciones: problema } : {}
    }
    return {}
  }

  const todasElegidas = elecciones.every((eleccion) => eleccion !== null)

  function avanzar() {
    setErrorGeneral('')
    const problemas = validarPaso(paso)
    if (Object.keys(problemas).length > 0) {
      setErrores(problemas)
      return
    }
    setErrores({})
    if (paso === 2) setRondaJuego(todasElegidas ? RONDAS.length - 1 : 0)
    setPaso((actual) => Math.min(actual + 1, PASOS.length - 1))
  }

  function retroceder() {
    setErrores({})
    setErrorGeneral('')
    if (paso === 4) {
      setRondaJuego(RONDAS.length - 1)
      setPaso(3)
      return
    }
    setPaso((actual) => Math.max(actual - 1, 0))
  }

  async function guardar(eleccionesFinales: (Gusto | null)[] = elecciones) {
    setErrorGeneral('')
    const todos: Record<string, string> = {
      ...validarPaso(0, eleccionesFinales),
      ...validarPaso(1, eleccionesFinales),
      ...validarPaso(2, eleccionesFinales),
      ...validarPaso(3, eleccionesFinales),
    }
    const primerPasoConError = pasoDeError(todos)
    if (primerPasoConError !== null) {
      setErrores(todos)
      setPaso(primerPasoConError)
      return
    }

    setErrores({})
    setGuardando(true)
    const cuerpo: EstudianteEditable = {
      carrera: carrera.carrera,
      semestre: carrera.semestre!,
      fechaNacimiento: carrera.fechaNacimiento,
      habilidades,
      sector,
      clases,
      elecciones: eleccionesFinales as Gusto[],
    }
    try {
      const estudiante = await pedir('put', '/estudiantes/yo', { cuerpo })
      setEstudianteGuardado(estudiante)
      setDestacada(null)
      setPaso(4)
      try {
        const pagina = await pedir('get', '/recomendaciones', { consulta: { soloCaben: true } })
        setDestacada(elegirDestacada(pagina.total, pagina.elementos))
      } catch {
        // El resumen funciona igual si la consulta de recomendaciones falla.
      }
    } catch (causa) {
      if (causa instanceof ErrorDeApi) {
        if (causa.codigo === 'DATOS_INVALIDOS') {
          const marcados = erroresPorCampo(causa.campos)
          setErrores(marcados)
          const destino = pasoDeError(marcados)
          if (destino !== null) setPaso(destino)
          if (Object.keys(marcados).length === 0) setErrorGeneral(causa.message)
        } else if (causa.codigo === 'SIN_SESION') {
          guardarSesion(null)
        } else {
          setErrorGeneral(causa.message)
        }
      } else {
        setErrorGeneral('No pudimos guardar tu perfil. Inténtalo otra vez.')
      }
    } finally {
      setGuardando(false)
    }
  }

  const actual = PASOS[paso]
  const gustosElegidos = elecciones.filter((uno): uno is Gusto => uno !== null)
  const resumen =
    paso === 4 && gustosElegidos.length === RONDAS.length
      ? resumenDeGustos(gustosElegidos, catalogos.gustos)
      : null
  const fotoResumen = estudianteGuardado?.fotoUrl
    ? direccionDeFoto(estudianteGuardado.fotoUrl)
    : null

  return (
    <div className="pagina-perfil">
      {cabecera}
      <main className="perfil-contenido">
        {paso < 4 && (
          <>
            <div className="perfil-encabezado">
              <h1>{actual.titulo}</h1>
              {actual.descripcion && <p className="perfil-subtitulo">{actual.descripcion}</p>}
            </div>

            {paso === 0 && (
              <CamposDeCarrera
                valor={carrera}
                onChange={(valor) => {
                  setCarrera(valor)
                  setErrores({})
                }}
                carreras={nombresDeCarreras}
                errores={errores}
                hoy={hoy}
                etiquetaSemestre="¿En qué semestre vas?"
                ocultarLeyenda
                extraEnFila={
                  <CampoDeSector
                    valor={sector}
                    onChange={(valor) => {
                      setSector(valor)
                      setErrores({})
                    }}
                    barrios={nombresDeBarrios}
                    error={errores.sector}
                    etiqueta="¿En qué sector vives?"
                    ayuda="Opcional. Solo tú puedes verlo."
                    mostrarEtiquetaDePrivacidad={false}
                  />
                }
              />
            )}

            {paso === 1 && (
              <CamposDeHabilidades
                valor={habilidades}
                onChange={(valor) => {
                  setHabilidades(valor)
                  setErrores({})
                }}
                sugerencias={sugerencias}
                error={errores.habilidades}
                ocultarSubtitulos
              />
            )}

            {paso === 2 && (
              <CamposDeHorario
                valor={clases}
                onChange={(valor) => {
                  setClases(valor)
                  setErrores({})
                }}
                error={errores.clases}
              />
            )}

            {paso === 3 && (
              <>
                <JuegoDeGustos
                  valor={elecciones}
                  onChange={(valor) => {
                    setElecciones(valor)
                    setErrores({})
                  }}
                  ronda={rondaJuego}
                  alCambiarRonda={setRondaJuego}
                  alCompletar={(completas) => guardar(completas)}
                  cargando={guardando}
                  error={errores.elecciones}
                />
                {todasElegidas && !guardando && rondaJuego === RONDAS.length - 1 && (
                  <p className="ayuda">Toca tu respuesta para guardar los cambios.</p>
                )}
              </>
            )}

            {guardando && (
              <p className="ayuda" role="status">
                Guardando tu perfil…
              </p>
            )}

            {errorGeneral && (
              <p className="aviso-error" role="alert">
                {errorGeneral}
              </p>
            )}

            <div className="acciones-paso">
              {paso < 3 && (
                <Boton onClick={avanzar} disabled={guardando}>
                  Seguir
                </Boton>
              )}
              {paso > 0 && (
                <Boton
                  variante="borde"
                  disabled={guardando}
                  onClick={() => {
                    if (paso === 3 && rondaJuego > 0) {
                      setRondaJuego((r) => r - 1)
                    } else {
                      retroceder()
                    }
                  }}
                >
                  Atrás
                </Boton>
              )}
            </div>
          </>
        )}

        {paso === 4 && resumen && (
          <section className="resumen-perfil" aria-labelledby="resumen-titulo">
            <div className="resumen-foto-marco">
              {fotoResumen ? (
                <img src={fotoResumen} alt={sesion.cuenta.nombre} className="resumen-foto" />
              ) : (
                <div className="resumen-foto resumen-foto-vacia" aria-hidden="true" />
              )}
            </div>

            <div className="resumen-cuerpo">
              <h1 id="resumen-titulo" className="resumen-titulo">
                {resumen.titulo}
              </h1>
              <p className="resumen-subtitulo">
                Estudias {carrera.carrera} y sabes de {unirLista(habilidades)}. Eso es lo que usamos
                para buscarte trabajo.
              </p>

              <ul className="resumen-arcos" aria-label="Tus gustos">
                {resumen.arcos.map((arco) => (
                  <li key={arco.codigo} className="resumen-arco-item">
                    <div
                      className={arco.esGanador ? 'resumen-arco ganador' : 'resumen-arco'}
                      style={{ height: `${Math.round(30 + arco.proporcion * 66)}px` }}
                      aria-hidden="true"
                    />
                    <span className="resumen-arco-nombre">{arco.nombre}</span>
                    <span className="solo-lector">
                      : {arco.veces} de {arco.apariciones}
                    </span>
                  </li>
                ))}
              </ul>

              {destacada && (
                <p className="resumen-oferta">
                  {destacada.total === 1 ? 'En tu semana cabe ' : 'En tu semana caben '}
                  <strong>
                    {destacada.total === 1 ? '1 camello' : `${destacada.total} camellos`}
                  </strong>
                  . El que más va contigo: <strong>{destacada.mejor.oferta.titulo}</strong>,{' '}
                  <strong>{destacada.mejor.afinidad.total} de 100</strong>.
                </p>
              )}

              <div className="acciones-paso">
                <Boton onClick={() => marcarPerfilCompleto()}>Así soy</Boton>
                <Boton variante="borde" onClick={retroceder}>
                  Atrás
                </Boton>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
