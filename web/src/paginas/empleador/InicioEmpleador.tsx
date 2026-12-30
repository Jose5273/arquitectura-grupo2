import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { direccionDeFoto } from '../../api/arquitecturas'
import { pedir } from '../../api/cliente'
import { leerSesion } from '../../api/sesion'
import type { components } from '../../api/tipos'
import { Etiqueta } from '../../componentes/Etiqueta'
import { Icono } from '../../componentes/Icono'
import { Tarjeta } from '../../componentes/Tarjeta'
import { formatearPago, formatearTurno } from '../../utilidades/formatos'
import { Cargando, ErrorConReintentar, Vacio } from '../trabajos/estados'
import { DibujoDeCategoria } from '../trabajos/TarjetaDeTrabajo'
import { AvatarPersona } from './AvatarPersona'
import { extraerError } from './erroresFormulario'
import {
  nombreDeCategoria,
  nombreDeEstadoDeOferta,
  nombreDePago,
  primerNombre,
} from './etiquetas'
import { ModalCrearTrabajo } from './ModalCrearTrabajo'

export { AvisoFotoPendiente } from './ModalCrearTrabajo'

type Oferta = components['schemas']['Oferta']
type Trabajo = components['schemas']['Trabajo']

const TRAZO_PUBLICAR = 'M12 5V19M5 12H19'

export function ListaDeOfertas({
  ofertas,
  conteosPostulantes,
}: {
  ofertas: Oferta[]
  conteosPostulantes?: Record<number, number>
}) {
  if (ofertas.length === 0) return <Vacio>Todavía no has publicado ofertas.</Vacio>

  return (
    <ul className="empleador-lista">
      {ofertas.map((oferta) => {
        const cantidad = conteosPostulantes?.[oferta.id]
        const textoPostulantes =
          cantidad === undefined
            ? null
            : cantidad === 0
              ? 'Aún sin postulantes'
              : cantidad === 1
                ? 'Postuló 1 persona'
                : `Postularon ${cantidad} personas`

        return (
          <li key={oferta.id}>
            <Tarjeta className="emp-historial-fila">
              <div className="emp-historial-info">
                <div className="emp-miniatura">
                  {oferta.fotoUrl ? (
                    <img src={direccionDeFoto(oferta.fotoUrl)} alt={oferta.titulo} />
                  ) : (
                    <DibujoDeCategoria categoria={oferta.categoria} />
                  )}
                </div>
                <div className="emp-historial-texto">
                  <h3>{oferta.titulo}</h3>
                  <p className="empleador-dato">
                    {nombreDeCategoria(oferta.categoria)} · {formatearTurno(oferta.turno)}
                  </p>
                  <div className="emp-historial-meta">
                    <span className="empleador-dato">
                      {formatearPago(oferta)} · {nombreDePago(oferta.formaDePago)}
                    </span>
                    <Etiqueta tono={oferta.estado === 'PUBLICADA' ? 'tinta' : 'arena'}>
                      {nombreDeEstadoDeOferta(oferta.estado)}
                    </Etiqueta>
                  </div>
                  {textoPostulantes && <p className="empleador-dato">{textoPostulantes}</p>}
                </div>
              </div>
              <div className="empleador-acciones">
                {oferta.estado === 'PUBLICADA' ? (
                  <Link
                    className="boton boton-primario boton-chico empleador-enlace-boton"
                    to={`/postulantes?ofertaId=${oferta.id}`}
                  >
                    Ver postulantes
                  </Link>
                ) : (
                  <Link
                    className="boton boton-borde boton-chico empleador-enlace-boton"
                    to="/equipo"
                  >
                    Ver mi equipo
                  </Link>
                )}
              </div>
            </Tarjeta>
          </li>
        )
      })}
    </ul>
  )
}

