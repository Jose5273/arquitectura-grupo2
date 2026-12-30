import { useEffect, useState } from 'react'
import { direccionDeFoto } from '../../api/arquitecturas'

export function AvatarPersona({
  fotoUrl,
  nombre,
  forma = 'circulo',
  grande = false,
}: {
  fotoUrl?: string | null
  nombre: string
  forma?: 'circulo' | 'arco'
  grande?: boolean
}) {
  const [fallo, setFallo] = useState(false)

  useEffect(() => {
    setFallo(false)
  }, [fotoUrl])

  const clase = [
    'emp-avatar',
    forma === 'arco' ? 'emp-avatar-arco' : '',
    grande ? 'emp-avatar-grande' : '',
  ]
    .filter(Boolean)
    .join(' ')

  if (!fotoUrl || fallo) {
    const inicial = nombre.trim().charAt(0).toUpperCase() || '?'
    return (
      <span className={`${clase} emp-avatar-inicial`} aria-hidden="true">
        {inicial}
      </span>
    )
  }

  return (
    <img
      className={clase}
      src={direccionDeFoto(fotoUrl)}
      alt=""
      onError={() => setFallo(true)}
    />
  )
}