/** `trazo` es el atributo `d` de un dibujo de 24 por 24. */
export function Icono({ trazo }: { trazo: string }) {
  return (
    <svg className="icono" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path d={trazo} />
    </svg>
  )
}