export function InicioEmpleador() {
  const sesion = leerSesion()
  const nombreCorto = sesion ? primerNombre(sesion.cuenta.nombre) : ''

  const [ofertas, setOfertas] = useState<Oferta[]>([])
  const [conteos, setConteos] = useState<Record<number, number>>({})
  const [pendienteCalificar, setPendienteCalificar] = useState<Trabajo | null>(null)
  const [cargando, setCargando] = useState(true)
  const [errorLista, setErrorLista] = useState<string | null>(null)
  const [mensaje, setMensaje] = useState('')
  const [creando, setCreando] = useState(false)

  async function cargarDatos() {
    setCargando(true)
    setErrorLista(null)
    try {
      const [pagina, trabajos] = await Promise.all([
        pedir('get', '/ofertas/mias', { consulta: { pagina: 0, tamano: 20 } }),
        pedir('get', '/trabajos').catch(() => [] as Trabajo[]),
      ])
      setOfertas(pagina.elementos)
      setPendienteCalificar(trabajos.find((item) => item.puedoCalificar) ?? null)

      const publicadas = pagina.elementos.filter((item) => item.estado === 'PUBLICADA')
      if (publicadas.length > 0) {
        const resultados = await Promise.allSettled(
          publicadas.map((item) =>
            pedir('get', '/postulaciones/recibidas', { consulta: { ofertaId: item.id } }),
          ),
        )
        const mapa: Record<number, number> = {}
        resultados.forEach((res, idx) => {
          if (res.status === 'fulfilled') mapa[publicadas[idx].id] = res.value.length
        })
        setConteos(mapa)
      } else {
        setConteos({})
      }
    } catch (err) {
      setErrorLista(extraerError(err, 'No pudimos cargar tus ofertas.').general ?? null)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    void cargarDatos()
  }, [])

  function alPublicar(_oferta: Oferta, aviso: string) {
    setCreando(false)
    setMensaje(aviso)
    void cargarDatos()
  }

  return (
    <div className="empleador-pagina">
      <header className="empleador-encabezado">
        <h1>{nombreCorto ? `¡Qué más, ${nombreCorto}!` : '¡Qué más!'}</h1>
        <p className="ayuda">Publica trabajos para estudiantes de la UCE y revisa tu historial.</p>
      </header>

      {mensaje && (
        <p className="aviso-info" role="status">
          {mensaje}
        </p>
      )}

      {pendienteCalificar && (
        <aside className="emp-banner-calificar" aria-label="Calificación pendiente">
          <AvatarPersona
            fotoUrl={pendienteCalificar.estudiante.fotoUrl}
            nombre={pendienteCalificar.estudiante.nombre}
          />
          <div className="emp-banner-texto">
            <p>
              <strong>¿Cómo trabajó {primerNombre(pendienteCalificar.estudiante.nombre)}?</strong>
            </p>
            <p>{pendienteCalificar.oferta.titulo}</p>
          </div>
          <Link
            className="boton boton-primario boton-chico empleador-enlace-boton"
            to={`/equipo?calificar=${pendienteCalificar.id}`}
          >
            Calificar a {primerNombre(pendienteCalificar.estudiante.nombre)}
          </Link>
        </aside>
      )}

      <div className="emp-inicio-grid">
        <button type="button" className="emp-crear-arco" onClick={() => setCreando(true)}>
          <span className="emp-crear-icono" aria-hidden="true">
            <Icono trazo={TRAZO_PUBLICAR} />
          </span>
          <span className="emp-crear-titulo">Crear trabajo</span>
          <span className="emp-crear-sub">Publica un trabajo o sube una foto</span>
        </button>

        <section className="emp-historial">
          <h2>Historial de trabajo</h2>
          {errorLista && <ErrorConReintentar mensaje={errorLista} alReintentar={() => void cargarDatos()} />}
          {cargando ? (
            <Cargando texto="Cargando tus ofertas..." />
          ) : (
            <ListaDeOfertas ofertas={ofertas} conteosPostulantes={conteos} />
          )}
        </section>
      </div>

      {creando && <ModalCrearTrabajo alCerrar={() => setCreando(false)} alPublicar={alPublicar} />}
    </div>
  )
}