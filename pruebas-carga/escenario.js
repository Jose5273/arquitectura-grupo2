import http from 'k6/http'
import { check } from 'k6'
import exec from 'k6/execution'

const API_URL = (__ENV.API_URL || 'http://localhost:8081/v1').replace(/\/+$/, '')
const TOKEN_ESTUDIANTE = __ENV.TOKEN_ESTUDIANTE || ''
const TOKEN_NEGOCIO = __ENV.TOKEN_NEGOCIO || ''
const TASA = Number(__ENV.TASA || 50)
const DURACION = __ENV.DURACION || '20s'
// Una petición que tarda más de 10 s ya es un fallo para quien usa la aplicación.
// Sin este límite, el valor por defecto de k6 (60 s) tapa la saturación del servidor.
const TIEMPO_LIMITE = __ENV.TIEMPO_LIMITE || '10s'

// Con constant-arrival-rate los VUs solo acompañan a la tasa pedida.
// Se dejan holgados para que el límite lo ponga el servidor y no k6.
const PRE_VUS = Number(__ENV.PRE_VUS || Math.min(Math.max(10, TASA), 200))
const MAX_VUS = Number(__ENV.MAX_VUS || Math.min(Math.max(100, TASA * 4), 2000))

// Un recorrido de 100 peticiones con el peso de las lecturas típicas de Camello.
// Se elige por número de iteración para que la mezcla sea igual en cada corrida.
const RECORRIDO = [
  ...Array(10).fill('catalogos'),
  ...Array(20).fill('recomendaciones'),
  ...Array(10).fill('recomendacion'),
  ...Array(15).fill('oferta'),
  ...Array(10).fill('negocio'),
  ...Array(10).fill('enviadas'),
  ...Array(10).fill('trabajos'),
  ...Array(5).fill('calificacionesTrabajo'),
  ...Array(5).fill('ofertasMias'),
  ...Array(5).fill('recibidas'),
]

// Ofertas publicadas para recomendaciones y ofertas visibles (publicadas o cerradas).
const OFERTAS_PUBLICADAS = [1, 3, 5, 7, 9, 13, 17]
const OFERTAS_VISIBLES = [1, 4, 7, 10, 13, 17, 20]
const NEGOCIOS = [5, 6, 7, 8]

// Los datos son los de datos/datos-ejemplo.sql:
// estudiante 3 (Diego Salazar) tiene postulaciones, trabajos y perfil completo;
// negocio 5 (Librería Central Demo) tiene ofertas y postulaciones recibidas.
export const options = {
  discardResponseBodies: true,
  scenarios: {
    carga: {
      executor: 'constant-arrival-rate',
      rate: TASA,
      timeUnit: '1s',
      duration: DURACION,
      preAllocatedVUs: PRE_VUS,
      maxVUs: MAX_VUS,
      // Deja terminar (o vencer por tiempo límite) lo que ya se envió.
      gracefulStop: '12s',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.99'],
  },
  summaryTrendStats: ['avg', 'min', 'med', 'p(90)', 'p(95)', 'max'],
}

export default function () {
  const numero = exec.scenario.iterationInTest ?? __ITER
  const tipo = RECORRIDO[numero % RECORRIDO.length]
  const posicion = Math.floor(numero / RECORRIDO.length)
  const conEstudiante = { Authorization: `Bearer ${TOKEN_ESTUDIANTE}` }
  const conNegocio = { Authorization: `Bearer ${TOKEN_NEGOCIO}` }

  let respuesta
  switch (tipo) {
    case 'catalogos':
      respuesta = pedir(tipo, `${API_URL}/catalogos`)
      break
    case 'recomendaciones':
      respuesta = pedir(tipo, `${API_URL}/recomendaciones`, conEstudiante)
      break
    case 'recomendacion': {
      const oferta = OFERTAS_PUBLICADAS[posicion % OFERTAS_PUBLICADAS.length]
      respuesta = pedir(tipo, `${API_URL}/recomendaciones/${oferta}`, conEstudiante)
      break
    }
    case 'oferta': {
      const oferta = OFERTAS_VISIBLES[posicion % OFERTAS_VISIBLES.length]
      respuesta = pedir(tipo, `${API_URL}/ofertas/${oferta}`, conEstudiante)
      break
    }
    case 'negocio': {
      const negocio = NEGOCIOS[posicion % NEGOCIOS.length]
      respuesta = pedir(tipo, `${API_URL}/negocios/${negocio}`, conEstudiante)
      break
    }
    case 'enviadas':
      respuesta = pedir(tipo, `${API_URL}/postulaciones/enviadas`, conEstudiante)
      break
    case 'trabajos':
      respuesta = pedir(tipo, `${API_URL}/trabajos`, conEstudiante)
      break
    case 'calificacionesTrabajo':
      respuesta = pedir(tipo, `${API_URL}/trabajos/2/calificaciones`, conEstudiante)
      break
    case 'ofertasMias':
      respuesta = pedir(tipo, `${API_URL}/ofertas/mias`, conNegocio)
      break
    case 'recibidas':
      respuesta = pedir(tipo, `${API_URL}/postulaciones/recibidas?ofertaId=1`, conNegocio)
      break
  }

  check(respuesta, { [`${tipo}: responde 200`]: (r) => r.status === 200 })
}

function pedir(tipo, url, headers = {}) {
  return http.get(url, { headers, tags: { tipo }, timeout: TIEMPO_LIMITE })
}
