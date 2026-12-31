import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import process from 'node:process'

import { pedir, leerUltimoCodigoDeCorreo } from '../compartido/pruebas-aceptacion/utilidades.mjs'

// Mide una arquitectura con el mismo escenario de k6:
// sube la tasa de peticiones por segundo por pasos hasta que la tasa de error
// llegue al 1 % (o hasta TASA_MAXIMA) y guarda el detalle de cada paso.
//
// Variables:
//   API_URL            por defecto http://localhost:8081/v1
//   ARQUITECTURA       nombre para el archivo de resultados (monolitica, ...)
//   K6                 ruta al ejecutable de k6 (por defecto k6 en el PATH)
//   TASA_INICIAL       10 peticiones por segundo
//   FACTOR             1.5 (cada paso multiplica la tasa anterior)
//   TASA_MAXIMA        10000
//   DURACION           20s por paso
//   TIEMPO_LIMITE      10s por petición
//   SALIDA             docs/comparacion/carga/<arquitectura>.json
//   TOKEN_ESTUDIANTE / TOKEN_NEGOCIO
//                      opcionales; si faltan se inicia sesión con código por correo
//   CORREO_ESTUDIANTE / CORREO_NEGOCIO
//                      cuentas de datos-ejemplo.sql usadas para iniciar sesión
//   CORREO_LOCAL_ARCHIVO / CORREO_DOCKER_CONTENEDOR
//                      los usa utilidades.mjs para leer el código de la bandeja

const RAIZ = path.resolve(import.meta.dirname, '..')
const ESCENARIO = path.join(import.meta.dirname, 'escenario.js')
const API_URL = (process.env.API_URL || 'http://localhost:8081/v1').replace(/\/+$/, '')
const ARQUITECTURA = process.env.ARQUITECTURA || 'monolitica'
const K6 = process.env.K6 || 'k6'
const TASA_INICIAL = Number(process.env.TASA_INICIAL || 10)
const FACTOR = Number(process.env.FACTOR || 1.5)
const TASA_MAXIMA = Number(process.env.TASA_MAXIMA || 10000)
const DURACION = process.env.DURACION || '20s'
const TIEMPO_LIMITE = process.env.TIEMPO_LIMITE || '10s'
const SALIDA = process.env.SALIDA
  ? path.resolve(process.env.SALIDA)
  : path.join(RAIZ, 'docs', 'comparacion', 'carga', `${ARQUITECTURA}.json`)
const CORREO_ESTUDIANTE = process.env.CORREO_ESTUDIANTE || 'dsalazar.demo@uce.edu.ec'
const CORREO_NEGOCIO = process.env.CORREO_NEGOCIO || 'lucia.libreria.demo@correo.ec'

const MEZCLA = {
  catalogos: 10,
  recomendaciones: 20,
  recomendacion: 10,
  oferta: 15,
  negocio: 10,
  enviadas: 10,
  trabajos: 10,
  calificacionesTrabajo: 5,
  ofertasMias: 5,
  recibidas: 5,
}

async function iniciarSesion(correo) {
  const pedido = await pedir('POST', '/codigos', { cuerpo: { correo } })
  if (![200, 202, 204].includes(pedido.status)) {
    throw new Error(`No se pudo pedir el código para ${correo} (${pedido.status}): ${JSON.stringify(pedido.datos)}`)
  }
  const codigo = await leerUltimoCodigoDeCorreo(correo)
  const ingreso = await pedir('POST', '/sesiones', { cuerpo: { correo, codigo } })
  if (![200, 201].includes(ingreso.status)) {
    throw new Error(`No se pudo iniciar sesión como ${correo} (${ingreso.status}): ${JSON.stringify(ingreso.datos)}`)
  }
  return ingreso.datos.token
}

async function prepararTokens() {
  const tokenEstudiante = process.env.TOKEN_ESTUDIANTE || await iniciarSesion(CORREO_ESTUDIANTE)
  const tokenNegocio = process.env.TOKEN_NEGOCIO || await iniciarSesion(CORREO_NEGOCIO)
  return { tokenEstudiante, tokenNegocio }
}

