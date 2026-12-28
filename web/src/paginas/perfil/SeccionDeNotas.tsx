import type { components } from '../../api/tipos'
import { Etiqueta } from '../../componentes/Etiqueta'
import { Tarjeta } from '../../componentes/Tarjeta'
import { formatearFecha, formatearNota } from '../../utilidades/formatos'
import { nombreDeEtiqueta } from '../empleador/etiquetas'
import { Cargando, ErrorConReintentar, Vacio } from '../trabajos/estados'

type Esquemas = components['schemas']
type Calificacion = Esquemas['Calificacion']
type Nota = Esquemas['Nota']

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

export function TarjetaDeResena({ calificacion }: { calificacion: Calificacion }) {
  const fecha = calificacion.enviadaEn.slice(0, 10)
  return (
    <li className="resena">
      <div className="resena-nota">
        <ArcosDeNota valor={calificacion.nota} />
        <strong>{calificacion.nota} de 5</strong>
      </div>
      {calificacion.comentario && (
        <p className="resena-comentario">«{calificacion.comentario}»</p>
      )}
      {calificacion.etiquetas && calificacion.etiquetas.length > 0 && (
        <ul className="lista-etiquetas">
          {calificacion.etiquetas.map((etiqueta) => (
            <li key={etiqueta}>
              <Etiqueta tono="arena">{nombreDeEtiqueta(etiqueta)}</Etiqueta>
            </li>
          ))}
        </ul>
      )}
      <p className="resena-meta">
        {calificacion.autor} · {calificacion.tituloDelTrabajo} · {formatearFecha(fecha)}
      </p>
    </li>
  )
}

interface Props {
  nota: Nota | null
  calificaciones: Calificacion[] | null
  cargando: boolean
  error: string | null
  alReintentar: () => void
}

export function SeccionDeNotas({ nota, calificaciones, cargando, error, alReintentar }: Props) {
  return (
    <section className="perfil-seccion" aria-label="Mis notas">
      <h2>Mis notas</h2>
      {nota && (
        <Tarjeta className="nota-resumen">
          {nota.promedio !== null && <ArcosDeNota valor={nota.promedio} />}
          <p className="nota-resumen-texto">
            <strong>{formatearNota(nota)}</strong>
            {nota.promedio !== null &&
              ` · ${nota.cantidad} ${nota.cantidad === 1 ? 'nota' : 'notas'}`}
          </p>
        </Tarjeta>
      )}
      {cargando && <Cargando texto="Cargando tus notas…" />}
      {error && <ErrorConReintentar mensaje={error} alReintentar={alReintentar} />}
      {!cargando && !error && calificaciones && calificaciones.length === 0 && (
        <Tarjeta>
          <Vacio>
            Todavía no tienes notas visibles. Aparecen cuando tú y el negocio se califican.
          </Vacio>
        </Tarjeta>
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
