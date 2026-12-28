import { useEffect, useId, useState, type FormEvent } from 'react'
import { pedir } from '../../api/cliente'
import { leerSesion } from '../../api/sesion'
import type { components } from '../../api/tipos'
import { Boton } from '../../componentes/Boton'
import { Campo } from '../../componentes/Campo'
import { Etiqueta } from '../../componentes/Etiqueta'
import { Tarjeta } from '../../componentes/Tarjeta'
import { useCatalogos } from '../../hooks/useCatalogos'
import { formatearFecha } from '../../utilidades/formatos'
import { Cargando, ErrorConReintentar, Vacio } from '../trabajos/estados'
import { extraerError, type EstadoError } from './erroresFormulario'
import {
  ESTILOS_NEGOCIO,
  nombreDeEstilo,
  nombreDeEtiqueta,
  nombreDePromesa,
  nombreDeRevision,
  nombreDeRevisionPedible,
  PROMESAS_NEGOCIO,
  REVISIONES_PEDIBLES,
  type RevisionPedible,
} from './etiquetas'
import { ListaDeChips } from './ListaDeChips'
import { validarNegocio } from './validaciones'

type Estilo = components['schemas']['Estilo']
type Promesa = components['schemas']['Promesa']
type Calificacion = components['schemas']['Calificacion']
type Seguridad = components['schemas']['Seguridad']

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
      <h2>Datos del negocio</h2>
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
          <legend>Estilos de trabajo (elige exactamente 5)</legend>
          <div className="chips">
            {ESTILOS_NEGOCIO.map((estilo) => (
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
          <legend>Promesas para el estudiante (opcional)</legend>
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
          <legend>Solicitar revisión simulada (opcional)</legend>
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
          {error.campos.pideRevisionDe && (
            <p id={idRevisiones} className="campo-error" role="alert">
              {error.campos.pideRevisionDe}
            </p>
          )}
        </fieldset>

        <div className="empleador-acciones">
          <Boton type="submit" disabled={guardando}>
            {guardando ? 'Guardando...' : 'Guardar negocio'}
          </Boton>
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
            <strong>
              {cal.nota} de 5 · {cal.tituloDelTrabajo}
            </strong>
            <span className="empleador-dato">{formatearFecha(cal.enviadaEn.slice(0, 10))}</span>
          </div>
          <p className="empleador-dato">{cal.autor}</p>
          {(cal.etiquetas ?? []).length > 0 && (
            <ul className="lista-etiquetas">
              {(cal.etiquetas ?? []).map((etiqueta) => (
                <li key={etiqueta}>
                  <Etiqueta tono="arena">{nombreDeEtiqueta(etiqueta)}</Etiqueta>
                </li>
              ))}
            </ul>
          )}
          {cal.comentario && <p>{cal.comentario}</p>}
        </li>
      ))}
    </ul>
  )
}

export function NegocioEmpleador() {
  const { carga, reintentar: reintentarCatalogos } = useCatalogos()
  const catalogos = carga.estado === 'listo' ? carga.catalogos : undefined
  const sesion = leerSesion()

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
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState<EstadoError>({ campos: {} })
  const [errorCarga, setErrorCarga] = useState<string | null>(null)

  async function cargar() {
    setCargando(true)
    setErrorCarga(null)
    try {
      const miNegocio = await pedir('get', '/negocios/yo')
      if (miNegocio.negocio) {
        setNombreNegocio(miNegocio.negocio.nombreNegocio)
        setTipo(miNegocio.negocio.tipo)
        setBarrio(miNegocio.negocio.barrio)
        setBuscaAyudaEn(miNegocio.negocio.buscaAyudaEn)
        setEstilos(miNegocio.negocio.estilos)
        setPromesas(miNegocio.negocio.promesas)
        setSeguridad(miNegocio.negocio.seguridad)
      }
      if (miNegocio.direccion) setDireccion(miNegocio.direccion)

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
    setEstilos((prev) =>
      prev.includes(estilo) ? prev.filter((item) => item !== estilo) : [...prev, estilo],
    )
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
      if (actualizado.direccion) setDireccion(actualizado.direccion)
      if (actualizado.negocio) setSeguridad(actualizado.negocio.seguridad)
      setPideRevisionDe([])
      setMensaje('Datos del negocio guardados.')
    } catch (err) {
      setError(extraerError(err, 'No se pudo guardar el negocio.'))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="empleador-pagina">
      <header className="empleador-encabezado">
        <h1>Mi negocio</h1>
        <p className="ayuda">Completa tu perfil público y mantén tu dirección exacta en privado.</p>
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
      ) : (
        <>
          {seguridad && (
            <section className="empleador-seguridad" aria-label="Estado de verificación">
              <p className="seguridad-fila">
                {seguridad.correoVerificado && <span className="visto" aria-hidden="true">✓</span>}
                Correo institucional/personal
                <span className="seguridad-estado">
                  {seguridad.correoVerificado ? 'Verificado' : 'Pendiente'}
                </span>
              </p>
              <p className="seguridad-fila">
                {seguridad.identidad === 'REVISADA' && <span className="visto" aria-hidden="true">✓</span>}
                Identidad
                <span className="seguridad-estado">{nombreDeRevision(seguridad.identidad)}</span>
              </p>
              <p className="seguridad-fila">
                {seguridad.direccion === 'REVISADA' && <span className="visto" aria-hidden="true">✓</span>}
                Dirección
                <span className="seguridad-estado">{nombreDeRevision(seguridad.direccion)}</span>
              </p>
            </section>
          )}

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
          />

          <section className="empleador-tarjeta">
            <h2>Calificaciones recibidas</h2>
            <ListaDeCalificaciones calificaciones={calificaciones} />
          </section>
        </>
      )}
    </div>
  )
}