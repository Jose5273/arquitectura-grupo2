import { useEffect, useState, type FormEvent } from 'react'
import { pedir } from '../../api/cliente'
import { leerSesion } from '../../api/sesion'
import type { components } from '../../api/tipos'
import { useCatalogos } from '../../hooks/useCatalogos'
import { extraerError } from './erroresFormulario'

type Estilo = components['schemas']['Estilo']
type Promesa = components['schemas']['Promesa']
type Calificacion = components['schemas']['Calificacion']

const ESTILOS: Estilo[] = [
  'EXPLICA_AL_INICIO',
  'DEJA_DESCUBRIR',
  'CON_MOVIMIENTO',
  'TRANQUILO',
  'BUSCA_EXPERIENCIA',
  'ENSENA_DESDE_CERO',
  'HORARIO_CONVERSABLE',
  'HORARIO_FIJO',
  'EN_EQUIPO',
  'A_TU_RITMO',
]

const PROMESAS: Promesa[] = ['FALTAR_EN_EXAMENES', 'DA_ALMUERZO', 'PAGA_EL_MISMO_DIA']

export function NegocioEmpleador() {
  const { carga } = useCatalogos()
  const catalogos = carga.estado === 'listo' ? carga.catalogos : undefined
  const sesion = leerSesion()

  const [nombreNegocio, setNombreNegocio] = useState('')
  const [tipo, setTipo] = useState('Librería')
  const [barrio, setBarrio] = useState('La Floresta')
  const [direccion, setDireccion] = useState('')
  const [buscaAyudaEn, setBuscaAyudaEn] = useState('')
  const [estilos, setEstilos] = useState<Estilo[]>([])
  const [promesas, setPromesas] = useState<Promesa[]>([])
  const [calificaciones, setCalificaciones] = useState<Calificacion[]>([])
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void (async () => {
      try {
        const miNegocio = await pedir('get', '/negocios/yo')
        if (miNegocio.negocio) {
          setNombreNegocio(miNegocio.negocio.nombreNegocio)
          setTipo(miNegocio.negocio.tipo)
          setBarrio(miNegocio.negocio.barrio)
          setBuscaAyudaEn(miNegocio.negocio.buscaAyudaEn.join(', '))
          setEstilos(miNegocio.negocio.estilos)
          setPromesas(miNegocio.negocio.promesas)
        }
        if (miNegocio.direccion) setDireccion(miNegocio.direccion)

        if (sesion?.cuenta.id) {
          const notas = await pedir('get', '/calificaciones', {
            consulta: { cuentaId: sesion.cuenta.id },
          })
          setCalificaciones(notas)
        }
      } catch (err) {
        setError(extraerError(err, 'No pudimos cargar los datos del negocio.').general ?? null)
      }
    })()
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

  async function guardar(evento: FormEvent) {
    evento.preventDefault()
    setError(null)
    setMensaje('')
    try {
      const actualizado = await pedir('put', '/negocios/yo', {
        cuerpo: {
          nombreNegocio: nombreNegocio.trim(),
          tipo,
          barrio,
          direccion: direccion.trim(),
          buscaAyudaEn: buscaAyudaEn
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          estilos,
          promesas,
        },
      })
      if (actualizado.direccion) setDireccion(actualizado.direccion)
      setMensaje('Datos del negocio guardados.')
    } catch (err) {
      setError(extraerError(err, 'No se pudo guardar el negocio.').general ?? null)
    }
  }

  return (
    <section className="contenedor-pagina">
      <h1>Mi negocio</h1>
      {mensaje && <p role="status">{mensaje}</p>}
      {error && <p role="alert">{error}</p>}

      <form onSubmit={guardar} className="tarjeta">
        <label>
          Nombre del negocio
          <input value={nombreNegocio} onChange={(e) => setNombreNegocio(e.target.value)} required />
        </label>
        <label>
          Tipo de negocio
          <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
            {(catalogos?.tiposDeNegocio ?? ['Librería', 'Cafetería']).map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <label>
          Barrio
          <select value={barrio} onChange={(e) => setBarrio(e.target.value)}>
            {(catalogos?.barrios ?? []).map((b) => (
              <option key={b.nombre} value={b.nombre}>
                {b.nombre}
              </option>
            ))}
          </select>
        </label>
        <label>
          Dirección exacta (privada)
          <input value={direccion} onChange={(e) => setDireccion(e.target.value)} required />
        </label>
        <label>
          Busca ayuda en (separadas por coma)
          <input value={buscaAyudaEn} onChange={(e) => setBuscaAyudaEn(e.target.value)} />
        </label>
        <fieldset>
          <legend>Estilos</legend>
          {ESTILOS.map((estilo) => (
            <label key={estilo}>
              <input
                type="checkbox"
                checked={estilos.includes(estilo)}
                onChange={() => alternarEstilo(estilo)}
              />
              {estilo}
            </label>
          ))}
        </fieldset>
        <fieldset>
          <legend>Promesas</legend>
          {PROMESAS.map((promesa) => (
            <label key={promesa}>
              <input
                type="checkbox"
                checked={promesas.includes(promesa)}
                onChange={() => alternarPromesa(promesa)}
              />
              {promesa}
            </label>
          ))}
        </fieldset>
        <button type="submit">Guardar negocio</button>
      </form>

      <h2>Calificaciones recibidas</h2>
      {calificaciones.length === 0 ? (
        <p>Todavía no tienes calificaciones visibles.</p>
      ) : (
        <ul>
          {calificaciones.map((cal, idx) => (
            <li key={`${cal.enviadaEn}-${idx}`}>
              <strong>{cal.nota}</strong> — {cal.tituloDelTrabajo} ({cal.autor})
              {cal.comentario ? `: ${cal.comentario}` : ''}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
