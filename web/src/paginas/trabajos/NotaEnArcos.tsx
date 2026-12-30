import { formatearNota } from '../../utilidades/formatos'

export function NotaEnArcos({ valor }: { valor: number | null }) {
  if (valor === null) {
    return <p>Sin notas todavía</p>
  }
  const llenos = Math.round(valor)
  return (
    <div className="nota-en-arcos">
      <div className="nota-arcos">
        {[1, 2, 3, 4, 5].map((n) => (
          <svg
            key={n}
            className={n <= llenos ? 'arco-lleno' : 'arco-vacio'}
            width="12"
            height="16"
            viewBox="0 0 12 16"
            aria-hidden="true"
          >
            <path d="M0 6A6 6 0 0 1 12 6V16H0Z" />
          </svg>
        ))}
      </div>
      <span className="texto-nota">{formatearNota({ promedio: valor })}</span>
    </div>
  )
}
