import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { pedir } from '../../api/cliente'
import type { components } from '../../api/tipos'
import { useCatalogos } from '../../hooks/useCatalogos'
import { extraerError, type EstadoError } from './erroresFormulario'

type Oferta = components['schemas']['Oferta']
type Categoria = components['schemas']['Categoria']
type Dia = components['schemas']['Dia']

const DIAS: Dia[] = ['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO', 'DOMINGO']

export function InicioEmpleador() {
  const { carga } = useCatalogos(); const catalogos = carga.estado === 'listo' ? carga.catalogos : undefined
  const [ofertas, setOfertas] = useState<Oferta[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<EstadoError>({ campos: {} })
  const [mensaje, setMensaje] = useState('')

  const [titulo, setTitulo] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [categoria, setCategoria] = useState<Categoria>('SOPORTE_TECNICO')
  const [habilidadesTexto, setHabilidadesTexto] = useState('')
  const [tipoTurno, setTipoTurno] = useState<'SEMANAL' | 'UNICO'>('SEMANAL')
  const [dia, setDia] = useState<Dia>('LUNES')
  const [fecha, setFecha] = useState('')
  const [desde, setDesde] = useState('14:00')
  const [hasta, setHasta] = useState('16:00')
  const [pagoPorDia, setPagoPorDia] = useState('15')
  const [formaDePago, setFormaDePago] = useState<'EFECTIVO' | 'TRANSFERENCIA'>('EFECTIVO')
  const [foto, setFoto] = useState<File | null>(null)
  const [enviando, setEnviando] = useState(false)

  async function cargarOfertas() {
    setCargando(true)
    try {
      const pagina = await pedir('get', '/ofertas/mias', { consulta: { pagina: 0, tamano: 20 } })
      setOfertas(pagina.elementos)
    } catch (err) {
      setError(extraerError(err, 'No pudimos cargar tus ofertas.'))
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    void cargarOfertas()
  }, [])

  async function publicar(evento: FormEvent) {
    evento.preventDefault()
    setEnviando(true)
    setMensaje('')
    setError({ campos: {} })
    try {
      const turno =
        tipoTurno === 'SEMANAL'
          ? { tipo: 'SEMANAL' as const, dia, desde, hasta }
          : { tipo: 'UNICO' as const, fecha, desde, hasta }

      const creada = await pedir('post', '/ofertas', {
        cuerpo: {
          titulo: titulo.trim(),
          descripcion: descripcion.trim(),
          categoria,
          habilidades: habilidadesTexto
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          turno,
          pagoPorDia: Number(pagoPorDia),
          formaDePago,
        },
      })

      if (foto) {
        const formData = new FormData()
        formData.append('foto', foto)
        await pedir('put', '/ofertas/{ofertaId}/foto', {
          ruta: { ofertaId: creada.id },
          cuerpo: formData,
        })
      }

      setTitulo('')
      setDescripcion('')
      setHabilidadesTexto('')
      setFoto(null)
      setMensaje(`Oferta "${creada.titulo}" publicada.`)
      await cargarOfertas()
    } catch (err) {
      setError(extraerError(err, 'Revisa los datos de la oferta.'))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="contenedor-pagina">
      <h1>Inicio del empleador</h1>
      {mensaje && <p role="status">{mensaje}</p>}
      {error.general && <p role="alert">{error.general}</p>}

      <form onSubmit={publicar} className="tarjeta">
        <h2>Publicar trabajo</h2>
        <label>
          Título
          <input value={titulo} onChange={(e) => setTitulo(e.target.value)} required />
          {error.campos.titulo && <small>{error.campos.titulo}</small>}
        </label>
        <label>
          Descripción
          <textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} required />
          {error.campos.descripcion && <small>{error.campos.descripcion}</small>}
        </label>
        <label>
          Categoría
          <select value={categoria} onChange={(e) => setCategoria(e.target.value as Categoria)}>
            {(catalogos?.categorias ?? []).map((cat) => (
              <option key={cat.codigo} value={cat.codigo}>
                {cat.nombre}
              </option>
            ))}
          </select>
        </label>
        <label>
          Habilidades (separadas por coma)
          <input
            value={habilidadesTexto}
            onChange={(e) => setHabilidadesTexto(e.target.value)}
            placeholder="Computadoras, Excel"
          />
        </label>
        <label>
          Tipo de turno
          <select
            value={tipoTurno}
            onChange={(e) => setTipoTurno(e.target.value as 'SEMANAL' | 'UNICO')}
          >
            <option value="SEMANAL">Semanal</option>
            <option value="UNICO">Un solo día</option>
          </select>
        </label>
        {tipoTurno === 'SEMANAL' ? (
          <label>
            Día
            <select value={dia} onChange={(e) => setDia(e.target.value as Dia)}>
              {DIAS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <label>
            Fecha
            <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} required />
          </label>
        )}
        <label>
          Desde
          <input type="time" value={desde} onChange={(e) => setDesde(e.target.value)} required />
        </label>
        <label>
          Hasta
          <input type="time" value={hasta} onChange={(e) => setHasta(e.target.value)} required />
        </label>
        <label>
          Pago por día (USD)
          <input
            type="number"
            step="0.01"
            min="0.01"
            value={pagoPorDia}
            onChange={(e) => setPagoPorDia(e.target.value)}
            required
          />
        </label>
        <label>
          Forma de pago
          <select
            value={formaDePago}
            onChange={(e) => setFormaDePago(e.target.value as 'EFECTIVO' | 'TRANSFERENCIA')}
          >
            <option value="EFECTIVO">Efectivo</option>
            <option value="TRANSFERENCIA">Transferencia</option>
          </select>
        </label>
        <label>
          Foto de la oferta (opcional, JPG/PNG)
          <input
            type="file"
            accept="image/jpeg,image/png"
            onChange={(e) => setFoto(e.target.files?.[0] ?? null)}
          />
        </label>
        <button type="submit" disabled={enviando}>
          {enviando ? 'Publicando...' : 'Publicar oferta'}
        </button>
      </form>

      <h2>Mis ofertas</h2>
      {cargando ? (
        <p>Cargando ofertas...</p>
      ) : ofertas.length === 0 ? (
        <p>Todavía no has publicado ofertas.</p>
      ) : (
        <ul>
          {ofertas.map((oferta) => (
            <li key={oferta.id}>
              <strong>{oferta.titulo}</strong> — {oferta.estado} — {oferta.barrio}
              <Link to={`/postulantes?ofertaId=${oferta.id}`}>Ver postulantes</Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

