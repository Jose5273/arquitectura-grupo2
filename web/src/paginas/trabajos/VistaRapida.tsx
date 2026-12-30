import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import type { components } from '../../api/tipos'
import { FotoOImagen } from './TarjetaDeTrabajo'
import { Boton } from '../../componentes/Boton'
import { BotonGuardar } from '../../componentes/BotonGuardar'
import { Tarjeta } from '../../componentes/Tarjeta'
import { BotonPostular } from '../postulaciones/BotonPostular'
import {
  formatearLugar,
  formatearPago,
  formatearTurno,
} from '../../utilidades/formatos'

type Esquemas = components['schemas']
type Recomendacion = Esquemas['Recomendacion']

/** Vista rápida en ventana: lo justo para decidir si abrir la propuesta completa. */
export function VistaRapida({
  recomendacion,
  kmDesdeUce,
  alCerrar,
  alCambiarGuardado,
}: {
  recomendacion: Recomendacion
  kmDesdeUce?: number
  alCerrar: () => void
  alCambiarGuardado?: (ofertaId: number, guardada: boolean) => void
}) {
  const { oferta, choque, afinidad } = recomendacion
  const lugar = formatearLugar(oferta.barrio, kmDesdeUce)
  const dialogo = useRef<HTMLDialogElement>(null)

  // `showModal()` atrapa el foco y Escape cierra solo; al cerrar vuelve al botón que abrió.
  useEffect(() => {
    dialogo.current?.showModal()
  }, [])

  return (
    <dialog
      ref={dialogo}
      className="vista-rapida-dialogo"
      aria-label={oferta.titulo}
      onClose={alCerrar}
      onClick={(evento) => {
        if (evento.target === dialogo.current) dialogo.current?.close()
      }}
    >
      <div className="vista-rapida">
        <FotoOImagen recomendacion={recomendacion} />
        <h2>{oferta.titulo}</h2>
        <p>{oferta.descripcion}</p>
        <p>
          {formatearTurno(oferta.turno)}
          <br />
          {lugar}
        </p>
        <p className="pago-destacado">{formatearPago(oferta)}</p>
        <p className="afinidad-linea">Va contigo {afinidad.total} de 100</p>
        {choque && <p className="choque">Choca con {choque.con}</p>}
        <Tarjeta>
          <strong>{oferta.nombreNegocio}</strong>
          <span> · {oferta.barrio}</span>
          <p>
            <Link to={`/negocios/${oferta.negocioId}`}>Ver perfil</Link>
          </p>
        </Tarjeta>
        <div className="vista-rapida-acciones">
          <BotonPostular oferta={oferta} choque={choque} />
          <BotonGuardar
            ofertaId={oferta.id}
            guardada={recomendacion.guardada}
            alCambiar={alCambiarGuardado}
          />
          <Link className="boton boton-borde boton-chico boton-enlace" to={`/trabajo/${oferta.id}`}>
            Ver propuesta en detalle
          </Link>
        </div>
        <Boton variante="borde" chico autoFocus onClick={() => dialogo.current?.close()}>
          Cerrar
        </Boton>
      </div>
    </dialog>
  )
}
