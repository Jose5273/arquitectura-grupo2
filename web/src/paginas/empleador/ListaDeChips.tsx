import { useId, useState } from 'react'
import { Boton } from '../../componentes/Boton'
import { Campo } from '../../componentes/Campo'

interface Props {
  leyenda: string
  etiquetaCampo: string
  placeholder?: string
  valor: string[]
  onChange: (valor: string[]) => void
  minimo: number
  maximo: number
  error?: string
}

const igual = (una: string, otra: string) => una.trim().toLowerCase() === otra.trim().toLowerCase()

/** Entrada reutilizable de chips para habilidades (1–5) y ayudas del negocio (1–15). */
export function ListaDeChips({
  leyenda,
  etiquetaCampo,
  placeholder,
  valor,
  onChange,
  minimo,
  maximo,
  error,
}: Props) {
  const idError = useId()
  const [nueva, setNueva] = useState('')
  const lleno = valor.length >= maximo

  function agregar() {
    const texto = nueva.trim()
    if (!texto || lleno || valor.some((item) => igual(item, texto))) return
    onChange([...valor, texto])
    setNueva('')
  }

  return (
    <fieldset
      className="empleador-grupo-campos"
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? idError : undefined}
    >
      <legend>{leyenda}</legend>
      {valor.length > 0 && (
        <div className="chips">
          {valor.map((item) => (
            <button
              key={item}
              type="button"
              className="chip"
              aria-pressed="true"
              aria-label={`Quitar ${item}`}
              onClick={() => onChange(valor.filter((actual) => !igual(actual, item)))}
            >
              {item} <span aria-hidden="true">×</span>
            </button>
          ))}
        </div>
      )}
      <div className="agregar">
        <Campo
          etiqueta={etiquetaCampo}
          placeholder={placeholder}
          value={nueva}
          maxLength={24}
          disabled={lleno}
          onChange={(evento) => setNueva(evento.target.value)}
          onKeyDown={(evento) => {
            if (evento.key === 'Enter') {
              evento.preventDefault()
              agregar()
            }
          }}
        />
        <Boton variante="borde" chico onClick={agregar} disabled={lleno || !nueva.trim()}>
          Agregar
        </Boton>
      </div>
      <p className="ayuda" aria-live="polite">
        {valor.length} de {maximo}. Elige al menos {minimo} (escribe una y pulsa Agregar).
      </p>
      {error && (
        <p id={idError} className="campo-error" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  )
}