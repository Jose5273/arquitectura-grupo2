import { ErrorDeApi } from '../api/errores'
import type { components } from '../api/tipos'
import { diaDeLaSemana } from './calendario'

type Esquemas = components['schemas']
type Oferta = Esquemas['Oferta']
type Turno = Esquemas['Turno']
type Nota = Esquemas['Nota']
type Dia = Esquemas['Dia']
type Categoria = Esquemas['Categoria']
type Estilo = Esquemas['Estilo']
type Promesa = Esquemas['Promesa']
type EstadoDeRevision = Esquemas['EstadoDeRevision']

const DIAS: Record<Dia, string> = {
  LUNES: 'lunes',
  MARTES: 'martes',
  MIERCOLES: 'miércoles',
  JUEVES: 'jueves',
  VIERNES: 'viernes',
  SABADO: 'sábado',
  DOMINGO: 'domingo',
}

export const MESES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]

const capitalizar = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1)

/** «Miércoles, 14:00 a 17:00» o, si es de un solo día, «Sábado, 16 de enero de 2027, 09:00 a 13:00». */
export function formatearTurno(turno: Turno): string {
  const horas = `${turno.desde} a ${turno.hasta}`
  if (turno.tipo === 'SEMANAL') return `${capitalizar(DIAS[turno.dia])}, ${horas}`
  const [anio, mes, dia] = turno.fecha.split('-').map(Number)
  return `${capitalizar(DIAS[diaDeLaSemana(turno.fecha)])}, ${dia} de ${MESES[mes - 1]} de ${anio}, ${horas}`
}

/** Etiqueta corta del turno para las filas del inicio: «cada mar» o «16 ene». */
export function etiquetaDiaCorta(turno: Turno): string {
  if (turno.tipo === 'SEMANAL') {
    const cortos: Record<Dia, string> = {
      LUNES: 'lun',
      MARTES: 'mar',
      MIERCOLES: 'mié',
      JUEVES: 'jue',
      VIERNES: 'vie',
      SABADO: 'sáb',
      DOMINGO: 'dom',
    }
    return `cada ${cortos[turno.dia]}`
  }
  const [, mes, dia] = turno.fecha.split('-').map(Number)
  return `${dia} ${MESES[mes - 1].slice(0, 3)}`
}

export function formatearDinero(monto: number): string {
  if (Number.isInteger(monto)) return `$${monto}`
  return `$${monto.toFixed(2).replace('.', ',').replace(/0$/, '')}`
}

/** Semanal: «$72 al mes». De un solo día: «$25 por un día». */
export function formatearPago(oferta: Pick<Oferta, 'pagoPorDia' | 'pagoMensualEstimado'>): string {
  const { monto, unidad } = partirPago(oferta)
  return `${monto} ${unidad}`
}

/** Separa monto y período para estilizar «$72» grande y «al mes» al lado. */
export function partirPago(oferta: Pick<Oferta, 'pagoPorDia' | 'pagoMensualEstimado'>): {
  monto: string
  unidad: string
} {
  return oferta.pagoMensualEstimado !== null
    ? { monto: formatearDinero(oferta.pagoMensualEstimado), unidad: 'al mes' }
    : { monto: formatearDinero(oferta.pagoPorDia), unidad: 'por un día' }
}

/** Minutos caminando desde la UCE a 4,8 km/h (0,8 km son 10 minutos). */
export function minutosAPie(km: number): number {
  return Math.max(1, Math.round((km / 4.8) * 60))
}

function minutosDelDia(hora: string): number {
  const [h, m] = hora.split(':').map(Number)
  return h * 60 + m
}

/** Calcula con cuántos minutos de sobra (o falta) llegas desde la clase anterior. */
export function margenDeLlegada(
  horaFinClase: string,
  horaInicioTurno: string,
  minutosViaje: number,
): number {
  return minutosDelDia(horaInicioTurno) - minutosDelDia(horaFinClase) - minutosViaje
}

/** «Martes 22» para la cabecera del día elegido en el calendario. */
export function formatearDiaYNumero(fechaISO: string): string {
  return `${capitalizar(DIAS[diaDeLaSemana(fechaISO)])} ${Number(fechaISO.slice(-2))}`
}

/** «miércoles» o «sábado 16 de enero» para el título «Así queda tu …». */
export function nombreDiaDeTurno(turno: Turno): string {
  if (turno.tipo === 'SEMANAL') return DIAS[turno.dia]
  const [, mes, dia] = turno.fecha.split('-').map(Number)
  return `${DIAS[diaDeLaSemana(turno.fecha)]} ${dia} de ${MESES[mes - 1]}`
}

