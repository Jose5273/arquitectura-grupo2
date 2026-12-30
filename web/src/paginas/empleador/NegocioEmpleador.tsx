import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { pedir } from '../../api/cliente'
import { leerSesion } from '../../api/sesion'
import type { components } from '../../api/tipos'
import { Boton } from '../../componentes/Boton'
import { Campo } from '../../componentes/Campo'
import { Etiqueta } from '../../componentes/Etiqueta'
import { Icono } from '../../componentes/Icono'
import { Tarjeta } from '../../componentes/Tarjeta'
import { useCatalogos } from '../../hooks/useCatalogos'
import { formatearFecha, formatearNota } from '../../utilidades/formatos'
import { ArcosDeNota } from '../perfil/SeccionDeNotas'
import { Cargando, ErrorConReintentar, Vacio } from '../trabajos/estados'
import { VistaDeNegocio } from '../trabajos/PerfilDeNegocio'
import { AvatarPersona } from './AvatarPersona'
import { CrearNegocio } from './CrearNegocio'
import { extraerError, type EstadoError } from './erroresFormulario'
import {
  nombreDeEstilo,
  nombreDeEtiqueta,
  nombreDePromesa,
  nombreDeRevision,
  nombreDeRevisionPedible,
  PARES_DE_ESTILOS,
  PROMESAS_NEGOCIO,
  REVISIONES_PEDIBLES,
  type RevisionPedible,
} from './etiquetas'
import { ListaDeChips } from './ListaDeChips'
import { validarNegocio } from './validaciones'

type Negocio = components['schemas']['Negocio']
type Estilo = components['schemas']['Estilo']
type Promesa = components['schemas']['Promesa']
type Calificacion = components['schemas']['Calificacion']
type Seguridad = components['schemas']['Seguridad']

const TRAZO_VISTO = 'M4 12L9 17L20 6'

export function TarjetaAsiTeVen({
  negocio,
  alVerPerfilCompleto,
}: {
  negocio: Negocio
  alVerPerfilCompleto?: () => void
}) {
  const resumenPromesas =
    negocio.promesas.length > 0
      ? negocio.promesas.map((p) => nombreDePromesa(p)).join('. ')
      : `${negocio.tipo} en ${negocio.barrio}`

  return (
    <aside className="emp-asi-te-ven" aria-label="Así te ven">
      <h2>Así te ven</h2>
      <AvatarPersona fotoUrl={negocio.fotoUrl} nombre={negocio.responsable} grande />
      <p>
        <strong>
          {negocio.responsable}, {negocio.nombreNegocio}
        </strong>
      </p>
      <div className="emp-asi-te-ven-nota">
        {negocio.nota.promedio !== null && <ArcosDeNota valor={negocio.nota.promedio} />}
        <strong>{formatearNota(negocio.nota)}</strong>
      </div>
      <p className="empleador-dato">{resumenPromesas}</p>
      <Boton variante="borde" chico onClick={alVerPerfilCompleto}>
        Ver perfil completo
      </Boton>
    </aside>
  )
}

function ModalPerfilPublico({
  negocio,
  alCerrar,
}: {
  negocio: Negocio
  alCerrar: () => void
}) {
  const dialogo = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const el = dialogo.current
    if (el && typeof el.showModal === 'function' && !el.open) el.showModal()
  }, [])

  return (
    <dialog
      ref={dialogo}
      className="vista-rapida-dialogo emp-dialogo-ancho"
      aria-label="Perfil público del negocio"
      onClose={alCerrar}
      onClick={(evento) => {
        if (evento.target === dialogo.current) dialogo.current?.close()
      }}
    >
      <div className="vista-rapida emp-vista-publica">
        <div className="emp-modal-cabecera">
          <button
            type="button"
            className="emp-boton-cerrar"
            aria-label="Cerrar"
            onClick={() => dialogo.current?.close()}
          >
            ×
          </button>
        </div>
        <VistaDeNegocio negocio={negocio} />
      </div>
    </dialog>
  )
}

