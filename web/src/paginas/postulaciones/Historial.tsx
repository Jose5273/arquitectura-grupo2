import { useEffect, useRef, useState } from 'react'
import { pedir } from '../../api/cliente'
import type { components } from '../../api/tipos'
import {
  MESES,
  formatearTurno,
  partirPago,
  textoDeError,
} from '../../utilidades/formatos'
import { Cargando, ErrorConReintentar, Vacio } from '../trabajos/estados'
import { NotaEnArcos } from '../trabajos/NotaEnArcos'
import { DibujoDeCategoria } from '../trabajos/TarjetaDeTrabajo'
import { AccionDeCalificar } from './AccionDeCalificar'

type Esquemas = components['schemas']
type Trabajo = Esquemas['Trabajo']
type PeriodoCalificado = Esquemas['PeriodoCalificado']

/** En un día ya terminado se muestra lo ganado; en uno fijo el contrato no da el total. */
function partirPagoHistorial(oferta: Esquemas['Oferta']) {
  const { monto, unidad } = partirPago(oferta)
  return { monto, unidad: oferta.turno.tipo === 'UNICO' ? 'ganados' : unidad }
}

/** «12 de diciembre, un solo día» o el turno si es semanal. */
export function fechaDeHistorial(turno: Esquemas['Turno']): string {
  if (turno.tipo === 'SEMANAL') return formatearTurno(turno)
  const [, mes, dia] = turno.fecha.split('-').map(Number)
  return `${dia} de ${MESES[mes - 1]}, un solo día`
}

/** El periodo visible más nuevo donde el negocio ya calificó. */
export function notaDelNegocioEnPeriodos(periodos: PeriodoCalificado[]): number | null {
  const visibles = periodos
    .filter((p) => p.visible && p.delOtro !== null)
    .sort(
      (a, b) =>
        b.periodo.localeCompare(a.periodo) ||
        (b.delOtro?.enviadaEn ?? '').localeCompare(a.delOtro?.enviadaEn ?? ''),
    )
  return visibles[0]?.delOtro?.nota ?? null
}

/** Carga las notas recibidas por trabajo solo para los que ya no se pueden calificar. */
export async function cargarNotasRecibidas(
  trabajos: Trabajo[],
  consultar: (trabajoId: number) => Promise<PeriodoCalificado[]> = (trabajoId) =>
    pedir('get', '/trabajos/{trabajoId}/calificaciones', { ruta: { trabajoId } }),
): Promise<Record<number, number | null>> {
  const pendientes = trabajos.filter((t) => !t.puedoCalificar)
  if (pendientes.length === 0) return {}
  // shortcut: el contrato no incluye las calificaciones en GET /trabajos y se consultan por trabajo cuando ya no se puede calificar.
  const respuestas = await Promise.allSettled(
    pendientes.map(async (trabajo) => {
      const periodos = await consultar(trabajo.id)
      return [trabajo.id, notaDelNegocioEnPeriodos(periodos)] as const
    }),
  )
  const mapa: Record<number, number | null> = {}
  for (const res of respuestas) {
    if (res.status === 'fulfilled') {
      mapa[res.value[0]] = res.value[1]
    }
  }
  return mapa
}

export function VistaDeHistorial({
  trabajos,
  notasPorTrabajo = {},
  alCalificar,
}: {
  trabajos: Trabajo[]
  notasPorTrabajo?: Record<number, number | null>
  alCalificar?: () => void
}) {
  return (
    <div className="lista-trabajos">
      {trabajos.map((trabajo) => {
        const { monto, unidad } = partirPagoHistorial(trabajo.oferta)
        const notaRecibida = notasPorTrabajo[trabajo.id]
        return (
          <article key={trabajo.id} className="tarjeta-trabajo tarjeta-historial">
            <div className="tarjeta-imagen">
              <DibujoDeCategoria categoria={trabajo.oferta.categoria} />
            </div>
            <h2>{trabajo.oferta.titulo}</h2>
            <p className="tarjeta-meta">
              {trabajo.oferta.nombreNegocio}
              <br />
              {fechaDeHistorial(trabajo.oferta.turno)}
            </p>
            <p className="pago-destacado">
              <span className="pago-monto">{monto}</span> <span className="pago-unidad">{unidad}</span>
            </p>
            {trabajo.puedoCalificar ? (
              <AccionDeCalificar trabajo={trabajo} variante="primario" alCalificar={alCalificar} />
            ) : typeof notaRecibida === 'number' ? (
              <div className="historial-califico">
                <NotaEnArcos valor={notaRecibida} />
                <span>Te calificó</span>
              </div>
            ) : (
              <p className="motivo-calificar">Ya calificaste este trabajo.</p>
            )}
          </article>
        )
      })}
    </div>
  )
}

/** Historial: trabajos terminados. */
export function Historial() {
  const [trabajos, setTrabajos] = useState<Trabajo[] | null>(null)
  const [notasPorTrabajo, setNotasPorTrabajo] = useState<Record<number, number | null>>({})
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reintentos, setReintentos] = useState(0)
  const secuencia = useRef(0)

  useEffect(() => {
    const mia = ++secuencia.current
    setCargando(true)
    setError(null)
    pedir('get', '/trabajos', { consulta: { estado: 'TERMINADO' } })
      .then((lista) => {
        if (mia !== secuencia.current) return
        setTrabajos(lista)
        cargarNotasRecibidas(lista).then((mapa) => {
          if (mia === secuencia.current) setNotasPorTrabajo(mapa)
        })
      })
      .catch((fallo: unknown) => {
        if (mia !== secuencia.current) return
        setError(textoDeError(fallo))
      })
      .finally(() => {
        if (mia === secuencia.current) setCargando(false)
      })
  }, [reintentos])

  const reintentar = () => setReintentos((n) => n + 1)
  const lista = trabajos ?? []

  return (
    <div className="historial">
      <h1>Historial de trabajos</h1>
      {cargando ? (
        <Cargando texto="Cargando tu historial…" />
      ) : error ? (
        <ErrorConReintentar mensaje={error} alReintentar={reintentar} />
      ) : lista.length === 0 ? (
        <Vacio>Aún no tienes trabajos terminados. Cuando termines uno, aparecerá aquí.</Vacio>
      ) : (
        <VistaDeHistorial
          trabajos={lista}
          notasPorTrabajo={notasPorTrabajo}
          alCalificar={reintentar}
        />
      )}
    </div>
  )
}