export function formatearKm(km: number): string {
  return `${String(km).replace('.', ',')} km`
}

/** «La Gasca, a 0,8 km» o, si no se conoce la distancia, solo el barrio. */
export const formatearLugar = (barrio: string, km?: number) =>
  km === undefined ? barrio : `${barrio}, a ${formatearKm(km)}`

/** Promedio con coma decimal: «4,5 de 5». Sin notas visibles: «Sin notas todavía». */
export function formatearNota(nota: Pick<Nota, 'promedio'>): string {
  return nota.promedio === null ? 'Sin notas todavía' : `${String(nota.promedio).replace('.', ',')} de 5`
}

/** Ruta en Google Maps solo con el barrio y la ciudad; sin punto de partida. */
export function enlaceAMaps(barrio: string, modo?: 'walking' | 'bicycling' | 'transit'): string {
  const base = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${barrio}, Quito`)}`
  return modo ? `${base}&travelmode=${modo}` : base
}

const CATEGORIAS: Record<Categoria, string> = {
  SOPORTE_TECNICO: 'Soporte técnico',
  PAGINAS_WEB: 'Páginas web',
  ENSENANZA: 'Enseñanza',
  DATOS: 'Datos',
  FOTO_Y_REDES: 'Foto y redes',
  BIBLIOTECA: 'Biblioteca',
  INVENTARIO: 'Inventario',
  AUDIO: 'Audio',
  ATENCION_AL_PUBLICO: 'Atención al público',
}

export const nombreDeCategoria = (categoria: Categoria) => CATEGORIAS[categoria]

const ESTILOS: Record<Estilo, string> = {
  EXPLICA_AL_INICIO: 'Explica todo al inicio',
  DEJA_DESCUBRIR: 'Deja descubrir',
  CON_MOVIMIENTO: 'Con movimiento',
  TRANQUILO: 'Tranquilo',
  BUSCA_EXPERIENCIA: 'Busca experiencia',
  ENSENA_DESDE_CERO: 'Enseña desde cero',
  HORARIO_CONVERSABLE: 'Horario conversable',
  HORARIO_FIJO: 'Horario fijo',
  EN_EQUIPO: 'En equipo',
  A_TU_RITMO: 'A tu ritmo',
}

export const nombreDeEstilo = (estilo: Estilo) => ESTILOS[estilo]

const PROMESAS: Record<Promesa, string> = {
  FALTAR_EN_EXAMENES: 'Puede faltar en semana de exámenes',
  DA_ALMUERZO: 'Da almuerzo',
  PAGA_EL_MISMO_DIA: 'Paga el mismo día',
}

export const nombreDePromesa = (promesa: Promesa) => PROMESAS[promesa]

const REVISIONES: Record<EstadoDeRevision, string> = {
  REVISADA: 'Revisada',
  EN_REVISION: 'En revisión',
  NO_PEDIDA: 'No pedida',
}

export const nombreDeRevision = (estado: EstadoDeRevision) => REVISIONES[estado]

export const nombreDePago = (forma: Oferta['formaDePago']) =>
  forma === 'TRANSFERENCIA' ? 'Transferencia' : 'Efectivo'

/** «5 de octubre de 2026» desde una fecha `AAAA-MM-DD`, sin correrse de día por la zona horaria. */
export function formatearFecha(fecha: string): string {
  const [anio, mes, dia] = fecha.split('-').map(Number)
  return `${dia} de ${MESES[mes - 1]} de ${anio}`
}

/** El mensaje se elige por el `codigo` del error, nunca por su texto. */
export function textoDeError(error: unknown): string {
  if (error instanceof ErrorDeApi) {
    if (error.codigo === 'PERFIL_INCOMPLETO') return 'Completa tu perfil para ver los trabajos que van contigo.'
    if (error.codigo === 'NO_EXISTE') return 'No encontramos lo que buscas. Puede que ya no esté disponible.'
    if (error.codigo === 'SIN_SESION') return 'Tu sesión venció. Inicia sesión otra vez.'
    if (error.codigo === 'SIN_CONEXION') return 'No pudimos conectarnos. Revisa tu conexión e inténtalo otra vez.'
    return error.message
  }
  return 'Pasó algo inesperado. Inténtalo otra vez.'
}