export function FormularioNegocio({
  nombreNegocio,
  tipo,
  barrio,
  direccion,
  buscaAyudaEn,
  estilos,
  promesas,
  pideRevisionDe,
  tiposDeNegocio,
  barrios,
  error,
  guardando,
  alCambiarNombre,
  alCambiarTipo,
  alCambiarBarrio,
  alCambiarDireccion,
  alCambiarBuscaAyudaEn,
  alAlternarEstilo,
  alAlternarPromesa,
  alAlternarRevision,
  alEnviar,
  alCancelar,
}: {
  nombreNegocio: string
  tipo: string
  barrio: string
  direccion: string
  buscaAyudaEn: string[]
  estilos: Estilo[]
  promesas: Promesa[]
  pideRevisionDe: RevisionPedible[]
  tiposDeNegocio: string[]
  barrios: string[]
  error: EstadoError
  guardando: boolean
  alCambiarNombre: (valor: string) => void
  alCambiarTipo: (valor: string) => void
  alCambiarBarrio: (valor: string) => void
  alCambiarDireccion: (valor: string) => void
  alCambiarBuscaAyudaEn: (valor: string[]) => void
  alAlternarEstilo: (estilo: Estilo) => void
  alAlternarPromesa: (promesa: Promesa) => void
  alAlternarRevision: (revision: RevisionPedible) => void
  alEnviar: (evento: FormEvent) => void
  alCancelar?: () => void
}) {
  const idTipo = useId()
  const idBarrio = useId()
  const idEstilos = useId()
  const idPromesas = useId()
  const idRevisiones = useId()

  const opcionesTipo =
    tipo && !tiposDeNegocio.includes(tipo) ? [tipo, ...tiposDeNegocio] : tiposDeNegocio
  const opcionesBarrio = barrio && !barrios.includes(barrio) ? [barrio, ...barrios] : barrios

  return (
    <Tarjeta className="empleador-tarjeta">
      <h2>Editar mi negocio</h2>
      {error.general && (
        <div className="aviso-error" role="alert">
          <p>{error.general}</p>
        </div>
      )}

      <form onSubmit={alEnviar} className="formulario-cuenta" noValidate>
        <Campo
          etiqueta="Nombre del negocio"
          value={nombreNegocio}
          maxLength={80}
          error={error.campos.nombreNegocio}
          onChange={(evento) => alCambiarNombre(evento.target.value)}
          required
        />

        <div className="campos-en-fila">
          <div className="campo">
            <label htmlFor={idTipo}>Tipo de negocio</label>
            <select
              id={idTipo}
              value={tipo}
              aria-invalid={error.campos.tipo ? true : undefined}
              aria-describedby={error.campos.tipo ? `${idTipo}-error` : undefined}
              onChange={(evento) => alCambiarTipo(evento.target.value)}
              required
            >
              <option value="">Elige un tipo</option>
              {opcionesTipo.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            {error.campos.tipo && (
              <p id={`${idTipo}-error`} className="campo-error" role="alert">
                {error.campos.tipo}
              </p>
            )}
          </div>

          <div className="campo">
            <label htmlFor={idBarrio}>Barrio en Quito</label>
            <select
              id={idBarrio}
              value={barrio}
              aria-invalid={error.campos.barrio ? true : undefined}
              aria-describedby={error.campos.barrio ? `${idBarrio}-error` : undefined}
              onChange={(evento) => alCambiarBarrio(evento.target.value)}
              required
            >
              <option value="">Elige un barrio</option>
              {opcionesBarrio.map((item) => (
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
          etiqueta="Dirección exacta (privada, solo la ve quien aceptes)"
          value={direccion}
          maxLength={160}
          error={error.campos.direccion}
          onChange={(evento) => alCambiarDireccion(evento.target.value)}
          required
        />

        <ListaDeChips
          leyenda="¿En qué buscas ayuda?"
          etiquetaCampo="Agregar ayuda"
          placeholder="Ejemplo: Páginas web"
          valor={buscaAyudaEn}
          onChange={alCambiarBuscaAyudaEn}
          minimo={1}
          maximo={15}
          error={error.campos.buscaAyudaEn}
        />

        <fieldset
          className="empleador-grupo-campos"
          aria-invalid={error.campos.estilos ? true : undefined}
          aria-describedby={error.campos.estilos ? idEstilos : undefined}
        >
          <legend>Estilos de trabajo (una opción por par, 5 en total)</legend>
          <div className="emp-estilo-pares">
            {PARES_DE_ESTILOS.map(([opcionA, opcionB], indice) => (
              <div key={indice} className="emp-estilo-par" role="group" aria-label={`Par ${indice + 1}`}>
                {[opcionA, opcionB].map((estilo) => (
                  <button
                    key={estilo}
                    type="button"
                    className="chip"
                    aria-pressed={estilos.includes(estilo)}
                    onClick={() => alAlternarEstilo(estilo)}
                  >
                    {nombreDeEstilo(estilo)}
                  </button>
                ))}
              </div>
            ))}
          </div>
          <p className="ayuda" aria-live="polite">
            Seleccionados: {estilos.length} de 5.
          </p>
          {error.campos.estilos && (
            <p id={idEstilos} className="campo-error" role="alert">
              {error.campos.estilos}
            </p>
          )}
        </fieldset>

        <fieldset
          className="empleador-grupo-campos"
          aria-invalid={error.campos.promesas ? true : undefined}
          aria-describedby={error.campos.promesas ? idPromesas : undefined}
        >
          <legend>Lo que prometo (opcional)</legend>
          <div className="chips">
            {PROMESAS_NEGOCIO.map((promesa) => (
              <button
                key={promesa}
                type="button"
                className="chip"
                aria-pressed={promesas.includes(promesa)}
                onClick={() => alAlternarPromesa(promesa)}
              >
                {nombreDePromesa(promesa)}
              </button>
            ))}
          </div>
          {error.campos.promesas && (
            <p id={idPromesas} className="campo-error" role="alert">
              {error.campos.promesas}
            </p>
          )}
        </fieldset>

        <fieldset
          className="empleador-grupo-campos"
          aria-invalid={error.campos.pideRevisionDe ? true : undefined}
          aria-describedby={error.campos.pideRevisionDe ? idRevisiones : undefined}
        >
          <legend>Comprueba quién eres (opcional)</legend>
          <div className="chips">
            {REVISIONES_PEDIBLES.map((revision) => (
              <button
                key={revision}
                type="button"
                className="chip"
                aria-pressed={pideRevisionDe.includes(revision)}
                onClick={() => alAlternarRevision(revision)}
              >
                {nombreDeRevisionPedible(revision)}
              </button>
            ))}
          </div>
          <p className="ayuda">En el prototipo no se sube ningún documento.</p>
          {error.campos.pideRevisionDe && (
            <p id={idRevisiones} className="campo-error" role="alert">
              {error.campos.pideRevisionDe}
            </p>
          )}
        </fieldset>

        <div className="empleador-acciones">
          <Boton type="submit" disabled={guardando}>
            {guardando ? 'Guardando...' : 'Guardar cambios'}
          </Boton>
          {alCancelar && (
            <Boton variante="borde" onClick={alCancelar} disabled={guardando}>
              Cancelar
            </Boton>
          )}
        </div>
      </form>
    </Tarjeta>
  )
}

export function ListaDeCalificaciones({ calificaciones }: { calificaciones: Calificacion[] }) {
  if (calificaciones.length === 0) return <Vacio>Todavía no tienes calificaciones visibles.</Vacio>

  return (
    <ul className="empleador-calificaciones">
      {calificaciones.map((cal, idx) => (
        <li key={`${cal.enviadaEn}-${idx}`} className="empleador-calificacion">
          <div className="empleador-cabecera-fila">
            <div className="emp-nota-inline">
              <ArcosDeNota valor={cal.nota} />
              <strong>{cal.nota} de 5</strong>
            </div>
            <span className="empleador-dato">{formatearFecha(cal.enviadaEn.slice(0, 10))}</span>
          </div>
          {cal.comentario && <p>«{cal.comentario}»</p>}
          <p className="empleador-dato">
            {cal.autor} · {cal.tituloDelTrabajo}
          </p>
          {(cal.etiquetas ?? []).length > 0 && (
            <ul className="lista-etiquetas">
              {(cal.etiquetas ?? []).map((etiqueta) => (
                <li key={etiqueta}>
                  <Etiqueta tono="arena">{nombreDeEtiqueta(etiqueta)}</Etiqueta>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  )
}

export function NegocioEmpleador() {
  const { carga, reintentar: reintentarCatalogos } = useCatalogos()
  const catalogos = carga.estado === 'listo' ? carga.catalogos : undefined
  const sesion = leerSesion()

  const [negocio, setNegocio] = useState<Negocio | null>(null)
  const [nombreNegocio, setNombreNegocio] = useState('')
  const [tipo, setTipo] = useState('')
  const [barrio, setBarrio] = useState('')
  const [direccion, setDireccion] = useState('')
  const [buscaAyudaEn, setBuscaAyudaEn] = useState<string[]>([])
  const [estilos, setEstilos] = useState<Estilo[]>([])
  const [promesas, setPromesas] = useState<Promesa[]>([])
  const [pideRevisionDe, setPideRevisionDe] = useState<RevisionPedible[]>([])
  const [seguridad, setSeguridad] = useState<Seguridad | null>(null)
  const [calificaciones, setCalificaciones] = useState<Calificacion[]>([])
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [editando, setEditando] = useState(false)
  const [jugando, setJugando] = useState(false)
  const [verPublico, setVerPublico] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState<EstadoError>({ campos: {} })
  const [errorCarga, setErrorCarga] = useState<string | null>(null)

  function aplicarMiNegocio(miNegocio: components['schemas']['MiNegocio']) {
    setNegocio(miNegocio.negocio)
    if (miNegocio.negocio) {
      setNombreNegocio(miNegocio.negocio.nombreNegocio)
      setTipo(miNegocio.negocio.tipo)
      setBarrio(miNegocio.negocio.barrio)
      setBuscaAyudaEn(miNegocio.negocio.buscaAyudaEn)
      setEstilos(miNegocio.negocio.estilos)
      setPromesas(miNegocio.negocio.promesas)
      setSeguridad(miNegocio.negocio.seguridad)
    } else {
      setEditando(true)
    }
    if (miNegocio.direccion) setDireccion(miNegocio.direccion)
  }

  async function cargar() {
    setCargando(true)
    setErrorCarga(null)
    try {
      const miNegocio = await pedir('get', '/negocios/yo')
      aplicarMiNegocio(miNegocio)
      if (sesion?.cuenta.id) {
        const notas = await pedir('get', '/calificaciones', {
          consulta: { cuentaId: sesion.cuenta.id },
        })
        setCalificaciones(notas)
      }
    } catch (err) {
      setErrorCarga(extraerError(err, 'No pudimos cargar los datos del negocio.').general ?? null)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    void cargar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sesion?.cuenta.id])

  function alternarEstilo(estilo: Estilo) {
    const par = PARES_DE_ESTILOS.find(([a, b]) => a === estilo || b === estilo)
    setEstilos((prev) => {
      if (!par) {
        return prev.includes(estilo) ? prev.filter((item) => item !== estilo) : [...prev, estilo]
      }
      const sinPar = prev.filter((item) => item !== par[0] && item !== par[1])
      return [...sinPar, estilo]
    })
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

  async function guardar(evento: FormEvent) {
    evento.preventDefault()
    setError({ campos: {} })
    setMensaje('')

    const tiposValidos = catalogos?.tiposDeNegocio
    const barriosValidos = catalogos?.barrios.map((item) => item.nombre)
    const validacion = validarNegocio(
      { nombreNegocio, tipo, barrio, direccion, buscaAyudaEn, estilos, promesas, pideRevisionDe },
      tiposValidos,
      barriosValidos,
    )

    if (!validacion.datos) {
      setError({ general: 'Revisa los campos marcados.', campos: validacion.errores })
      return
    }

    setGuardando(true)
    try {
      const actualizado = await pedir('put', '/negocios/yo', { cuerpo: validacion.datos })
      aplicarMiNegocio(actualizado)
      setPideRevisionDe([])
      setEditando(false)
      setMensaje('Datos del negocio guardados.')
    } catch (err) {
      setError(extraerError(err, 'No se pudo guardar el negocio.'))
    } finally {
      setGuardando(false)
    }
  }

  if (jugando && sesion && negocio) {
    return (
      <CrearNegocio
        sesion={sesion}
        modoEdicion
        pasoInicial={3}
        datosIniciales={{
          nombreNegocio,
          tipo,
          barrio,
          direccion,
          buscaAyudaEn,
          estilos,
          promesas,
          seguridad,
        }}
        alCancelar={() => setJugando(false)}
        alTerminar={(actualizado) => {
          aplicarMiNegocio(actualizado)
          setJugando(false)
          setMensaje('Estilos de trabajo actualizados.')
        }}
      />
    )
  }

  return (
    <div className="empleador-pagina">
      <header className="empleador-encabezado">
        <h1>{negocio ? negocio.nombreNegocio : 'Mi negocio'}</h1>
        <p className="ayuda">
          {negocio
            ? `${negocio.tipo} en ${negocio.barrio}, Quito.`
            : 'Completa tu perfil público y mantén tu dirección exacta en privado.'}
        </p>
      </header>

      {mensaje && (
        <p className="aviso-info" role="status">
          {mensaje}
        </p>
      )}
      {carga.estado === 'error' && (
        <ErrorConReintentar mensaje={carga.mensaje} alReintentar={reintentarCatalogos} />
      )}
      {errorCarga && <ErrorConReintentar mensaje={errorCarga} alReintentar={() => void cargar()} />}

      {cargando ? (
        <Cargando texto="Cargando los datos de tu negocio..." />
      ) : editando || !negocio ? (
        <FormularioNegocio
          nombreNegocio={nombreNegocio}
          tipo={tipo}
          barrio={barrio}
          direccion={direccion}
          buscaAyudaEn={buscaAyudaEn}
          estilos={estilos}
          promesas={promesas}
          pideRevisionDe={pideRevisionDe}
          tiposDeNegocio={catalogos?.tiposDeNegocio ?? []}
          barrios={(catalogos?.barrios ?? []).map((item) => item.nombre)}
          error={error}
          guardando={guardando}
          alCambiarNombre={setNombreNegocio}
          alCambiarTipo={setTipo}
          alCambiarBarrio={setBarrio}
          alCambiarDireccion={setDireccion}
          alCambiarBuscaAyudaEn={setBuscaAyudaEn}
          alAlternarEstilo={alternarEstilo}
          alAlternarPromesa={alternarPromesa}
          alAlternarRevision={alternarRevision}
          alEnviar={(evento) => void guardar(evento)}
          alCancelar={negocio ? () => setEditando(false) : undefined}
        />
      ) : (
        <div className="emp-negocio-grid">
          <div className="emp-negocio-col">
            <section className="emp-negocio-bloque">
              <h2>Lo que prometo</h2>
              <p className="ayuda">Los estudiantes lo ven antes de postular.</p>
              <ul className="emp-promesas-lista">
                {PROMESAS_NEGOCIO.map((promesa) => {
                  const activa = negocio.promesas.includes(promesa)
                  return (
                    <li key={promesa} className="emp-promesa-fila">
                      <span className={`emp-marca-arco ${activa ? 'activa' : ''}`} aria-hidden="true">
                        {activa && <Icono trazo={TRAZO_VISTO} />}
                      </span>
                      <span>{nombreDePromesa(promesa)}</span>
                    </li>
                  )
                })}
              </ul>
            </section>

            <section className="emp-negocio-bloque">
              <h2>Cómo trabajo</h2>
              <ul className="lista-etiquetas">
                {negocio.estilos.map((estilo) => (
                  <li key={estilo}>
                    <Etiqueta tono="arena">{nombreDeEstilo(estilo)}</Etiqueta>
                  </li>
                ))}
              </ul>
            </section>

            <section className="emp-negocio-bloque">
              <h2>En qué busco ayuda</h2>
              <ul className="lista-etiquetas">
                {negocio.buscaAyudaEn.map((item) => (
                  <li key={item}>
                    <Etiqueta tono="arena">{item}</Etiqueta>
                  </li>
                ))}
              </ul>
            </section>

            <div className="empleador-acciones">
              <Boton onClick={() => setEditando(true)}>Editar mi perfil</Boton>
              <Boton variante="borde" onClick={() => setJugando(true)}>
                Jugar otra vez
              </Boton>
            </div>

            {seguridad && (
              <section className="empleador-seguridad" aria-label="Seguridad">
                <h2>Seguridad</h2>
                <p className="seguridad-fila">
                  {seguridad.correoVerificado && (
                    <span className="visto" aria-hidden="true">
                      <Icono trazo={TRAZO_VISTO} />
                    </span>
                  )}
                  Correo
                  <span className="seguridad-estado">
                    {seguridad.correoVerificado ? 'Confirmado' : 'Sin confirmar'}
                  </span>
                </p>
                <p className="seguridad-fila">
                  {seguridad.identidad === 'REVISADA' && (
                    <span className="visto" aria-hidden="true">
                      <Icono trazo={TRAZO_VISTO} />
                    </span>
                  )}
                  Identidad
                  <span className="seguridad-estado">{nombreDeRevision(seguridad.identidad)}</span>
                </p>
                <p className="seguridad-fila">
                  {seguridad.direccion === 'REVISADA' && (
                    <span className="visto" aria-hidden="true">
                      <Icono trazo={TRAZO_VISTO} />
                    </span>
                  )}
                  Dirección
                  <span className="seguridad-estado">{nombreDeRevision(seguridad.direccion)}</span>
                </p>
              </section>
            )}

            <section className="empleador-tarjeta">
              <h2>Lo que dicen de ti</h2>
              <ListaDeCalificaciones calificaciones={calificaciones} />
            </section>
          </div>

          <TarjetaAsiTeVen negocio={negocio} alVerPerfilCompleto={() => setVerPublico(true)} />
        </div>
      )}

      {verPublico && negocio && (
        <ModalPerfilPublico negocio={negocio} alCerrar={() => setVerPublico(false)} />
      )}
    </div>
  )
}