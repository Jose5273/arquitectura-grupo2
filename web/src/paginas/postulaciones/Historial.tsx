import { useEffect, useRef, useState } from 'react'
import { pedir } from '../../api/cliente'
import type { components } from '../../api/tipos'
import { formatearDinero, formatearPago, formatearTurno, textoDeError } from '../../utilidades/formatos'
import { DibujoDeCategoria } from '../trabajos/TarjetaDeTrabajo'
import { AccionDeCalificar } from './AccionDeCalificar'
import { Cargando, ErrorConReintentar, Vacio } from '../trabajos/estados'

type Esquemas = components['schemas']
type Trabajo = Esquemas['Trabajo']

/** En un día ya terminado se muestra lo ganado; en uno fijo el contrato no da el total. */
export const pagoDelHistorial = (oferta: Esquemas['Oferta']) =>
  oferta.pagoMensualEstimado === null
    ? `${formatearDinero(oferta.pagoPorDia)} ganados`
    : formatearPago(oferta)

export function VistaDeHistorial({ trabajos }: { trabajos: Trabajo[] }) {
  return (
    <div className="lista-trabajos">
      {trabajos.map((trabajo) => (
        <article key={trabajo.id} className="tarjeta tarjeta-trabajo trabajo-historial">
          <DibujoDeCategoria categoria={trabajo.oferta.categoria} />
          <h2>{trabajo.oferta.titulo}</h2>
          <p>{trabajo.oferta.nombreNegocio}</p>
          <p>{formatearTurno(trabajo.oferta.turno)}</p>
          <p>{trabajo.oferta.barrio}</p>
          <p className="pago-ganados">{pagoDelHistorial(trabajo.oferta)}</p>
          <AccionDeCalificar trabajo={trabajo} variante="primario" />
        </article>
      ))}
    </div>
  )
}

/** Historial: trabajos terminados. */
export function Historial() {
  const [trabajos, setTrabajos] = useState<Trabajo[] | null>(null)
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
        if (mia === secuencia.current) setTrabajos(lista)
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
      <h1>Historial</h1>
      {cargando ? (
        <Cargando texto="Cargando tu historial…" />
      ) : error ? (
        <ErrorConReintentar mensaje={error} alReintentar={reintentar} />
      ) : lista.length === 0 ? (
        <Vacio>Aún no tienes trabajos terminados. Cuando termines uno, aparecerá aquí.</Vacio>
      ) : (
        <VistaDeHistorial trabajos={lista} />
      )}
    </div>
  )
}