async function calentar(tokens) {
  const salud = await pedir('GET', '/salud')
  if (salud.status !== 200) {
    throw new Error(`El servicio no responde en ${API_URL}/salud (${salud.status}).`)
  }
  const peticiones = [
    ['GET', '/catalogos'],
    ['GET', '/recomendaciones', { token: tokens.tokenEstudiante }],
    ['GET', '/recomendaciones/7', { token: tokens.tokenEstudiante }],
    ['GET', '/ofertas/1', { token: tokens.tokenEstudiante }],
    ['GET', '/negocios/5', { token: tokens.tokenEstudiante }],
    ['GET', '/postulaciones/enviadas', { token: tokens.tokenEstudiante }],
    ['GET', '/trabajos', { token: tokens.tokenEstudiante }],
    ['GET', '/trabajos/2/calificaciones', { token: tokens.tokenEstudiante }],
    ['GET', '/ofertas/mias', { token: tokens.tokenNegocio }],
    ['GET', '/postulaciones/recibidas?ofertaId=1', { token: tokens.tokenNegocio }],
  ]
  // Seis vueltas de la mezcla: calienta JIT, conexiones y cachés antes de medir.
  for (let vuelta = 0; vuelta < 6; vuelta++) {
    for (const [metodo, ruta, opciones] of peticiones) {
      const respuesta = await pedir(metodo, ruta, opciones)
      if (respuesta.status !== 200) {
        throw new Error(`Calentamiento falló en ${metodo} ${ruta}: ${respuesta.status}`)
      }
    }
  }
}

function correrPaso(tasa, tokens, carpetaTemporal) {
  const resumen = path.join(carpetaTemporal, `paso-${tasa}.json`)
  const resultado = spawnSync(
    K6,
    [
      'run',
      '--quiet',
      '--no-color',
      '--summary-export', resumen,
      '--summary-trend-stats', 'avg,min,med,p(90),p(95),max',
      ESCENARIO,
    ],
    {
      cwd: RAIZ,
      encoding: 'utf8',
      env: {
        ...process.env,
        API_URL,
        TOKEN_ESTUDIANTE: tokens.tokenEstudiante,
        TOKEN_NEGOCIO: tokens.tokenNegocio,
        TASA: String(tasa),
        DURACION,
        TIEMPO_LIMITE,
      },
    },
  )

  if (!existsSync(resumen)) {
    const detalle = (resultado.stderr || resultado.stdout || resultado.error?.message || '').trim()
    throw new Error(`k6 no generó el resumen para ${tasa} peticiones/s:\n${detalle.slice(-2000)}`)
  }

  const datos = JSON.parse(readFileSync(resumen, 'utf8'))
  rmSync(resumen, { force: true })
  const metricas = datos.metrics ?? {}
  // k6 1.x agrupa los valores en "values"; k6 2.x los deja en la raíz de la métrica.
  const valores = (nombre) => {
    const metrica = metricas[nombre] ?? {}
    return metrica.values ?? metrica
  }
  const duracion = valores('http_req_duration')
  const tasaError = valores('http_req_failed').rate ?? valores('http_req_failed').value ?? 1
  const tasaAlcanzada = valores('http_reqs').rate ?? 0
  const checks = valores('checks').rate ?? valores('checks').value ?? 0
  const perdidas = valores('dropped_iterations').count ?? 0
  const peticiones = valores('http_reqs').count ?? 0

  const motivos = []
  if (tasaError >= 0.01) motivos.push('tasa de error >= 1 %')
  if (checks <= 0.99) motivos.push('respuestas inesperadas')
  if (tasaAlcanzada < tasa * 0.95) motivos.push('no se alcanzó la tasa pedida')
  if (perdidas > Math.max(5, peticiones * 0.01)) {
    motivos.push('quedaron iteraciones sin enviar')
  }
  const estable = motivos.length === 0

  return {
    tasaObjetivo: tasa,
    tasaAlcanzada: redondear(tasaAlcanzada, 2),
    peticiones,
    tasaError: redondear(tasaError, 4),
    checks: redondear(checks, 4),
    p50Ms: redondear(duracion.med ?? duracion['p(50)'] ?? 0, 2),
    p95Ms: redondear(duracion['p(95)'] ?? 0, 2),
    maxMs: redondear(duracion.max ?? 0, 2),
    iteracionesPerdidas: perdidas,
    estable,
    motivo: estable ? 'ok' : motivos.join('; '),
  }
}

function redondear(valor, decimales) {
  const factor = 10 ** decimales
  return Math.round(valor * factor) / factor
}

function leerVersionK6() {
  const resultado = spawnSync(K6, ['version'], { encoding: 'utf8' })
  if (resultado.error) {
    throw new Error(
      `No se encontró k6 (${K6}). Instálalo o indica la ruta con la variable K6.\n${resultado.error.message}`,
    )
  }
  return resultado.stdout.trim().split('\n')[0]
}

