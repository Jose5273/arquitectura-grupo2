import type { components } from '../../api/tipos'
import { Etiqueta } from '../../componentes/Etiqueta'
import { nombreDeEstadoDePostulacion } from '../empleador/etiquetas'

type Esquemas = components['schemas']

const ESTADO_TONO: Record<Esquemas['EstadoDePostulacion'], 'clara' | 'arena' | 'tinta'> = {
  ENVIADA: 'arena',
  ACEPTADA: 'tinta',
  RECHAZADA: 'clara',
}

/** Estado de una postulación: texto y tono únicos para toda la aplicación. */
export function EstadoDePostulacion({ estado }: { estado: Esquemas['EstadoDePostulacion'] }) {
  // «Enviada» es el texto propio del estudiante; los demás salen de etiquetas.
  const texto = estado === 'ENVIADA' ? 'Enviada' : nombreDeEstadoDePostulacion(estado)
  return <Etiqueta tono={ESTADO_TONO[estado]}>{texto}</Etiqueta>
}
