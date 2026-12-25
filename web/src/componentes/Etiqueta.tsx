import type { ReactNode } from 'react'

interface Props {
  tono?: 'clara' | 'arena' | 'tinta'
  children: ReactNode
}

export function Etiqueta({ tono = 'arena', children }: Props) {
  return <span className={`etiqueta etiqueta-${tono}`}>{children}</span>
}
