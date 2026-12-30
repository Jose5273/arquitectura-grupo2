import type { components } from '../../api/tipos'
import { Tarjeta } from '../../componentes/Tarjeta'
import { Vacio } from './estados'
import { TarjetaDeTrabajo } from './TarjetaDeTrabajo'

type Esquemas = components['schemas']
type Pagina = Esquemas['PaginaDeRecomendaciones']
type Catalogos = Esquemas['Catalogos']
type Recomendacion = Esquemas['Recomendacion']

/** La lista, tal cual llegó del servidor: sin reordenar ni recalcular nada. */
export function ListaDeTrabajos({
  pagina,
  catalogos,
  alVistaRapida,
  alCambiarGuardado,
  textoVacio,
}: {
  pagina: Pagina
  catalogos: Catalogos | null
  alVistaRapida?: (recomendacion: Recomendacion) => void
  alCambiarGuardado?: (ofertaId: number, guardada: boolean) => void
  textoVacio?: string
}) {
  if (pagina.elementos.length === 0) {
    return (
      <Tarjeta>
        <Vacio>{textoVacio ?? 'No hay trabajos con estos filtros. Prueba quitando alguno.'}</Vacio>
      </Tarjeta>
    )
  }
  const kmDe = (barrio: string) => catalogos?.barrios.find((uno) => uno.nombre === barrio)?.kmDesdeUce
  return (
    <div className="lista-trabajos">
      {pagina.elementos.map((recomendacion) => (
        <TarjetaDeTrabajo
          key={recomendacion.oferta.id}
          recomendacion={recomendacion}
          kmDesdeUce={kmDe(recomendacion.oferta.barrio)}
          alVistaRapida={alVistaRapida}
          alCambiarGuardado={alCambiarGuardado}
        />
      ))}
    </div>
  )
}
