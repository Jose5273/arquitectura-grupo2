import { useId, useState } from 'react'
import { pedir } from '../../api/cliente'
import { guardarSesion, marcarPerfilCompleto, type Sesion } from '../../api/sesion'
import type { components } from '../../api/tipos'
import { Boton } from '../../componentes/Boton'
import { Campo } from '../../componentes/Campo'
import { Etiqueta } from '../../componentes/Etiqueta'
import { Icono } from '../../componentes/Icono'
import { useCatalogos } from '../../hooks/useCatalogos'
import { ErrorConReintentar } from '../trabajos/estados'
import { extraerError, type EstadoError } from './erroresFormulario'
import {
  nombreDeEstilo,
  nombreDePromesa,
  nombreDeRevision,
  PARES_DE_ESTILOS,
  PROMESAS_NEGOCIO,
  SUGERENCIAS_AYUDA,
  type Estilo,
  type RevisionPedible,
} from './etiquetas'
import { validarNegocio } from './validaciones'

type Esquemas = components['schemas']
type Promesa = Esquemas['Promesa']
type Seguridad = Esquemas['Seguridad']

const TOTAL_PASOS = 5
const TRAZO_VISTO = 'M4 12L9 17L20 6'

const FRASES_ESTILO: Record<Estilo, string> = {
  EXPLICA_AL_INICIO: 'Explico todo al inicio',
  DEJA_DESCUBRIR: 'Que descubra haciendo',
  CON_MOVIMIENTO: 'Ambiente con movimiento',
  TRANQUILO: 'Local tranquilo',
  BUSCA_EXPERIENCIA: 'Busco con experiencia',
  ENSENA_DESDE_CERO: 'Enseño desde cero',
  HORARIO_CONVERSABLE: 'Horario conversable',
  HORARIO_FIJO: 'Horario fijo',
  EN_EQUIPO: 'Trabajo en equipo',
  A_TU_RITMO: 'Cada quien a su ritmo',
}

