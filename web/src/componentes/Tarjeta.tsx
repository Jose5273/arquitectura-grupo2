import type { ComponentProps } from 'react'

export function Tarjeta({ className = '', ...resto }: ComponentProps<'section'>) {
  return <section className={`tarjeta ${className}`} {...resto} />
}
