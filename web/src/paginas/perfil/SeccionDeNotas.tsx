import type { components } from '../../api/tipos'
import { nombreDeEtiqueta } from '../empleador/etiquetas'
import { Cargando, ErrorConReintentar, Vacio } from '../trabajos/estados'

type Esquemas = components['schemas']
type Calificacion = Esquemas['Calificacion']

const TOTAL_ARCOS = 5

/** Cinco arcos pequeños para mostrar una nota del 1 al 5, como en el Figma. */
export function ArcosDeNota({ valor }: { valor: number }) {
  const llenos = Math.max(0, Math.min(TOTAL_ARCOS, Math.round(valor)))
  return (
    <span className="arcos-resena" aria-hidden="true">
      {Array.from({ length: TOTAL_ARCOS }, (_, indice) => (
        <span
          key={indice}
          className={`arco-resena ${indice < llenos ? 'lleno' : ''}`}
        />
      ))}
    </span>
  )
}

function TarjetaDeResena({ calificacion }: { calificacion: Calificacion }) {
  const etiquetas =
    calificacion.etiquetas && calificacion.etiquetas.length > 0
      ? calificacion.etiquetas.map((una) => nombreDeEtiqueta(una)).join(', ')
      : ''
  return (
    <li className="resena">
      <div className="resena-nota">
        <ArcosDeNota valor={calificacion.nota} />
        <strong>{calificacion.nota} de 5</strong>
      </div>
      {calificacion.comentario && (
        <p className="resena-comentario">«{calificacion.comentario}»</p>
      )}
      <p className="resena-meta">
        {etiquetas ? `${calificacion.autor}. ${etiquetas}` : calificacion.autor}
      </p>
    </li>
  )
}

interface Props {
  calificaciones: Calificacion[] | null
  cargando: boolean
  error: string | null
  alReintentar: () => void
}

export function SeccionDeNotas({
  calificaciones,
  cargando,
  error,
  alReintentar,
}: Props) {
  return (
    <section className="perfil-seccion" aria-label="Lo que dicen de mí">
      <h2>Lo que dicen de mí</h2>
      {cargando && <Cargando texto="Cargando tus notas…" />}
      {error && <ErrorConReintentar mensaje={error} alReintentar={alReintentar} />}
      {!cargando && !error && calificaciones && calificaciones.length === 0 && (
        <Vacio>
          Todavía no tienes notas visibles. Aparecen cuando tú y el negocio se califican.
        </Vacio>
      )}
      {!cargando && !error && calificaciones && calificaciones.length > 0 && (
        <ul className="lista-resenas">
          {calificaciones.map((calificacion, indice) => (
            <TarjetaDeResena
              key={`${calificacion.enviadaEn}-${calificacion.autor}-${indice}`}
              calificacion={calificacion}
            />
          ))}
        </ul>
      )}
    </section>
  )
}