function DibujoDeEstilo({ estilo }: { estilo: Estilo }) {
  return (
    <svg className="emp-dibujo-estilo" viewBox="0 0 120 84" aria-hidden="true">
      <rect x="14" y="64" width="92" height="5" rx="2.5" fill="var(--tinta)" />
      {estilo === 'EXPLICA_AL_INICIO' || estilo === 'ENSENA_DESDE_CERO' ? (
        <>
          <rect x="24" y="16" width="72" height="40" rx="4" fill="var(--tinta)" />
          <rect x="29" y="21" width="62" height="30" rx="2" fill="var(--terracota)" />
          <path d="M40 36H56M48 28V44M66 32L76 42M76 32L66 42" stroke="var(--blanco)" strokeWidth="3.5" strokeLinecap="round" />
        </>
      ) : estilo === 'DEJA_DESCUBRIR' || estilo === 'A_TU_RITMO' ? (
        <>
          <rect x="24" y="18" width="48" height="34" rx="4" fill="var(--tinta)" />
          <rect x="29" y="23" width="38" height="24" rx="2" fill="var(--blanco)" />
          <path d="M36 39L44 31L51 37L61 28" fill="none" stroke="var(--terracota)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="78" y="20" width="18" height="38" rx="3" fill="var(--terracota)" />
        </>
      ) : estilo === 'CON_MOVIMIENTO' || estilo === 'EN_EQUIPO' ? (
        <>
          <circle cx="42" cy="30" r="10" fill="var(--tinta)" />
          <path d="M26 62C26 50 33 43 42 43C51 43 58 50 58 62Z" fill="var(--terracota)" />
          <circle cx="76" cy="32" r="9" fill="var(--tinta)" />
          <path d="M62 62C62 51 68 44 76 44C84 44 90 51 90 62Z" fill="var(--blanco)" stroke="var(--tinta)" strokeWidth="3" />
        </>
      ) : estilo === 'TRANQUILO' ? (
        <>
          <rect x="34" y="26" width="52" height="34" rx="8" fill="var(--blanco)" stroke="var(--tinta)" strokeWidth="3" />
          <path d="M86 34H94C98 34 98 48 94 48H86" fill="none" stroke="var(--tinta)" strokeWidth="3" />
          <path d="M48 18C48 14 52 14 52 18M62 18C62 14 66 14 66 18" stroke="var(--terracota)" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : estilo === 'BUSCA_EXPERIENCIA' ? (
        <>
          <rect x="30" y="24" width="60" height="36" rx="5" fill="var(--tinta)" />
          <path d="M48 24V17H72V24" fill="none" stroke="var(--tinta)" strokeWidth="4" />
          <rect x="52" y="38" width="16" height="8" rx="2" fill="var(--terracota)" />
        </>
      ) : (
        <>
          <circle cx="60" cy="38" r="21" fill="var(--blanco)" stroke="var(--tinta)" strokeWidth="4" />
          <path d="M60 25V38L70 43" fill="none" stroke="var(--terracota)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  )
}

function RetratoResumen() {
  return (
    <div className="emp-resumen-avatar" aria-hidden="true">
      <svg viewBox="0 0 120 120">
        <path d="M22 120C24 88 40 78 60 78C80 78 96 88 98 120Z" fill="var(--terracota)" />
        <rect x="50" y="64" width="20" height="22" rx="10" fill="var(--tinta-suave)" />
        <circle cx="60" cy="48" r="22" fill="#9a5c41" />
        <path d="M38 46C40 28 80 28 82 46C74 36 46 36 38 46Z" fill="var(--tinta)" />
        <circle cx="52" cy="47" r="2.8" fill="var(--tinta)" />
        <circle cx="68" cy="47" r="2.8" fill="var(--tinta)" />
        <path d="M52 57C56 62 64 62 68 57" fill="none" stroke="var(--tinta)" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </div>
  )
}

function formatearListaAyudas(ayudas: string[]): string {
  if (ayudas.length === 0) return ''
  if (ayudas.length === 1) return ayudas[0].toLowerCase()
  return `${ayudas
    .slice(0, -1)
    .map((x) => x.toLowerCase())
    .join(', ')} y ${ayudas[ayudas.length - 1].toLowerCase()}`
}

async function salir() {
  try {
    await pedir('delete', '/sesiones/actual')
  } catch {
    // Aunque el servidor no responda, la persona debe poder salir.
  }
  guardarSesion(null)
}

export interface DatosInicialesNegocio {
  nombreNegocio: string
  tipo: string
  barrio: string
  direccion: string
  buscaAyudaEn: string[]
  estilos: Estilo[]
  promesas: Promesa[]
  seguridad?: Seguridad | null
}

function eleccionesIniciales(estilos: Estilo[]): (Estilo | null)[] {
  return PARES_DE_ESTILOS.map(([a, b]) => (estilos.includes(a) ? a : estilos.includes(b) ? b : null))
}

export function CrearNegocio({
  sesion,
  datosIniciales,
  pasoInicial = 1,
  modoEdicion = false,
  alTerminar,
  alCancelar,
}: {
  sesion: Sesion
  datosIniciales?: DatosInicialesNegocio
  pasoInicial?: number
  modoEdicion?: boolean
  alTerminar?: (actualizado: Esquemas['MiNegocio']) => void
  alCancelar?: () => void
}) {
  const { carga, reintentar: reintentarCatalogos } = useCatalogos()
  const catalogos = carga.estado === 'listo' ? carga.catalogos : undefined

  const idBarrio = useId()
  const idAyudaError = useId()

  const [paso, setPaso] = useState(pasoInicial)
  const [nombreNegocio, setNombreNegocio] = useState(datosIniciales?.nombreNegocio ?? '')
  const [tipo, setTipo] = useState(datosIniciales?.tipo ?? '')
  const [barrio, setBarrio] = useState(datosIniciales?.barrio ?? '')
  const [direccion, setDireccion] = useState(datosIniciales?.direccion ?? '')
  const [buscaAyudaEn, setBuscaAyudaEn] = useState<string[]>(datosIniciales?.buscaAyudaEn ?? [])
  const [ayudaNueva, setAyudaNueva] = useState('')
  const [elecciones, setElecciones] = useState<(Estilo | null)[]>(
    eleccionesIniciales(datosIniciales?.estilos ?? []),
  )
  const [ronda, setRonda] = useState(0)
  const [promesas, setPromesas] = useState<Promesa[]>(datosIniciales?.promesas ?? [])
  const [pideRevisionDe, setPideRevisionDe] = useState<RevisionPedible[]>([])
  const [error, setError] = useState<EstadoError>({ campos: {} })
  const [guardando, setGuardando] = useState(false)

  const tiposCatalogo = catalogos?.tiposDeNegocio ?? []
  const barriosCatalogo = (catalogos?.barrios ?? []).map((b) => b.nombre)
  const seguridadActual = datosIniciales?.seguridad ?? null
  const correoVerificado = seguridadActual?.correoVerificado ?? sesion.cuenta.correoVerificado

  const ayudasExtras = buscaAyudaEn.filter(
    (item) => !SUGERENCIAS_AYUDA.some((sug) => sug.toLowerCase() === item.toLowerCase()),
  )
  const estilosElegidos = elecciones.filter((item): item is Estilo => item !== null)

  function alternarAyuda(texto: string) {
    setError({ campos: {} })
    setBuscaAyudaEn((prev) => {
      const existe = prev.some((item) => item.toLowerCase() === texto.toLowerCase())
      if (existe) return prev.filter((item) => item.toLowerCase() !== texto.toLowerCase())
      if (prev.length >= 15) return prev
      return [...prev, texto]
    })
  }

  function agregarAyudaPropia() {
    const limpia = ayudaNueva.trim()
    if (!limpia) return
    if (limpia.length > 24) {
      setError({ campos: { buscaAyudaEn: 'Cada ayuda lleva hasta 24 caracteres.' } })
      return
    }
    if (buscaAyudaEn.some((item) => item.toLowerCase() === limpia.toLowerCase())) {
      setAyudaNueva('')
      return
    }
    if (buscaAyudaEn.length >= 15) {
      setError({ campos: { buscaAyudaEn: 'Puedes elegir hasta 15 ayudas.' } })
      return
    }
    setBuscaAyudaEn((prev) => [...prev, limpia])
    setAyudaNueva('')
    setError({ campos: {} })
  }

  function elegirEnRonda(estilo: Estilo) {
    setError({ campos: {} })
    const siguientes = [...elecciones]
    siguientes[ronda] = estilo
    setElecciones(siguientes)
    if (ronda < PARES_DE_ESTILOS.length - 1) setRonda(ronda + 1)
  }

  function alternarPromesa(promesa: Promesa) {
    setPromesas((prev) =>
      prev.includes(promesa) ? prev.filter((item) => item !== promesa) : [...prev, promesa],
    )
  }

  function alternarRevision(revision: RevisionPedible) {
    setPideRevisionDe((prev) =>
      prev.includes(revision) ? prev.filter((item) => item !== revision) : [...prev, revision],
    )
  }

  function seguir() {
    setError({ campos: {} })
    if (paso === 1) {
      const campos: Record<string, string> = {}
      if (!tipo) campos.tipo = 'Elige el tipo de negocio.'
      if (nombreNegocio.trim().length < 2) campos.nombreNegocio = 'Escribe el nombre del negocio.'
      if (!barrio) campos.barrio = 'Elige un barrio de Quito.'
      if (direccion.trim().length < 5) campos.direccion = 'La dirección lleva al menos 5 caracteres.'
      if (Object.keys(campos).length > 0) {
        setError({ general: 'Revisa los campos marcados.', campos })
        return
      }
      setPaso(2)
      return
    }
    if (paso === 2) {
      if (buscaAyudaEn.length < 1) {
        setError({ campos: { buscaAyudaEn: 'Elige al menos una ayuda que necesites.' } })
        return
      }
      setPaso(3)
      return
    }
    if (paso === 3) {
      const falta = elecciones.findIndex((item) => item === null)
      if (falta !== -1) {
        setRonda(falta)
        setError({ general: 'Elige una opción en cada una de las 5 rondas.', campos: {} })
        return
      }
      setPaso(4)
      return
    }
    if (paso === 4) {
      setPaso(5)
    }
  }

  function atras() {
    setError({ campos: {} })
    if (paso === 3 && ronda > 0) {
      setRonda((prev) => prev - 1)
      return
    }
    if (paso > 1) setPaso((prev) => prev - 1)
  }

  async function guardar() {
    setError({ campos: {} })
    const validacion = validarNegocio(
      {
        nombreNegocio,
        tipo,
        barrio,
        direccion,
        buscaAyudaEn,
        estilos: estilosElegidos,
        promesas,
        pideRevisionDe,
      },
      tiposCatalogo.length > 0 ? tiposCatalogo : undefined,
      barriosCatalogo.length > 0 ? barriosCatalogo : undefined,
    )
    if (!validacion.datos) {
      setError({ general: 'Revisa los datos de tu negocio.', campos: validacion.errores })
      return
    }

    setGuardando(true)
    try {
      const actualizado = await pedir('put', '/negocios/yo', { cuerpo: validacion.datos })
      if (modoEdicion) {
        alTerminar?.(actualizado)
      } else {
        marcarPerfilCompleto()
        alTerminar?.(actualizado)
      }
    } catch (err) {
      setError(extraerError(err, 'No pudimos guardar el perfil de tu negocio.'))
    } finally {
      setGuardando(false)
    }
  }

  const titularResumen = estilosElegidos.includes('ENSENA_DESDE_CERO')
    ? 'Buscas a alguien con ganas de aprender'
    : estilosElegidos.includes('BUSCA_EXPERIENCIA')
      ? 'Buscas a alguien con experiencia'
      : 'Así conocerán tu negocio'

  const [opcionA, opcionB] = PARES_DE_ESTILOS[ronda]
  const ContenedorPrincipal = modoEdicion ? 'div' : 'main'

  return (
    <div className={modoEdicion ? 'pagina-perfil' : 'pagina-perfil emp-perfil-verde'}>
      <header className="avance-perfil">
        <div className="avance-marca">
          <img className="emp-marca-logo" src="/logo.png" alt="" aria-hidden="true" />
          camello
        </div>
        <div className="avance-derecha">
          <span className="ayuda">
            Paso {paso} de {TOTAL_PASOS}
          </span>
          <ol className="arcos-pasos" aria-label="Avance del perfil">
            {Array.from({ length: TOTAL_PASOS }, (_, indice) => {
              const numero = indice + 1
              const clase =
                numero === paso ? 'arco-paso actual' : numero < paso ? 'arco-paso hecho' : 'arco-paso'
              return <li key={numero} className={clase} />
            })}
          </ol>
          {modoEdicion ? (
            <Boton variante="borde" chico onClick={() => alCancelar?.()}>
              Volver
            </Boton>
          ) : (
            <Boton variante="borde" chico onClick={() => void salir()}>
              Salir
            </Boton>
          )}
        </div>
      </header>

      <ContenedorPrincipal className="perfil-contenido">
        {carga.estado === 'error' && (
          <ErrorConReintentar mensaje={carga.mensaje} alReintentar={reintentarCatalogos} />
        )}

        {error.general && (
          <div className="aviso-error" role="alert">
            <p>{error.general}</p>
          </div>
        )}

        {paso === 1 && (
          <section className="grupo-de-campos">
            <header className="perfil-encabezado">
              <h1>¿Qué negocio tienes?</h1>
            </header>

            <fieldset
              className="emp-tipos-grid"
              aria-invalid={error.campos.tipo ? true : undefined}
            >
              <legend>Tipo de negocio</legend>
              {tiposCatalogo.length === 0 && carga.estado === 'cargando' ? (
                <p className="ayuda">Cargando tipos...</p>
              ) : (
                tiposCatalogo.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className="emp-tipo-opcion"
                    aria-pressed={tipo === item}
                    onClick={() => {
                      setTipo(item)
                      setError({ campos: {} })
                    }}
                  >
                    {item}
                  </button>
                ))
              )}
              {error.campos.tipo && (
                <p className="campo-error" role="alert">
                  {error.campos.tipo}
                </p>
              )}
            </fieldset>

            <div className="campos-en-fila">
              <Campo
                etiqueta="Nombre del negocio"
                placeholder="Ejemplo: Librería El Portal"
                value={nombreNegocio}
                maxLength={80}
                error={error.campos.nombreNegocio}
                onChange={(evento) => setNombreNegocio(evento.target.value)}
                required
              />

              <div className="campo">
                <label htmlFor={idBarrio}>¿En qué barrio?</label>
                <select
                  id={idBarrio}
                  value={barrio}
                  aria-invalid={error.campos.barrio ? true : undefined}
                  aria-describedby={error.campos.barrio ? `${idBarrio}-error` : undefined}
                  onChange={(evento) => setBarrio(evento.target.value)}
                  required
                >
                  <option value="">Elige un barrio</option>
                  {barriosCatalogo.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                {error.campos.barrio && (
                  <p id={`${idBarrio}-error`} className="campo-error" role="alert">
                    {error.campos.barrio}
                  </p>
                )}
              </div>
            </div>

            <Campo
              etiqueta="Dirección del local (privada, solo la ve quien aceptes)"
              placeholder="Ejemplo: Av. 12 de Octubre y Colón"
              value={direccion}
              maxLength={160}
              error={error.campos.direccion}
              onChange={(evento) => setDireccion(evento.target.value)}
              required
            />

            <div className="acciones-paso">
              <Boton onClick={seguir}>Seguir</Boton>
              {modoEdicion && (
                <Boton variante="borde" onClick={() => alCancelar?.()}>
                  Cancelar
                </Boton>
              )}
            </div>
          </section>
        )}

        {paso === 2 && (
          <section className="grupo-de-campos">
            <header className="perfil-encabezado">
              <h1>¿En qué necesitas ayuda?</h1>
              <p className="ayuda">Elige lo que más se repite en tu negocio.</p>
            </header>

            <fieldset
              className="chips"
              aria-invalid={error.campos.buscaAyudaEn ? true : undefined}
              aria-describedby={error.campos.buscaAyudaEn ? idAyudaError : undefined}
            >
              <legend className="sr-only">Opciones de ayuda</legend>
              {SUGERENCIAS_AYUDA.map((item) => {
                const elegida = buscaAyudaEn.some((x) => x.toLowerCase() === item.toLowerCase())
                return (
                  <button
                    key={item}
                    type="button"
                    className="chip"
                    aria-pressed={elegida}
                    disabled={!elegida && buscaAyudaEn.length >= 15}
                    onClick={() => alternarAyuda(item)}
                  >
                    {item}
                  </button>
                )
              })}
              {ayudasExtras.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="chip"
                  aria-pressed="true"
                  aria-label={`Quitar ${item}`}
                  onClick={() => alternarAyuda(item)}
                >
                  {item} <span aria-hidden="true">×</span>
                </button>
              ))}
            </fieldset>

            <div className="agregar emp-ayuda-separador">
              <Campo
                etiqueta="Otra ayuda (opcional)"
                placeholder="Ejemplo: Soporte remoto"
                value={ayudaNueva}
                maxLength={24}
                disabled={buscaAyudaEn.length >= 15}
                onChange={(evento) => setAyudaNueva(evento.target.value)}
                onKeyDown={(evento) => {
                  if (evento.key === 'Enter') {
                    evento.preventDefault()
                    agregarAyudaPropia()
                  }
                }}
              />
              <Boton
                variante="borde"
                chico
                onClick={agregarAyudaPropia}
                disabled={!ayudaNueva.trim() || buscaAyudaEn.length >= 15}
              >
                Agregar
              </Boton>
            </div>

            <p className="ayuda" aria-live="polite">
              {buscaAyudaEn.length} de 15 elegidas.
            </p>
            {error.campos.buscaAyudaEn && (
              <p id={idAyudaError} className="campo-error" role="alert">
                {error.campos.buscaAyudaEn}
              </p>
            )}

            <div className="acciones-paso">
              <Boton onClick={seguir}>Seguir</Boton>
              <Boton variante="borde" onClick={atras}>
                Atrás
              </Boton>
            </div>
          </section>
        )}

        {paso === 3 && (
          <section className="grupo-de-campos">
            <header className="perfil-encabezado">
              <h1>¿Qué prefieres?</h1>
              <p className="ayuda" aria-live="polite">
                Así te conocen los estudiantes. {ronda + 1} de {PARES_DE_ESTILOS.length}
              </p>
            </header>

            <div className="cartas-juego" role="group" aria-label={`Ronda ${ronda + 1} de 5`}>
              {[opcionA, opcionB].map((estilo) => (
                <button
                  key={estilo}
                  type="button"
                  className="carta-gusto"
                  aria-pressed={elecciones[ronda] === estilo}
                  onClick={() => elegirEnRonda(estilo)}
                >
                  <span className="carta-gusto-arco">
                    <DibujoDeEstilo estilo={estilo} />
                  </span>
                  <span className="carta-gusto-frase">{FRASES_ESTILO[estilo]}</span>
                </button>
              ))}
            </div>

            <nav className="rondas-navegacion" aria-label="Rondas de estilo">
              {PARES_DE_ESTILOS.map((_, indice) => (
                <button
                  key={indice}
                  type="button"
                  className={`ronda-punto ${indice === ronda ? 'actual' : ''} ${
                    elecciones[indice] ? 'hecha' : ''
                  }`}
                  aria-label={`Ronda ${indice + 1}${elecciones[indice] ? ', respondida' : ''}`}
                  aria-current={indice === ronda ? 'step' : undefined}
                  onClick={() => setRonda(indice)}
                >
                  {indice + 1}
                </button>
              ))}
            </nav>

            <div className="acciones-paso">
              <Boton onClick={seguir}>Seguir</Boton>
              <Boton variante="borde" onClick={atras}>
                Atrás
              </Boton>
            </div>
          </section>
        )}

        {paso === 4 && (
          <section className="grupo-de-campos">
            <header className="perfil-encabezado">
              <h1>Que confíen en ti</h1>
            </header>

            <div className="emp-confianza-grid">
              <div>
                <h2>Lo que prometo</h2>
                <ul className="emp-promesas-lista">
                  {PROMESAS_NEGOCIO.map((promesa) => {
                    const activa = promesas.includes(promesa)
                    return (
                      <li key={promesa}>
                        <button
                          type="button"
                          className="emp-promesa-fila"
                          aria-pressed={activa}
                          onClick={() => alternarPromesa(promesa)}
                        >
                          <span className={`emp-marca-arco ${activa ? 'activa' : ''}`} aria-hidden="true">
                            {activa && <Icono trazo={TRAZO_VISTO} />}
                          </span>
                          <span>{nombreDePromesa(promesa)}</span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>

              <div>
                <h2>Comprueba quién eres</h2>
                <ul className="emp-promesas-lista">
                  <li className="emp-promesa-fila">
                    <span
                      className={`emp-marca-arco ${correoVerificado ? 'lista' : ''}`}
                      aria-hidden="true"
                    >
                      {correoVerificado && <Icono trazo={TRAZO_VISTO} />}
                    </span>
                    <div>
                      <div>Correo</div>
                      <small className="empleador-dato">
                        {correoVerificado ? 'Confirmado' : 'Sin confirmar'}
                      </small>
                    </div>
                  </li>
                  <li>
                    <button
                      type="button"
                      className="emp-promesa-fila"
                      aria-pressed={pideRevisionDe.includes('IDENTIDAD')}
                      disabled={seguridadActual?.identidad === 'REVISADA'}
                      onClick={() => alternarRevision('IDENTIDAD')}
                    >
                      <span
                        className={`emp-marca-arco ${
                          pideRevisionDe.includes('IDENTIDAD') || seguridadActual?.identidad === 'REVISADA'
                            ? 'activa'
                            : ''
                        }`}
                        aria-hidden="true"
                      >
                        {(pideRevisionDe.includes('IDENTIDAD') ||
                          seguridadActual?.identidad === 'REVISADA') && (
                          <Icono trazo={TRAZO_VISTO} />
                        )}
                      </span>
                      <div>
                        <div>Enviar RUC o cédula</div>
                        {seguridadActual && (
                          <small className="empleador-dato">
                            {nombreDeRevision(seguridadActual.identidad)}
                          </small>
                        )}
                      </div>
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      className="emp-promesa-fila"
                      aria-pressed={pideRevisionDe.includes('DIRECCION')}
                      disabled={seguridadActual?.direccion === 'REVISADA'}
                      onClick={() => alternarRevision('DIRECCION')}
                    >
                      <span
                        className={`emp-marca-arco ${
                          pideRevisionDe.includes('DIRECCION') || seguridadActual?.direccion === 'REVISADA'
                            ? 'activa'
                            : ''
                        }`}
                        aria-hidden="true"
                      >
                        {(pideRevisionDe.includes('DIRECCION') ||
                          seguridadActual?.direccion === 'REVISADA') && (
                          <Icono trazo={TRAZO_VISTO} />
                        )}
                      </span>
                      <div>
                        <div>Pedir revisión de la dirección</div>
                        {seguridadActual && (
                          <small className="empleador-dato">
                            {nombreDeRevision(seguridadActual.direccion)}
                          </small>
                        )}
                      </div>
                    </button>
                  </li>
                </ul>
                <p className="empleador-dato">En el prototipo no se sube ningún documento.</p>
              </div>
            </div>

            <div className="acciones-paso">
              <Boton onClick={seguir}>Seguir</Boton>
              <Boton variante="borde" onClick={atras}>
                Atrás
              </Boton>
            </div>
          </section>
        )}

        {paso === 5 && (
          <section className="emp-resumen-ia">
            <RetratoResumen />
            <div className="emp-resumen-texto">
              <h1>{titularResumen}</h1>
              <p>
                Tienes <strong>{nombreNegocio}</strong> ({tipo} en {barrio}) y necesitas ayuda con{' '}
                {formatearListaAyudas(buscaAyudaEn)}.
              </p>
              <ul className="lista-etiquetas">
                {estilosElegidos.map((estilo) => (
                  <li key={estilo}>
                    <Etiqueta tono="clara">{nombreDeEstilo(estilo)}</Etiqueta>
                  </li>
                ))}
              </ul>
              <p className="empleador-dato">
                Con esto camello ordena a tus postulantes y los estudiantes saben cómo es trabajar contigo.
              </p>
              <div className="empleador-acciones">
                <Boton onClick={() => void guardar()} disabled={guardando}>
                  {guardando ? 'Guardando...' : 'Así soy'}
                </Boton>
                <Boton variante="borde" onClick={atras} disabled={guardando}>
                  Atrás
                </Boton>
              </div>
            </div>
          </section>
        )}
      </ContenedorPrincipal>
    </div>
  )
}