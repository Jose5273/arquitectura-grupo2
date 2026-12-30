import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { direccionDeFoto } from '../../api/arquitecturas'
import { pedir } from '../../api/cliente'
import type { components } from '../../api/tipos'
import { NotaEnArcos } from './NotaEnArcos'

type Negocio = components['schemas']['Negocio']

interface Props {
  negocioId: number
  nombreNegocio: string
  negocio?: Negocio | null
}

/** Tarjeta compacta del negocio con foto en arco, nombre, nota y enlace al perfil. */
export function FichaDeNegocio({ negocioId, nombreNegocio, negocio }: Props) {
  const [cargado, setCargado] = useState<Negocio | null>(null)

  useEffect(() => {
    if (negocio !== undefined) return
    let cancelado = false
    setCargado(null)
    pedir('get', '/negocios/{negocioId}', { ruta: { negocioId } })
      .then((dato) => {
        if (!cancelado) setCargado(dato)
      })
      .catch(() => {
        if (!cancelado) setCargado(null)
      })
    return () => {
      cancelado = true
    }
  }, [negocioId, negocio])

  const actual = negocio !== undefined ? negocio : cargado

  return (
    <div className="ficha-negocio">
      <div className="ficha-negocio-marco">
        {actual?.fotoUrl ? (
          <img
            className="ficha-negocio-foto"
            src={direccionDeFoto(actual.fotoUrl)}
            alt=""
          />
        ) : (
          <img
            className="ficha-negocio-dibujo"
            src="/dibujos/persona-empleador.svg"
            alt=""
          />
        )}
      </div>
      <div className="ficha-negocio-datos">
        <p className="ficha-negocio-nombre">
          <strong>
            {actual ? `${actual.responsable}, ${actual.nombreNegocio}` : nombreNegocio}
          </strong>
        </p>
        {actual && <NotaEnArcos valor={actual.nota.promedio} />}
        <p className="ficha-negocio-enlace">
          <Link to={`/negocios/${negocioId}`}>Ver perfil</Link>
        </p>
      </div>
    </div>
  )
}
