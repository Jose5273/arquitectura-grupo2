import { Link } from 'react-router'
import { direccionDeFoto } from '../../api/arquitecturas'
import type { components } from '../../api/tipos'
import { Dibujo, type NombreDeDibujo } from '../../componentes/Dibujo'
import { Boton } from '../../componentes/Boton'
import { BotonGuardar } from '../../componentes/BotonGuardar'
import { Icono } from '../../componentes/Icono'
import {
  formatearLugar,
  formatearPago,
  formatearTurno,
  nombreDeCategoria,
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

/** «Cerca de tu casa»: menta con letra tinta, para no confundirlo con Guardado. */
export function CercaDeTuCasa() {
  return (
    <span className="cerca-de-tu-casa">
      <Icono
        trazo="M12 21C12 21 19 14.5 19 9.5A7 7 0 0 0 5 9.5C5 14.5 12 21 12 21ZM12 12A2.5 2.5 0 1 0 12 7A2.5 2.5 0 0 0 12 12"
        aria-hidden="true"
      />
      Cerca de tu casa
    </span>
  )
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
  alCambiarGuardado?: (ofertaId: number, guardada: boolean) => void
}

export function TarjetaDeTrabajo({
  recomendacion,
  kmDesdeUce,
  alVistaRapida,
  alCambiarGuardado,
}: Props) {
  const { oferta, choque, afinidad, cercaDeTuCasa } = recomendacion
  const lugar = formatearLugar(oferta.barrio, kmDesdeUce)
  return (
    <article className="tarjeta tarjeta-trabajo">
      <FotoOImagen recomendacion={recomendacion} />
      <h3>
        <Link to={`/trabajo/${oferta.id}`}>{oferta.titulo}</Link>
      </h3>
      <p>
        {formatearTurno(oferta.turno)}
        <br />
        {lugar} · {nombreDeCategoria(oferta.categoria)}
      </p>
      <p className="pago-destacado">{formatearPago(oferta)}</p>
      <p className="afinidad-linea">Va contigo {afinidad.total} de 100</p>
      {cercaDeTuCasa && <CercaDeTuCasa />}
      {choque && <p className="choque">Choca con {choque.con}</p>}
      <div className="tarjeta-acciones">
        <BotonGuardar
          ofertaId={oferta.id}
          guardada={recomendacion.guardada}
          alCambiar={alCambiarGuardado}
        />
        {alVistaRapida && (
          <Boton variante="borde" chico onClick={() => alVistaRapida(recomendacion)}>
            Vista rápida
          </Boton>
        )}
      </div>
    </article>
  )
}
