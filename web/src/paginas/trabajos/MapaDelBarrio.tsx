import { useState } from 'react'
import { enlaceAMaps, margenDeLlegada, minutosAPie } from '../../utilidades/formatos'

type Modo = 'walking' | 'bicycling' | 'transit'

const MODOS: { modo: Modo; nombre: string }[] = [
  { modo: 'walking', nombre: 'A pie' },
  { modo: 'bicycling', nombre: 'Bici' },
  { modo: 'transit', nombre: 'Bus' },
]

/** Ilustración del recorrido desde la UCE basada en mapa.svg, con el barrio de la oferta. */
function MapaIlustrado({ barrio }: { barrio: string }) {
  return (
    <svg
      className="mapa-dibujo"
      viewBox="0 0 658 408"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <clipPath id="mapa-clip">
          <rect width="657.6" height="407.7" rx="16" fill="white" />
        </clipPath>
      </defs>
      <g clipPath="url(#mapa-clip)">
        <rect width="658" height="408" fill="#E6E3D8" />
        <path d="M-227 -581L281 1455" stroke="white" strokeWidth="21" />
        <path d="M-573 198L1735 -377" stroke="white" strokeWidth="10" />
        <path d="M-151 -600L357 1436" stroke="white" strokeWidth="10" />
        <path d="M-554 274L1754 -301" stroke="white" strokeWidth="10" />
        <path d="M-75 -619L433 1417" stroke="white" strokeWidth="10" />
        <path d="M-535 350L1773 -225" stroke="white" strokeWidth="21" />
        <path d="M1 -638L509 1398" stroke="white" strokeWidth="10" />
        <path d="M-516 426L1791 -149" stroke="white" strokeWidth="10" />
        <path d="M77 -657L585 1379" stroke="white" strokeWidth="10" />
        <path d="M-497 503L1810 -73" stroke="white" strokeWidth="10" />
        <path d="M153 -676L661 1360" stroke="white" strokeWidth="21" />
        <path d="M-479 579L1829 3" stroke="white" strokeWidth="10" />
        <path d="M229 -695L737 1341" stroke="white" strokeWidth="10" />
        <path d="M-460 655L1848 79" stroke="white" strokeWidth="21" />
        <path d="M305 -714L813 1322" stroke="white" strokeWidth="10" />
        <path d="M381 -733L889 1303" stroke="white" strokeWidth="10" />
        <path d="M457 -752L965 1284" stroke="white" strokeWidth="10" />
        <path
          d="M772.846 276.63L669.67 302.354C659.173 304.971 652.785 315.601 655.402 326.098L681.128 429.272C683.745 439.769 694.376 446.157 704.873 443.539L808.049 417.816C818.546 415.199 824.933 404.568 822.316 394.072L796.591 290.897C793.974 280.401 783.343 274.013 772.846 276.63Z"
          fill="#BFDCCF"
        />
        <path
          d="M265.262 160.936L227.25 170.413C219.752 172.282 215.189 179.876 217.059 187.373L226.537 225.385C228.406 232.883 236 237.445 243.497 235.576L281.51 226.099C289.007 224.229 293.57 216.636 291.7 209.139L282.223 171.127C280.353 163.629 272.76 159.067 265.262 160.936Z"
          fill="#BFDCCF"
        />
        <path
          d="M391.762 280.801L391.304 280.915M265.838 126.899L265.959 127.384M270.067 143.86L270.309 144.829M274.417 161.305L274.659 162.274M278.767 178.75L279.008 179.719M283.116 196.195L283.358 197.164M287.466 213.641L287.708 214.61M291.816 231.086L292.057 232.055M296.166 248.531L296.407 249.5M300.515 265.976L300.757 266.945M304.865 283.422L305.107 284.391M309.215 300.867L309.336 301.351L309.793 301.237M325.363 297.355L326.279 297.127M341.848 293.245L342.764 293.017M358.333 289.135L359.249 288.907M374.819 285.025L375.734 284.797"
          strokeWidth="12.5923"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#B34E2A"
        />
        <circle
          cx="265.838"
          cy="126.899"
          r="58.764"
          fill="#DC6D43"
          fillOpacity="0.32"
          strokeWidth="5.5966"
          stroke="#B34E2A"
        />
        <path
          d="M244.851 147.886V126.899C244.851 121.333 247.062 115.995 250.998 112.059C254.934 108.124 260.272 105.913 265.838 105.913C271.404 105.913 276.743 108.124 280.679 112.059C284.614 115.995 286.826 121.333 286.826 126.899V147.886H244.851Z"
          fill="#B34E2A"
        />
        <path
          d="M353.985 315.779V282.2C353.985 272.181 357.965 262.573 365.049 255.489C372.134 248.404 381.743 244.424 391.762 244.424C401.781 244.424 411.39 248.404 418.474 255.489C425.559 262.573 429.539 272.181 429.539 282.2V315.779H353.985Z"
          fill="#2E3A50"
        />
        <text
          x="392"
          y="300"
          textAnchor="middle"
          fontSize="21"
          fontWeight="800"
          fill="white"
        >
          UCE
        </text>
        <text
          x="266"
          y="55"
          textAnchor="middle"
          fontSize="22"
          fontWeight="800"
          fill="#2E3A50"
        >
          {barrio}
        </text>
      </g>
    </svg>
  )
}

