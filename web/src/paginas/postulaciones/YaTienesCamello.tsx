import { useEffect, useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { arquitecturaActual } from '../../api/arquitecturas'
import type { components } from '../../api/tipos'
import { proximaFechaDeTurno } from '../../utilidades/calendario'
import { MESES, nombreDiaDeTurno, partirPago } from '../../utilidades/formatos'
import { mostrarHora } from '../../utilidades/horas'

type Esquemas = components['schemas']
type Trabajo = Esquemas['Trabajo']
type Dia = Esquemas['Dia']
type Turno = Esquemas['Turno']

const DIAS_PLURAL: Record<Dia, string> = {
  LUNES: 'lunes',
  MARTES: 'martes',
  MIERCOLES: 'miércoles',
  JUEVES: 'jueves',
  VIERNES: 'viernes',
  SABADO: 'sábados',
  DOMINGO: 'domingos',
}

const claveVistos = (cuentaId: number) =>
  `camello.aceptadosVistos.${arquitecturaActual().codigo}.${cuentaId}`

/** IDs de trabajos `POR_EMPEZAR` ya vistos en este navegador; un dato dañado se trata como vacío. */
export function leerTrabajosVistos(cuentaId: number): Set<number> {
  try {
    const bruto = localStorage.getItem(claveVistos(cuentaId))
    if (!bruto) return new Set()
    const lista: unknown = JSON.parse(bruto)
    if (!Array.isArray(lista)) return new Set()
    return new Set(lista.filter((item): item is number => Number.isInteger(item)))
  } catch {
    return new Set()
  }
}

export function marcarTrabajoVisto(cuentaId: number, trabajoId: number) {
  const vistos = leerTrabajosVistos(cuentaId)
  vistos.add(trabajoId)
  try {
    localStorage.setItem(claveVistos(cuentaId), JSON.stringify([...vistos]))
  } catch {
    // Si localStorage está lleno o bloqueado, el cierre sigue funcionando sin romper la página.
  }
}

export function primerTrabajoPorVer(
  trabajos: Trabajo[],
  cuentaId: number | undefined,
): Trabajo | null {
  if (!cuentaId) return null
  const vistos = leerTrabajosVistos(cuentaId)
  return (
    trabajos.find((trabajo) => trabajo.estado === 'POR_EMPEZAR' && !vistos.has(trabajo.id)) ?? null
  )
}

function encabezadoDelArco(turno: Turno): string {
  if (turno.tipo === 'SEMANAL') return `Todos los ${DIAS_PLURAL[turno.dia]}`
  const [, mes, dia] = turno.fecha.split('-').map(Number)
  return `${dia} de ${MESES[mes - 1]}`
}

function fraseCuandoEspera(turno: Turno): string {
  return turno.tipo === 'SEMANAL' ? `el ${nombreDiaDeTurno(turno)}` : `el ${encabezadoDelArco(turno)}`
}

/** Aviso a pantalla completa la primera vez que un trabajo aceptado aparece en este navegador. */
export function YaTienesCamello({
  trabajos,
  cuentaId,
}: {
  trabajos: Trabajo[]
  cuentaId: number | undefined
}) {
  const [cerrados, setCerrados] = useState(0)
  const navigate = useNavigate()
  const dialogo = useRef<HTMLDialogElement>(null)
  const tituloId = useId()

  // `cerrados` fuerza recalcular cuando se marca uno como visto para pasar al siguiente.
  const pendiente = cerrados >= 0 ? primerTrabajoPorVer(trabajos, cuentaId) : null

  useEffect(() => {
    const el = dialogo.current
    if (!el) return
    if (pendiente && !el.open) el.showModal()
  }, [pendiente])

  if (!pendiente || !cuentaId) return null

  const { oferta } = pendiente
  const { monto, unidad } = partirPago(oferta)

  const marcarYCerrar = () => {
    marcarTrabajoVisto(cuentaId, pendiente.id)
    setCerrados((n) => n + 1)
  }

  const verEnCalendario = () => {
    const fechaCalendario = proximaFechaDeTurno(oferta.turno)
    marcarTrabajoVisto(cuentaId, pendiente.id)
    dialogo.current?.close()
    navigate('/', { state: { fechaCalendario, marca: Date.now() } })
  }

  return (
    <dialog
      // Una ventana por trabajo: así el cierre de una no marca como vista la siguiente.
      key={pendiente.id}
      ref={dialogo}
      className="ya-tienes-camello-dialogo"
      aria-labelledby={tituloId}
      onClose={marcarYCerrar}
    >
      <div className="ya-tienes-camello">
        <button
          type="button"
          className="ya-tienes-camello-cerrar"
          aria-label="Cerrar"
          autoFocus
          onClick={() => dialogo.current?.close()}
        >
          ×
        </button>

        <div className="ya-tienes-camello-texto">
          <h2 id={tituloId}>¡Ya tienes camello!</h2>
          <p className="ya-tienes-camello-bajada">
            {oferta.nombreNegocio} te espera {fraseCuandoEspera(oferta.turno)}.
          </p>
          <button
            type="button"
            className="ya-tienes-camello-boton"
            onClick={verEnCalendario}
          >
            Verlo en mi calendario
          </button>
        </div>

        <div className="ya-tienes-camello-arco">
          <p className="ya-tienes-camello-cuando">{encabezadoDelArco(oferta.turno)}</p>
          <p className="ya-tienes-camello-hora">
            <strong>{mostrarHora(oferta.turno.desde)}</strong>
            <span>a {mostrarHora(oferta.turno.hasta)}</span>
          </p>
          <p className="ya-tienes-camello-barrio">{oferta.barrio}</p>
          <p className="ya-tienes-camello-pago">
            <strong>{monto}</strong>
            <span>{unidad}</span>
          </p>
        </div>
      </div>
    </dialog>
  )
}