function imprimirTabla(pasos) {
  console.log('')
  console.log('  tasa/s   lograda/s   error %   p50 ms   p95 ms   max ms   estable')
  for (const paso of pasos) {
    console.log(
      [
        String(paso.tasaObjetivo).padStart(8),
        paso.tasaAlcanzada.toFixed(1).padStart(11),
        (paso.tasaError * 100).toFixed(2).padStart(9),
        paso.p50Ms.toFixed(1).padStart(8),
        paso.p95Ms.toFixed(1).padStart(8),
        paso.maxMs.toFixed(1).padStart(8),
        `   ${paso.estable ? 'sí' : 'no'} (${paso.motivo})`,
      ].join(' '),
    )
  }
}

async function main() {
  const versionK6 = leerVersionK6()
  console.log(`Midiendo ${ARQUITECTURA} en ${API_URL} con k6 (${versionK6})`)
  const tokens = await prepararTokens()
  await calentar(tokens)
  console.log('Calentamiento listo; empieza la carga.')
  const carpetaTemporal = mkdtempSync(path.join(os.tmpdir(), 'camello-carga-'))

  try {
    const pasos = []
    let ultimaEstable = null
    let tasa = Math.round(TASA_INICIAL)
    while (tasa <= TASA_MAXIMA) {
      process.stdout.write(`  Probando ${tasa} peticiones/s durante ${DURACION}... `)
      const paso = correrPaso(tasa, tokens, carpetaTemporal)
      console.log(
        paso.estable
          ? `ok (error ${(paso.tasaError * 100).toFixed(2)} %, p95 ${paso.p95Ms} ms)`
          : `falla (${paso.motivo}; error ${(paso.tasaError * 100).toFixed(2)} %)`,
      )
      pasos.push(paso)
      if (!paso.estable) break
      ultimaEstable = paso
      if (tasa >= TASA_MAXIMA) break
      const siguiente = Math.min(TASA_MAXIMA, Math.max(tasa + 1, Math.round(tasa * FACTOR)))
      if (siguiente <= tasa) break
      tasa = siguiente
    }

    if (!ultimaEstable) {
      imprimirTabla(pasos)
      throw new Error(`La tasa inicial de ${TASA_INICIAL} peticiones/s ya supera el 1 % de errores.`)
    }

    const ultimoPaso = pasos[pasos.length - 1]
    const resultado = {
      arquitectura: ARQUITECTURA,
      apiUrl: API_URL,
      fecha: new Date().toISOString(),
      maquina: {
        modeloCpu: os.cpus()[0]?.model ?? 'desconocido',
        nucleos: os.cpus().length,
        memoriaGiB: redondear(os.totalmem() / 1024 ** 3, 1),
        so: `${os.platform()} ${os.release()}`,
      },
      versiones: {
        k6: versionK6,
        node: process.version,
      },
      escenario: {
        archivo: 'pruebas-carga/escenario.js',
        mezcla: MEZCLA,
        duracionPorPaso: DURACION,
        tiempoLimitePeticion: TIEMPO_LIMITE,
        tasaInicial: TASA_INICIAL,
        factor: FACTOR,
        tasaMaxima: TASA_MAXIMA,
      },
      resumen: {
        tasaMaximaEstable: ultimaEstable.tasaAlcanzada,
        tasaObjetivoMaximaEstable: ultimaEstable.tasaObjetivo,
        p50Ms: ultimaEstable.p50Ms,
        p95Ms: ultimaEstable.p95Ms,
        tasaError: ultimaEstable.tasaError,
        tasaQueRompio: ultimoPaso.estable ? null : ultimoPaso.tasaObjetivo,
      },
      pasos,
    }

    mkdirSync(path.dirname(SALIDA), { recursive: true })
    writeFileSync(SALIDA, `${JSON.stringify(resultado, null, 2)}\n`, 'utf8')
    imprimirTabla(pasos)
    console.log('')
    console.log(
      `Resultado: hasta ${resultado.resumen.tasaMaximaEstable} peticiones/s logradas`
      + ` (objetivo ${resultado.resumen.tasaObjetivoMaximaEstable} peticiones/s) con menos de 1 % de errores;`
      + ` p50 ${resultado.resumen.p50Ms} ms y p95 ${resultado.resumen.p95Ms} ms en esa tasa.`,
    )
    console.log(`Guardado en ${SALIDA}`)
  } finally {
    rmSync(carpetaTemporal, { recursive: true, force: true })
  }
}

main().catch((error) => {
  console.error(`\nError: ${error.message}`)
  process.exitCode = 1
})
