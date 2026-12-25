import type { ComponentProps } from 'react'

interface Props extends ComponentProps<'button'> {
  /** Primario para la acción principal, una por pantalla. Borde para lo demás. */
  variante?: 'primario' | 'borde' | 'claro'
  chico?: boolean
}

export function Boton({ variante = 'primario', chico, type = 'button', className = '', ...resto }: Props) {
  const clases = `boton boton-${variante} ${chico ? 'boton-chico' : ''} ${className}`
  return <button type={type} className={clases} {...resto} />
}
