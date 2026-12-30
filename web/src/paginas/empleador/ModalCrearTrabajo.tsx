import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { pedir } from '../../api/cliente'
import type { components } from '../../api/tipos'
import { Boton } from '../../componentes/Boton'
import { Campo } from '../../componentes/Campo'
import { Icono } from '../../componentes/Icono'
import { useCatalogos } from '../../hooks/useCatalogos'
import { formatearDinero, nombreDeCategoria } from '../../utilidades/formatos'
import { ErrorConReintentar } from '../trabajos/estados'
import { extraerError, type EstadoError } from './erroresFormulario'
import { DIAS, nombreDeDia, type Dia } from './etiquetas'
import { ListaDeChips } from './ListaDeChips'
import { horasDeTurno, publicarOfertaConFoto, validarFoto, validarOferta } from './validaciones'

type Oferta = components['schemas']['Oferta']
type Categoria = components['schemas']['Categoria']

const TRAZO_CAMARA =
  'M4 8H20V19H4ZM9 8L10 5H14L15 8M12 10A3.5 3.5 0 1 0 12 17A3.5 3.5 0 0 0 12 10'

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

export function FormularioCrearTrabajo({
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
  vistaPreviaFoto,
  nombreFoto,
  categorias,
  error,
  enviando,
  bloqueado,
  alCambiarTitulo,
  alCambiarDescripcion,
  alCambiarCategoria,
  alCambiarHabilidades,
  alCambiarTipoTurno,
  alCambiarDia,
  alCambiarFecha,
  alCambiarDesde,
  alCambiarHasta,
  alCambiarPago,
  alCambiarFormaPago,
  alCambiarFoto,
  alEnviar,
}: {
  titulo: string
  descripcion: string
  categoria: Categoria
  habilidades: string[]
  tipoTurno: 'SEMANAL' | 'UNICO'
  dia: Dia
  fecha: string
  desde: string
  hasta: string
  pagoPorDia: string
  formaDePago: 'EFECTIVO' | 'TRANSFERENCIA'
  vistaPreviaFoto: string | null
  nombreFoto: string | null
  categorias: { codigo: Categoria; nombre: string }[]
  error: EstadoError
  enviando: boolean
  bloqueado: boolean
  alCambiarTitulo: (valor: string) => void
  alCambiarDescripcion: (valor: string) => void
  alCambiarCategoria: (valor: Categoria) => void
  alCambiarHabilidades: (valor: string[]) => void
  alCambiarTipoTurno: (valor: 'SEMANAL' | 'UNICO') => void
  alCambiarDia: (valor: Dia) => void
  alCambiarFecha: (valor: string) => void
  alCambiarDesde: (valor: string) => void
  alCambiarHasta: (valor: string) => void
  alCambiarPago: (valor: string) => void
  alCambiarFormaPago: (valor: 'EFECTIVO' | 'TRANSFERENCIA') => void
  alCambiarFoto: (archivo: File | null) => void
  alEnviar: (evento: FormEvent) => void
}) {
  const idDescripcion = useId()
  const idCategoria = useId()
  const idTipoTurno = useId()
  const idDia = useId()
  const idFoto = useId()

  const textoPagoNormalizado = pagoPorDia.trim().replace(',', '.')
  const pagoNum = Number(textoPagoNormalizado)
  const horas = horasDeTurno(desde, hasta)
  const pagoValido =
    /^\d+(\.\d{1,2})?$/.test(textoPagoNormalizado) &&
    Number.isFinite(pagoNum) &&
    pagoNum >= 1 &&
    pagoNum <= 500
  const textoPorHora =
    pagoValido && horas ? `${formatearDinero(Math.round((pagoNum / horas) * 100) / 100)} la hora` : null
  const textoTotal = pagoValido
    ? tipoTurno === 'SEMANAL'
      ? `y ${formatearDinero(Math.round(pagoNum * 4 * 100) / 100)} al mes.`
      : 'por un solo día.'
    : null

  const errorTurnoGeneral =
    !error.campos['turno.fecha'] && !error.campos['turno.desde'] && !error.campos['turno.hasta']
      ? error.campos.turno
      : undefined

  return (
    <form onSubmit={alEnviar} noValidate>
      {error.general && (
        <div className="aviso-error" role="alert">
          <p>{error.general}</p>
        </div>
      )}

      <div className="emp-crear-grid">
        <div className="emp-crear-col">
          <Campo
            etiqueta="Título"
            placeholder="Ejemplo: Soporte técnico en una librería"
            value={titulo}
            maxLength={80}
            error={error.campos.titulo}
            onChange={(evento) => alCambiarTitulo(evento.target.value)}
            required
          />

          <div className="campo">
            <label htmlFor={idDescripcion}>Descripción</label>
            <textarea
              id={idDescripcion}
              placeholder="Cuenta qué tareas necesitas y en qué horario."
              value={descripcion}
              maxLength={500}
              aria-invalid={error.campos.descripcion ? true : undefined}
              aria-describedby={error.campos.descripcion ? `${idDescripcion}-error` : undefined}
              onChange={(evento) => alCambiarDescripcion(evento.target.value)}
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
              onChange={(evento) => alCambiarCategoria(evento.target.value as Categoria)}
            >
              {categorias.map((cat) => (
                <option key={cat.codigo} value={cat.codigo}>
                  {cat.nombre}
                </option>
              ))}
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
            onChange={alCambiarHabilidades}
            minimo={1}
            maximo={5}
            error={error.campos.habilidades}
          />
        </div>

        <div className="emp-crear-col">
          <div className="emp-foto-selector" data-invalido={error.campos.foto ? 'true' : undefined}>
            <input
              id={idFoto}
              type="file"
              accept="image/jpeg,image/png"
              aria-label="Subir imagen de la oferta (opcional, JPG o PNG hasta 5 MB)"
              aria-invalid={error.campos.foto ? true : undefined}
              aria-describedby={error.campos.foto ? `${idFoto}-error` : undefined}
              onChange={(evento) => alCambiarFoto(evento.target.files?.[0] ?? null)}
            />
            {vistaPreviaFoto ? (
              <img className="emp-foto-preview" src={vistaPreviaFoto} alt={nombreFoto ?? 'Vista previa'} />
            ) : (
              <div className="emp-foto-vacio">
                <Icono trazo={TRAZO_CAMARA} />
                <span>Subir imagen</span>
                <small className="empleador-dato">Opcional · JPG o PNG hasta 5 MB</small>
              </div>
            )}
          </div>
          {nombreFoto && <p className="empleador-dato">Archivo: {nombreFoto}</p>}
          {error.campos.foto && (
            <p id={`${idFoto}-error`} className="campo-error" role="alert">
              {error.campos.foto}
            </p>
          )}

          <div className="emp-resumen-turno">
            <p>Horario del trabajo</p>
            <div className="campos-en-fila">
              <div className="campo">
                <label htmlFor={idTipoTurno}>Frecuencia</label>
                <select
                  id={idTipoTurno}
                  value={tipoTurno}
                  onChange={(evento) => alCambiarTipoTurno(evento.target.value as 'SEMANAL' | 'UNICO')}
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
                    onChange={(evento) => alCambiarDia(evento.target.value as Dia)}
                  >
                    {DIAS.map((item) => (
                      <option key={item} value={item}>
                        {nombreDeDia(item)}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <Campo
                  etiqueta="Fecha"
                  type="date"
                  value={fecha}
                  error={error.campos['turno.fecha']}
                  onChange={(evento) => alCambiarFecha(evento.target.value)}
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
                onChange={(evento) => alCambiarDesde(evento.target.value)}
                required
              />
              <Campo
                etiqueta="Hasta"
                type="time"
                value={hasta}
                error={error.campos['turno.hasta']}
                onChange={(evento) => alCambiarHasta(evento.target.value)}
                required
              />
            </div>
            {errorTurnoGeneral && (
              <p className="campo-error" role="alert">
                {errorTurnoGeneral}
              </p>
            )}
          </div>

          <div className="empleador-grupo-campos">
            <div className="emp-pago-fila">
              <Campo
                etiqueta="¿Cuánto pagas por día?"
                type="number"
                step="0.01"
                min={1}
                max={500}
                value={pagoPorDia}
                error={error.campos.pagoPorDia}
                onChange={(evento) => alCambiarPago(evento.target.value)}
                required
              />
              <div className="chips" role="group" aria-label="Forma de pago">
                <button
                  type="button"
                  className="chip"
                  aria-pressed={formaDePago === 'TRANSFERENCIA'}
                  onClick={() => alCambiarFormaPago('TRANSFERENCIA')}
                >
                  Transferencia
                </button>
                <button
                  type="button"
                  className="chip"
                  aria-pressed={formaDePago === 'EFECTIVO'}
                  onClick={() => alCambiarFormaPago('EFECTIVO')}
                >
                  Efectivo
                </button>
              </div>
            </div>
            {pagoValido && (
              <p className="emp-pago-calculado" aria-live="polite">
                {textoPorHora ? `Son ${textoPorHora} ` : 'Pago '}
                {textoTotal}
              </p>
            )}
          </div>

          <Boton type="submit" disabled={enviando || bloqueado}>
            {enviando ? 'Publicando...' : 'Publicar oferta'}
          </Boton>
        </div>
      </div>
    </form>
  )
}

export function ModalCrearTrabajo({
  alCerrar,
  alPublicar,
}: {
  alCerrar: () => void
  alPublicar: (oferta: Oferta, mensaje: string) => void
}) {
  const dialogo = useRef<HTMLDialogElement>(null)
  const { carga, reintentar: reintentarCatalogos } = useCatalogos()
  const catalogos = carga.estado === 'listo' ? carga.catalogos : undefined

  const [titulo, setTitulo] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [categoria, setCategoria] = useState<Categoria>('SOPORTE_TECNICO')
  const [habilidades, setHabilidades] = useState<string[]>([])
  const [tipoTurno, setTipoTurno] = useState<'SEMANAL' | 'UNICO'>('SEMANAL')
  const [dia, setDia] = useState<Dia>('VIERNES')
  const [fecha, setFecha] = useState('')
  const [desde, setDesde] = useState('15:00')
  const [hasta, setHasta] = useState('18:00')
  const [pagoPorDia, setPagoPorDia] = useState('15')
  const [formaDePago, setFormaDePago] = useState<'EFECTIVO' | 'TRANSFERENCIA'>('TRANSFERENCIA')
  const [foto, setFoto] = useState<File | null>(null)
  const [vistaPreviaFoto, setVistaPreviaFoto] = useState<string | null>(null)
  const [error, setError] = useState<EstadoError>({ campos: {} })
  const [enviando, setEnviando] = useState(false)
  const [ofertaPendienteFoto, setOfertaPendienteFoto] = useState<Oferta | null>(null)
  const [errorFoto, setErrorFoto] = useState<string | undefined>(undefined)

  useEffect(() => {
    const el = dialogo.current
    if (el && typeof el.showModal === 'function' && !el.open) el.showModal()
  }, [])

  useEffect(() => {
    if (!foto || typeof URL.createObjectURL !== 'function') {
      setVistaPreviaFoto(null)
      return
    }
    const url = URL.createObjectURL(foto)
    setVistaPreviaFoto(url)
    return () => URL.revokeObjectURL(url)
  }, [foto])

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
      requestAnimationFrame(() => {
        dialogo.current?.querySelector('.aviso-error')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        })
      })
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

      if (!resultado.fotoSubida) {
        setOfertaPendienteFoto(resultado.oferta)
        setErrorFoto(extraerError(resultado.errorFoto, 'No pudimos subir la foto.').general)
        return
      }

      alPublicar(resultado.oferta, `Oferta "${resultado.oferta.titulo}" publicada.`)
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
      alPublicar(resultado.oferta, `Oferta "${resultado.oferta.titulo}" publicada con su foto.`)
    } finally {
      setEnviando(false)
    }
  }

  function continuarSinFoto() {
    if (!ofertaPendienteFoto) return
    alPublicar(ofertaPendienteFoto, `Oferta "${ofertaPendienteFoto.titulo}" publicada sin foto.`)
  }

  const categorias = catalogos
    ? catalogos.categorias
    : [{ codigo: categoria, nombre: nombreDeCategoria(categoria) }]

  return (
    <dialog
      ref={dialogo}
      className="vista-rapida-dialogo emp-dialogo-ancho"
      aria-label="¿Qué necesitas?"
      onClose={() => {
        if (ofertaPendienteFoto) {
          alPublicar(ofertaPendienteFoto, `Oferta "${ofertaPendienteFoto.titulo}" publicada sin foto.`)
          return
        }
        alCerrar()
      }}
      onClick={(evento) => {
        if (evento.target === dialogo.current && !enviando) dialogo.current?.close()
      }}
    >
      <div className="vista-rapida">
        <div className="emp-modal-cabecera">
          <h2>¿Qué necesitas?</h2>
          <button
            type="button"
            className="emp-boton-cerrar"
            aria-label="Cerrar"
            onClick={() => dialogo.current?.close()}
            disabled={enviando}
          >
            ×
          </button>
        </div>

        {carga.estado === 'error' && (
          <ErrorConReintentar mensaje={carga.mensaje} alReintentar={reintentarCatalogos} />
        )}

        {ofertaPendienteFoto ? (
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
        ) : (
          <FormularioCrearTrabajo
            titulo={titulo}
            descripcion={descripcion}
            categoria={categoria}
            habilidades={habilidades}
            tipoTurno={tipoTurno}
            dia={dia}
            fecha={fecha}
            desde={desde}
            hasta={hasta}
            pagoPorDia={pagoPorDia}
            formaDePago={formaDePago}
            vistaPreviaFoto={vistaPreviaFoto}
            nombreFoto={foto?.name ?? null}
            categorias={categorias}
            error={error}
            enviando={enviando}
            bloqueado={false}
            alCambiarTitulo={setTitulo}
            alCambiarDescripcion={setDescripcion}
            alCambiarCategoria={setCategoria}
            alCambiarHabilidades={setHabilidades}
            alCambiarTipoTurno={setTipoTurno}
            alCambiarDia={setDia}
            alCambiarFecha={setFecha}
            alCambiarDesde={setDesde}
            alCambiarHasta={setHasta}
            alCambiarPago={setPagoPorDia}
            alCambiarFormaPago={setFormaDePago}
            alCambiarFoto={setFoto}
            alEnviar={(evento) => void publicar(evento)}
          />
        )}
      </div>
    </dialog>
  )
}