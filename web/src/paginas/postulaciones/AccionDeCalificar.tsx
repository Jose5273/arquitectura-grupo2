import { Link } from 'react-router'
import type { components } from '../../api/tipos'

type Trabajo = components['schemas']['Trabajo']

/** Por qué no se puede calificar ahora: `puedoCalificar` lo decide el servidor. */
export function motivoSinCalificar({ estado, oferta }: Trabajo) {
  const esFijo = oferta.turno.tipo === 'SEMANAL'
  if (estado === 'POR_EMPEZAR') return `Podrás calificar cuando ${esFijo ? 'empiece' : 'termine'}.`
  return esFijo && estado === 'EN_CURSO' ? 'Ya calificaste este mes.' : 'Ya calificaste este trabajo.'
}

export function AccionDeCalificar({
  trabajo,
  variante = 'borde',
}: {
  trabajo: Trabajo
  variante?: 'borde' | 'primario'
}) {
  if (!trabajo.puedoCalificar) return <p>{motivoSinCalificar(trabajo)}</p>
  return (
    <Link
      to={`/trabajos/${trabajo.id}/calificar`}
      className={`boton boton-${variante} boton-chico`}
    >
      Calificar trabajo
    </Link>
  )
}
