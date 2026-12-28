import { useEffect, useId, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { direccionDeFoto } from '../../api/arquitecturas'
import { pedir } from '../../api/cliente'
import type { components } from '../../api/tipos'
import { Boton } from '../../componentes/Boton'
import { Campo } from '../../componentes/Campo'
import { Etiqueta } from '../../componentes/Etiqueta'
import { Tarjeta } from '../../componentes/Tarjeta'
import { useCatalogos } from '../../hooks/useCatalogos'
import { formatearPago, formatearTurno } from '../../utilidades/formatos'
import { Cargando, ErrorConReintentar, Vacio } from '../trabajos/estados'
import { extraerError, type EstadoError } from './erroresFormulario'
import {
  DIAS,
  nombreDeCategoria,
  nombreDeDia,
  nombreDeEstadoDeOferta,
  nombreDePago,
  type Dia,
} from './etiquetas'
import { ListaDeChips } from './ListaDeChips'
import { publicarOfertaConFoto, validarFoto, validarOferta } from './validaciones'

type Oferta = components['schemas']['Oferta']
type Categoria = components['schemas']['Categoria']

export function AvisoFotoPendiente({
  oferta,
  error,
  enviando,
  alCambiarFoto,
  alReintentarFoto,
  alContinuarSinFoto,
}: {
  oferta: Oferta
  error?: string
  enviando: boolean
  alCambiarFoto: (archivo: File | null) => void
  alReintentarFoto: () => void
  alContinuarSinFoto: () => void
}) {
  const idFoto = useId()
  return (
    <div className="aviso-error empleador-bloque-reintento" role="alert">
      <p>
        La oferta <strong>{oferta.titulo}</strong> ya quedó publicada, pero no pudimos subir la foto.
        Reintenta solo la foto para no duplicar la oferta.
      </p>
      {error && <p>{error}</p>}
      <div className="campo">
        <label htmlFor={idFoto}>Foto de la oferta (JPG o PNG, hasta 5 MB)</label>
        <input
          id={idFoto}
          type="file"
          accept="image/jpeg,image/png"
          onChange={(evento) => alCambiarFoto(evento.target.files?.[0] ?? null)}
        />
      </div>
      <div className="empleador-acciones">
        <Boton chico onClick={alReintentarFoto} disabled={enviando}>
          {enviando ? 'Subiendo foto...' : 'Reintentar solo la foto'}
        </Boton>
        <Boton variante="borde" chico onClick={alContinuarSinFoto} disabled={enviando}>
          Continuar sin foto
        </Boton>
      </div>
    </div>
  )
}

export function ListaDeOfertas({ ofertas }: { ofertas: Oferta[] }) {
  if (ofertas.length === 0) return <Vacio>Todavía no has publicado ofertas.</Vacio>

  return (
    <ul className="empleador-lista">
      {ofertas.map((oferta) => (
        <li key={oferta.id}>
          <Tarjeta className="empleador-tarjeta">
            {oferta.fotoUrl && (
              <img
                className="empleador-foto-oferta"
                src={direccionDeFoto(oferta.fotoUrl)}
                alt={oferta.titulo}
              />
            )}
            <div className="empleador-cabecera-fila">
              <div>
                <h3>{oferta.titulo}</h3>
                <p className="empleador-dato">
                  {nombreDeCategoria(oferta.categoria)} · {oferta.barrio}
                </p>
              </div>
              <Etiqueta tono={oferta.estado === 'PUBLICADA' ? 'tinta' : 'arena'}>
                {nombreDeEstadoDeOferta(oferta.estado)}
              </Etiqueta>
            </div>
            <p className="pago-destacado">{formatearPago(oferta)}</p>
            <p className="empleador-dato">
              {formatearTurno(oferta.turno)} · {nombreDePago(oferta.formaDePago)}
            </p>
            {oferta.habilidades.length > 0 && (
              <ul className="lista-etiquetas">
                {oferta.habilidades.map((habilidad) => (
                  <li key={habilidad}>
                    <Etiqueta tono="clara">{habilidad}</Etiqueta>
                  </li>
                ))}
              </ul>
            )}
            <div className="empleador-acciones">
              <Link
                className="boton boton-borde boton-chico empleador-enlace-boton"
                to={`/postulantes?ofertaId=${oferta.id}`}
              >
                Ver postulantes
              </Link>
            </div>
          </Tarjeta>
        </li>
      ))}
    </ul>
  )
}

export function InicioEmpleador() {
  const { carga, reintentar: reintentarCatalogos } = useCatalogos()
  const catalogos = carga.estado === 'listo' ? carga.catalogos : undefined

  const idDescripcion = useId()
  const idCategoria = useId()
  const idTipoTurno = useId()
  const idDia = useId()
  const idFormaPago = useId()
  const idFoto = useId()

  const [ofertas, setOfertas] = useState<Oferta[]>([])
  const [cargando, setCargando] = useState(true)
  const [errorLista, setErrorLista] = useState<string | null>(null)
  const [error, setError] = useState<EstadoError>({ campos: {} })
  const [mensaje, setMensaje] = useState('')

  const [titulo, setTitulo] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [categoria, setCategoria] = useState<Categoria>('SOPORTE_TECNICO')
  const [habilidades, setHabilidades] = useState<string[]>([])
  const [tipoTurno, setTipoTurno] = useState<'SEMANAL' | 'UNICO'>('SEMANAL')
  const [dia, setDia] = useState<Dia>('LUNES')
  const [fecha, setFecha] = useState('')
  const [desde, setDesde] = useState('14:00')
  const [hasta, setHasta] = useState('16:00')
  const [pagoPorDia, setPagoPorDia] = useState('15')
  const [formaDePago, setFormaDePago] = useState<'EFECTIVO' | 'TRANSFERENCIA'>('EFECTIVO')
  const [foto, setFoto] = useState<File | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [ofertaPendienteFoto, setOfertaPendienteFoto] = useState<Oferta | null>(null)
  const [errorFoto, setErrorFoto] = useState<string | undefined>(undefined)

  async function cargarOfertas() {
    setCargando(true)
    setErrorLista(null)
    try {
      const pagina = await pedir('get', '/ofertas/mias', { consulta: { pagina: 0, tamano: 20 } })
      setOfertas(pagina.elementos)
    } catch (err) {
      setErrorLista(extraerError(err, 'No pudimos cargar tus ofertas.').general ?? null)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    void cargarOfertas()
  }, [])

  function limpiarFormulario() {
    setTitulo('')
    setDescripcion('')
    setHabilidades([])
    setFecha('')
    setFoto(null)
    setOfertaPendienteFoto(null)
    setErrorFoto(undefined)
    setError({ campos: {} })
  }

  async function subirFotoDeOferta(ofertaId: number, archivo: File) {
    const formData = new FormData()
    formData.append('foto', archivo)
    await pedir('put', '/ofertas/{ofertaId}/foto', {
      ruta: { ofertaId },
      cuerpo: formData,
    })
  }

  async function publicar(evento: FormEvent) {
    evento.preventDefault()
    if (ofertaPendienteFoto) return

    setMensaje('')
    setError({ campos: {} })
    setErrorFoto(undefined)

    const validacion = validarOferta({
      titulo,
      descripcion,
      categoria,
      habilidades,
      tipoTurno,
      dia,
      fecha,
      desde,
      hasta,
      pagoPorDia,
      formaDePago,
      foto,
    })

    if (!validacion.datos) {
      setError({ general: 'Revisa los campos marcados.', campos: validacion.errores })
      return
    }

    setEnviando(true)
    try {
      const resultado = await publicarOfertaConFoto({
        ofertaYaCreada: null,
        datos: validacion.datos,
        foto,
        crearOferta: (cuerpo) => pedir('post', '/ofertas', { cuerpo }),
        subirFoto: subirFotoDeOferta,
      })

      setOfertas((actuales) => [
        resultado.oferta,
        ...actuales.filter((item) => item.id !== resultado.oferta.id),
      ])

      if (!resultado.fotoSubida) {
        const detalle = extraerError(resultado.errorFoto, 'No pudimos subir la foto.').general
        setOfertaPendienteFoto(resultado.oferta)
        setErrorFoto(detalle)
        return
      }

      limpiarFormulario()
      setMensaje(`Oferta "${resultado.oferta.titulo}" publicada.`)
      await cargarOfertas()
    } catch (err) {
      setError(extraerError(err, 'Revisa los datos de la oferta.'))
    } finally {
      setEnviando(false)
    }
  }

  async function reintentarSoloFoto() {
    if (!ofertaPendienteFoto) return
    const problema = foto ? validarFoto(foto) : 'Elige una foto JPG o PNG para subir.'
    if (problema) {
      setErrorFoto(problema)
      return
    }

    setEnviando(true)
    setErrorFoto(undefined)
    try {
      const resultado = await publicarOfertaConFoto({
        ofertaYaCreada: ofertaPendienteFoto,
        foto,
        crearOferta: (cuerpo) => pedir('post', '/ofertas', { cuerpo }),
        subirFoto: subirFotoDeOferta,
      })
      if (!resultado.fotoSubida) {
        setErrorFoto(extraerError(resultado.errorFoto, 'No pudimos subir la foto.').general)
        return
      }
      const tituloPublicado = resultado.oferta.titulo
      limpiarFormulario()
      setMensaje(`Oferta "${tituloPublicado}" publicada con su foto.`)
      await cargarOfertas()
    } finally {
      setEnviando(false)
    }
  }

  function continuarSinFoto() {
    if (!ofertaPendienteFoto) return
    const tituloPublicado = ofertaPendienteFoto.titulo
    limpiarFormulario()
    setMensaje(`Oferta "${tituloPublicado}" publicada sin foto.`)
  }

  const errorTurnoGeneral =
    !error.campos['turno.fecha'] && !error.campos['turno.desde'] && !error.campos['turno.hasta']
      ? error.campos.turno
      : undefined

  return (
    <div className="empleador-pagina">
      <header className="empleador-encabezado">
        <h1>Inicio del empleador</h1>
        <p className="ayuda">Publica trabajos para estudiantes de la UCE y revisa tus ofertas activas.</p>
      </header>

      {mensaje && (
        <p className="aviso-info" role="status">
          {mensaje}
        </p>
      )}
      {carga.estado === 'error' && (
        <ErrorConReintentar mensaje={carga.mensaje} alReintentar={reintentarCatalogos} />
      )}
      {ofertaPendienteFoto && (
        <AvisoFotoPendiente
          oferta={ofertaPendienteFoto}
          error={errorFoto}
          enviando={enviando}
          alCambiarFoto={(archivo) => {
            setFoto(archivo)
            setErrorFoto(undefined)
          }}
          alReintentarFoto={() => void reintentarSoloFoto()}
          alContinuarSinFoto={continuarSinFoto}
        />
      )}

      <Tarjeta className="empleador-tarjeta">
        <h2>Publicar trabajo</h2>
        {error.general && (
          <div className="aviso-error" role="alert">
            <p>{error.general}</p>
          </div>
        )}
        <form onSubmit={publicar} className="formulario-cuenta" noValidate>
          <Campo
            etiqueta="Título"
            placeholder="Ejemplo: Soporte técnico en una librería"
            value={titulo}
            maxLength={80}
            error={error.campos.titulo}
            onChange={(evento) => setTitulo(evento.target.value)}
            required
          />

          <div className="campo">
            <label htmlFor={idDescripcion}>Descripción</label>
            <textarea
              id={idDescripcion}
              value={descripcion}
              maxLength={500}
              aria-invalid={error.campos.descripcion ? true : undefined}
              aria-describedby={error.campos.descripcion ? `${idDescripcion}-error` : undefined}
              onChange={(evento) => setDescripcion(evento.target.value)}
              required
            />
            {error.campos.descripcion && (
              <p id={`${idDescripcion}-error`} className="campo-error" role="alert">
                {error.campos.descripcion}
              </p>
            )}
          </div>

          <div className="campo">
            <label htmlFor={idCategoria}>Categoría</label>
            <select
              id={idCategoria}
              value={categoria}
              aria-invalid={error.campos.categoria ? true : undefined}
              aria-describedby={error.campos.categoria ? `${idCategoria}-error` : undefined}
              onChange={(evento) => setCategoria(evento.target.value as Categoria)}
            >
              {catalogos
                ? catalogos.categorias.map((cat) => (
                    <option key={cat.codigo} value={cat.codigo}>
                      {cat.nombre}
                    </option>
                  ))
                : (
                  <option value={categoria}>{nombreDeCategoria(categoria)}</option>
                )}
            </select>
            {error.campos.categoria && (
              <p id={`${idCategoria}-error`} className="campo-error" role="alert">
                {error.campos.categoria}
              </p>
            )}
          </div>

          <ListaDeChips
            leyenda="Habilidades que necesitas"
            etiquetaCampo="Agregar habilidad"
            placeholder="Ejemplo: Excel"
            valor={habilidades}
            onChange={setHabilidades}
            minimo={1}
            maximo={5}
            error={error.campos.habilidades}
          />

          <div className="campos-en-fila">
            <div className="campo">
              <label htmlFor={idTipoTurno}>Tipo de turno</label>
              <select
                id={idTipoTurno}
                value={tipoTurno}
                onChange={(evento) => setTipoTurno(evento.target.value as 'SEMANAL' | 'UNICO')}
              >
                <option value="SEMANAL">Semanal</option>
                <option value="UNICO">Un solo día</option>
              </select>
            </div>

            {tipoTurno === 'SEMANAL' ? (
              <div className="campo">
                <label htmlFor={idDia}>Día</label>
                <select
                  id={idDia}
                  value={dia}
                  aria-invalid={error.campos['turno.dia'] ? true : undefined}
                  aria-describedby={error.campos['turno.dia'] ? `${idDia}-error` : undefined}
                  onChange={(evento) => setDia(evento.target.value as Dia)}
                >
                  {DIAS.map((item) => (
                    <option key={item} value={item}>
                      {nombreDeDia(item)}
                    </option>
                  ))}
                </select>
                {error.campos['turno.dia'] && (
                  <p id={`${idDia}-error`} className="campo-error" role="alert">
                    {error.campos['turno.dia']}
                  </p>
                )}
              </div>
            ) : (
              <Campo
                etiqueta="Fecha"
                type="date"
                value={fecha}
                error={error.campos['turno.fecha']}
                onChange={(evento) => setFecha(evento.target.value)}
                required
              />
            )}
          </div>

          <div className="campos-en-fila">
            <Campo
              etiqueta="Desde"
              type="time"
              value={desde}
              error={error.campos['turno.desde']}
              onChange={(evento) => setDesde(evento.target.value)}
              required
            />
            <Campo
              etiqueta="Hasta"
              type="time"
              value={hasta}
              error={error.campos['turno.hasta']}
              onChange={(evento) => setHasta(evento.target.value)}
              required
            />
          </div>
          {errorTurnoGeneral && (
            <p className="campo-error" role="alert">
              {errorTurnoGeneral}
            </p>
          )}

          <div className="campos-en-fila">
            <Campo
              etiqueta="Pago por día (USD)"
              type="number"
              step="0.01"
              min={1}
              max={500}
              value={pagoPorDia}
              error={error.campos.pagoPorDia}
              onChange={(evento) => setPagoPorDia(evento.target.value)}
              required
            />
            <div className="campo">
              <label htmlFor={idFormaPago}>Forma de pago</label>
              <select
                id={idFormaPago}
                value={formaDePago}
                aria-invalid={error.campos.formaDePago ? true : undefined}
                aria-describedby={error.campos.formaDePago ? `${idFormaPago}-error` : undefined}
                onChange={(evento) => setFormaDePago(evento.target.value as 'EFECTIVO' | 'TRANSFERENCIA')}
              >
                <option value="EFECTIVO">Efectivo</option>
                <option value="TRANSFERENCIA">Transferencia</option>
              </select>
              {error.campos.formaDePago && (
                <p id={`${idFormaPago}-error`} className="campo-error" role="alert">
                  {error.campos.formaDePago}
                </p>
              )}
            </div>
          </div>

          <div className="campo">
            <label htmlFor={idFoto}>Foto de la oferta (opcional, JPG o PNG hasta 5 MB)</label>
            <input
              id={idFoto}
              type="file"
              accept="image/jpeg,image/png"
              aria-invalid={error.campos.foto ? true : undefined}
              aria-describedby={error.campos.foto ? `${idFoto}-error` : undefined}
              onChange={(evento) => setFoto(evento.target.files?.[0] ?? null)}
            />
            {error.campos.foto && (
              <p id={`${idFoto}-error`} className="campo-error" role="alert">
                {error.campos.foto}
              </p>
            )}
          </div>

          <div className="empleador-acciones">
            <Boton type="submit" disabled={enviando || ofertaPendienteFoto !== null}>
              {enviando ? 'Publicando...' : 'Publicar oferta'}
            </Boton>
          </div>
        </form>
      </Tarjeta>

      <section className="empleador-tarjeta">
        <h2>Mis ofertas</h2>
        {errorLista && <ErrorConReintentar mensaje={errorLista} alReintentar={() => void cargarOfertas()} />}
        {cargando ? <Cargando texto="Cargando tus ofertas..." /> : <ListaDeOfertas ofertas={ofertas} />}
      </section>
    </div>
  )
}