import type { components } from '../../api/tipos'
import { Dibujo, type NombreDeDibujo } from '../../componentes/Dibujo'
import { RONDAS } from '../../utilidades/juego'

type Gusto = components['schemas']['Gusto']

interface Props {
  valor: (Gusto | null)[]
  onChange: (valor: (Gusto | null)[]) => void
  ronda: number
  alCambiarRonda: (ronda: number) => void
  alCompletar: (elecciones: Gusto[]) => void
  cargando: boolean
  error?: string
}

// shortcut: «Arreglar algo dañado» y «Explicárselo a alguien» están confirmadas en el Figma; las otras tres frases siguen provisionales.
const FRASES: Record<Gusto, string> = {
  ARREGLAR: 'Arreglar algo dañado',
  ENSENAR: 'Explicárselo a alguien',
  CREAR: 'Diseñar o crear contenido',
  ORGANIZAR: 'Ordenar datos o archivos',
  ATENDER: 'Atender y ayudar a personas',
}

const DIBUJOS_DE_GUSTO: Record<Gusto, NombreDeDibujo> = {
  ARREGLAR: 'computadora',
  ENSENAR: 'clase',
  CREAR: 'fotos',
  ORGANIZAR: 'libros',
  ATENDER: 'atencion',
}

export function JuegoDeGustos({
  valor,
  onChange,
  ronda,
  alCambiarRonda,
  alCompletar,
  cargando,
  error,
}: Props) {
  const [opcionA, opcionB] = RONDAS[ronda]
  const elegida = valor[ronda]

  function elegir(gusto: Gusto) {
    if (cargando) return
    const siguientes = [...valor]
    siguientes[ronda] = gusto
    onChange(siguientes)
    if (ronda < RONDAS.length - 1) {
      alCambiarRonda(ronda + 1)
    } else if (siguientes.every((eleccion): eleccion is Gusto => eleccion !== null)) {
      alCompletar(siguientes)
    }
  }

  return (
    <div className="grupo-de-campos">
      <p className="perfil-subtitulo" aria-live="polite">
        Sin pensarlo mucho. {ronda + 1} de {RONDAS.length}
      </p>

      <div className="cartas-juego" role="group" aria-label={`Ronda ${ronda + 1} de ${RONDAS.length}`}>
        {[opcionA, opcionB].map((gusto) => (
          <button
            key={gusto}
            type="button"
            className="carta-gusto"
            aria-pressed={elegida === gusto}
            disabled={cargando}
            onClick={() => elegir(gusto)}
          >
            <span className="carta-gusto-arco">
              <Dibujo nombre={DIBUJOS_DE_GUSTO[gusto]} />
            </span>
            <span className="carta-gusto-frase">{FRASES[gusto]}</span>
          </button>
        ))}
      </div>

      {error && (
        <p className="campo-error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