/** Mapa ilustrado propio con modos de ruta, tiempo a pie y margen desde la clase anterior. */
export function MapaDelBarrio({
  barrio,
  destino,
  kmDesdeUce,
  clasePrevia,
  desdeTurno,
}: {
  barrio: string
  destino?: string
  kmDesdeUce?: number
  clasePrevia?: { materia?: string; hasta: string } | null
  desdeTurno?: string
}) {
  const [modo, setModo] = useState<Modo>('walking')
  const enlace = destino ?? barrio
  const minutos = kmDesdeUce !== undefined ? minutosAPie(kmDesdeUce) : null
  const margen =
    minutos !== null && clasePrevia && desdeTurno
      ? margenDeLlegada(clasePrevia.hasta, desdeTurno, minutos)
      : null

  return (
    <div className="mapa-bloque">
      <a
        className="mapa-enlace"
        href={enlaceAMaps(enlace, modo)}
        target="_blank"
        rel="noreferrer"
        aria-label={`Abrir en Google Maps la ruta hasta ${enlace}`}
      >
        <MapaIlustrado barrio={barrio} />
      </a>
      <div className="mapa-panel">
        <div className="modos-mapa" role="group" aria-label="Cómo llegar">
          {MODOS.map(({ modo: valor, nombre }) => (
            <button
              key={valor}
              type="button"
              className="modo-mapa"
              aria-pressed={modo === valor}
              onClick={() => setModo(valor)}
            >
              {nombre}
            </button>
          ))}
        </div>

        {modo === 'walking' && minutos !== null && (
          <p className="mapa-tiempo">
            <strong>{minutos}</strong>{' '}
            {minutos === 1 ? 'minuto aprox. desde la U' : 'minutos aprox. desde la U'}
          </p>
        )}

        {modo === 'walking' && margen !== null && clasePrevia && (
          <p className="mapa-margen">
            Sales de {clasePrevia.materia ?? 'tu clase'} a las {clasePrevia.hasta}.{' '}
            {margen >= 0
              ? `Llegas con ${margen} ${margen === 1 ? 'minuto' : 'minutos'} de sobra.`
              : `Te faltarían ${Math.abs(margen)} ${Math.abs(margen) === 1 ? 'minuto' : 'minutos'}.`}
          </p>
        )}

        {destino ? (
          <p className="mapa-destino">
            <strong>{destino}</strong>
          </p>
        ) : (
          <p className="ayuda">La dirección exacta aparece cuando te aceptan.</p>
        )}

        <a
          className="boton boton-borde boton-enlace"
          href={enlaceAMaps(enlace, modo)}
          target="_blank"
          rel="noreferrer"
        >
          Abrir en Google Maps
        </a>
      </div>
    </div>
  )
}
