import { Link } from 'react-router'
import { direccionDeFoto } from '../../api/arquitecturas'
import type { components } from '../../api/tipos'
import { Dibujo, type NombreDeDibujo } from '../../componentes/Dibujo'
import {
  formatearLugar,
  formatearTurno,
  partirPago,
} from '../../utilidades/formatos'

type Esquemas = components['schemas']
type Recomendacion = Esquemas['Recomendacion']
type Categoria = Esquemas['Categoria']

/** Dibujo del Figma por categoría: se usa cuando la oferta no trae foto. */
const DIBUJO_DE_CATEGORIA: Record<Categoria, NombreDeDibujo> = {
  SOPORTE_TECNICO: 'computadora',
  PAGINAS_WEB: 'pagina-web',
  ENSENANZA: 'clase',
  DATOS: 'cuentas',
  FOTO_Y_REDES: 'fotos',
  BIBLIOTECA: 'libros',
  INVENTARIO: 'farmacia',
  AUDIO: 'audio',
  ATENCION_AL_PUBLICO: 'atencion',
}

export function DibujoDeCategoria({
  categoria,
  atenuado,
  acotado,
}: {
  categoria: Categoria
  atenuado?: boolean
  acotado?: boolean
}) {
  return (
    <div
      className={`dibujo-categoria ${atenuado ? 'dibujo-atenuado' : ''} ${acotado ? 'dibujo-acotado' : ''}`}
      aria-hidden="true"
    >
      <Dibujo nombre={DIBUJO_DE_CATEGORIA[categoria]} />
    </div>
  )
}

/** «Cerca de tu casa»: tinta con letra blanca sobre el dibujo o detalle. */
export function CercaDeTuCasa() {
  return <span className="cerca-de-tu-casa">Cerca de tu casa</span>
}

export function FotoOImagen({ recomendacion, acotado }: { recomendacion: Recomendacion; acotado?: boolean }) {
  const { oferta } = recomendacion
  if (oferta.fotoUrl) {
    return <img className="foto-oferta" src={direccionDeFoto(oferta.fotoUrl)} alt="" />
  }
  return (
    <DibujoDeCategoria categoria={oferta.categoria} atenuado={recomendacion.choque !== null} acotado={acotado} />
  )
}

interface Props {
  recomendacion: Recomendacion
  /** Km desde la UCE según `GET /catalogos`; si no llegó, solo se muestra el barrio. */
  kmDesdeUce?: number
  alVistaRapida?: (recomendacion: Recomendacion) => void
}

export function TarjetaDeTrabajo({
  recomendacion,
  kmDesdeUce,
  alVistaRapida,
}: Props) {
  const { oferta, choque, afinidad, cercaDeTuCasa } = recomendacion
  const lugar = formatearLugar(oferta.barrio, kmDesdeUce)
  const { monto, unidad } = partirPago(oferta)
  return (
    <article className="tarjeta-trabajo">
      <div className="tarjeta-imagen">
        <FotoOImagen recomendacion={recomendacion} />
        {cercaDeTuCasa && <CercaDeTuCasa />}
      </div>
      <h3>
        {alVistaRapida ? (
          <button
            type="button"
            className="tarjeta-disparador"
            onClick={() => alVistaRapida(recomendacion)}
          >
            {oferta.titulo}
          </button>
        ) : (
          <Link className="tarjeta-disparador" to={`/trabajo/${oferta.id}`}>
            {oferta.titulo}
          </Link>
        )}
      </h3>
      <p className="tarjeta-meta">
        {formatearTurno(oferta.turno)}
        <br />
        {lugar}
      </p>
      <p className="pago-destacado">
        <span className="pago-monto">{monto}</span> <span className="pago-unidad">{unidad}</span>
      </p>
      {choque ? (
        <p className="choque">Choca con {choque.con}</p>
      ) : (
        <p className="afinidad-linea">Va contigo {afinidad.total} de 100</p>
      )}
    </article>
  )
}
