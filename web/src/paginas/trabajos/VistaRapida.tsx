import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import type { components } from '../../api/tipos'
import { BotonGuardar } from '../../componentes/BotonGuardar'
import { BotonPostular } from '../postulaciones/BotonPostular'
import {
  formatearLugar,
  formatearTurno,
  partirPago,
} from '../../utilidades/formatos'
import { FichaDeNegocio } from './FichaDeNegocio'
import { FotoOImagen } from './TarjetaDeTrabajo'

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
  const { oferta, choque } = recomendacion
  const lugar = kmDesdeUce === undefined ? oferta.barrio : `${formatearLugar(oferta.barrio, kmDesdeUce)} de la U`
  const { monto, unidad } = partirPago(oferta)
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
        <button
          type="button"
          className="vista-rapida-cerrar"
          aria-label="Cerrar"
          autoFocus
          onClick={() => dialogo.current?.close()}
        >
          ×
        </button>

        <div className="vista-rapida-cuerpo">
          <div className="vista-rapida-izquierda">
            <div className="vista-rapida-imagen">
              <FotoOImagen recomendacion={recomendacion} />
            </div>
            <p className="vista-rapida-descripcion">“{oferta.descripcion}”</p>
          </div>

          <div className="vista-rapida-derecha">
            <h2>{oferta.titulo}</h2>
            <dl className="vista-rapida-meta">
              <div>
                <dt>Horario</dt>
                <dd>{formatearTurno(oferta.turno)}</dd>
              </div>
              <div>
                <dt>Lugar</dt>
                <dd>{lugar}</dd>
              </div>
            </dl>
            <p className="pago-destacado pago-destacado-grande">
              <span className="pago-monto">{monto}</span>{' '}
              <span className="pago-unidad">{unidad}</span>
            </p>
            {choque && <p className="choque">Choca con {choque.con}</p>}
            <FichaDeNegocio
              negocioId={oferta.negocioId}
              nombreNegocio={oferta.nombreNegocio}
            />
          </div>
        </div>

        <div className="vista-rapida-acciones">
          <BotonPostular oferta={oferta} choque={choque} />
          <BotonGuardar
            ofertaId={oferta.id}
            guardada={recomendacion.guardada}
            alCambiar={alCambiarGuardado}
          />
          <Link className="boton boton-borde boton-enlace" to={`/trabajo/${oferta.id}`}>
            Ver propuesta en detalle
          </Link>
        </div>
      </div>
    </dialog>
  )
}
