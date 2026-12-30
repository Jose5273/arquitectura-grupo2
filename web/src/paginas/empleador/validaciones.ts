import type { components } from '../../api/tipos'
import {
  ESTILOS_NEGOCIO,
  ETIQUETAS_EMPLEADOR,
  PARES_DE_ESTILOS,
  PROMESAS_NEGOCIO,
  REVISIONES_PEDIBLES,
  type EtiquetaDeCalificacion,
  type RevisionPedible,
} from './etiquetas'

type Esquemas = components['schemas']
type Oferta = Esquemas['Oferta']
type OfertaNueva = Esquemas['OfertaNueva']
type NegocioEditable = Esquemas['NegocioEditable']
type CalificacionNueva = Esquemas['CalificacionNueva']

export const MAXIMO_BYTES_FOTO = 5 * 1024 * 1024
const TIPOS_FOTO_VALIDOS = new Set(['image/jpeg', 'image/png'])

export function validarFoto(foto: File | null): string | undefined {
  if (!foto) return undefined
  if (!TIPOS_FOTO_VALIDOS.has(foto.type)) return 'Sube una imagen en formato JPG o PNG.'
  if (foto.size > MAXIMO_BYTES_FOTO) return 'La foto debe pesar hasta 5 MB.'
  return undefined
}

/** Devuelve la duración en horas (o null si el rango no es válido). */
export function horasDeTurno(desde: string, hasta: string): number | null {
  if (!/^\d{2}:\d{2}$/.test(desde) || !/^\d{2}:\d{2}$/.test(hasta)) return null
  const [dh, dm] = desde.split(':').map(Number)
  const [hh, hm] = hasta.split(':').map(Number)
  const minutos = hh * 60 + hm - (dh * 60 + dm)
  return minutos > 0 ? minutos / 60 : null
}

export interface EntradaOferta {
  titulo: string
  descripcion: string
  categoria: Esquemas['Categoria']
  habilidades: string[]
  tipoTurno: 'SEMANAL' | 'UNICO'
  dia: Esquemas['Dia']
  fecha: string
  desde: string
  hasta: string
  pagoPorDia: string
  formaDePago: 'EFECTIVO' | 'TRANSFERENCIA'
  foto: File | null
}

export function validarOferta(entrada: EntradaOferta): {
  datos?: OfertaNueva
  errores: Record<string, string>
} {
  const errores: Record<string, string> = {}
  const titulo = entrada.titulo.trim()
  const descripcion = entrada.descripcion.trim()

  if (titulo.length < 5) errores.titulo = 'El título lleva al menos 5 caracteres.'
  else if (titulo.length > 80) errores.titulo = 'El título admite hasta 80 caracteres.'

  if (descripcion.length < 10) errores.descripcion = 'La descripción lleva al menos 10 caracteres.'
  else if (descripcion.length > 500) errores.descripcion = 'La descripción admite hasta 500 caracteres.'

  const habilidades = entrada.habilidades.map((item) => item.trim()).filter(Boolean)
  const unicas = new Set(habilidades.map((item) => item.toLowerCase()))
  if (habilidades.length < 1) {
    errores.habilidades = 'Agrega al menos una habilidad.'
  } else if (habilidades.length > 5) {
    errores.habilidades = 'Puedes agregar hasta 5 habilidades.'
  } else if (habilidades.some((item) => item.length > 24)) {
    errores.habilidades = 'Cada habilidad lleva hasta 24 caracteres.'
  } else if (unicas.size !== habilidades.length) {
    errores.habilidades = 'No repitas habilidades.'
  }

  const hoyQuito = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Guayaquil' }).format(
    new Date(),
  )
  const regexHoraMedia = /^([01]\d|2[0-3]):(00|30)$/

  if (entrada.tipoTurno === 'UNICO') {
    if (!entrada.fecha.trim()) {
      errores['turno.fecha'] = 'Elige la fecha del trabajo.'
    } else if (entrada.fecha.trim() < hoyQuito) {
      errores['turno.fecha'] = 'Elige una fecha igual o posterior a hoy.'
    }
  }
  if (!entrada.desde.trim()) {
    errores['turno.desde'] = 'Indica la hora de inicio.'
  } else if (!regexHoraMedia.test(entrada.desde.trim())) {
    errores['turno.desde'] = 'Usa horas en punto o y media (ej. 15:00 o 15:30).'
  }
  if (!entrada.hasta.trim()) {
    errores['turno.hasta'] = 'Indica la hora de fin.'
  } else if (!regexHoraMedia.test(entrada.hasta.trim())) {
    errores['turno.hasta'] = 'Usa horas en punto o y media (ej. 18:00 o 18:30).'
  }
  if (
    !errores['turno.desde'] &&
    !errores['turno.hasta'] &&
    entrada.desde >= entrada.hasta
  ) {
    errores['turno.hasta'] = 'La hora de fin debe ser después de la de inicio.'
  }

  const textoPago = entrada.pagoPorDia.trim().replace(',', '.')
  const pago = Number(textoPago)
  if (!textoPago) {
    errores.pagoPorDia = 'Escribe el pago por día.'
  } else if (!/^\d+(\.\d{1,2})?$/.test(textoPago) || Number.isNaN(pago)) {
    errores.pagoPorDia = 'Usa un monto válido con hasta dos decimales.'
  } else if (pago < 1 || pago > 500) {
    errores.pagoPorDia = 'El pago por día debe estar entre $1 y $500.'
  }

  const errorFoto = validarFoto(entrada.foto)
  if (errorFoto) errores.foto = errorFoto

  if (Object.keys(errores).length > 0) return { errores }

  const turno: Esquemas['Turno'] =
    entrada.tipoTurno === 'SEMANAL'
      ? { tipo: 'SEMANAL', dia: entrada.dia, desde: entrada.desde, hasta: entrada.hasta }
      : { tipo: 'UNICO', fecha: entrada.fecha, desde: entrada.desde, hasta: entrada.hasta }

  return {
    errores,
    datos: {
      titulo,
      descripcion,
      categoria: entrada.categoria,
      habilidades,
      turno,
      pagoPorDia: pago,
      formaDePago: entrada.formaDePago,
    },
  }
}

export interface ResultadoPublicarOferta {
  oferta: Oferta
  fotoSubida: boolean
  errorFoto?: unknown
}

/** Crea la oferta solo una vez; si falla la foto, al reintentar sube únicamente la foto. */
export async function publicarOfertaConFoto(opciones: {
  ofertaYaCreada: Oferta | null
  datos?: OfertaNueva
  foto: File | null
  crearOferta: (datos: OfertaNueva) => Promise<Oferta>
  subirFoto: (ofertaId: number, foto: File) => Promise<unknown>
}): Promise<ResultadoPublicarOferta> {
  const oferta =
    opciones.ofertaYaCreada ??
    (await opciones.crearOferta(
      opciones.datos ??
        (() => {
          throw new Error('Faltan los datos de la oferta.')
        })(),
    ))

  if (!opciones.foto) return { oferta, fotoSubida: true }

  try {
    await opciones.subirFoto(oferta.id, opciones.foto)
    return { oferta, fotoSubida: true }
  } catch (errorFoto) {
    return { oferta, fotoSubida: false, errorFoto }
  }
}

export interface EntradaNegocio {
  nombreNegocio: string
  tipo: string
  barrio: string
  direccion: string
  buscaAyudaEn: string[]
  estilos: Esquemas['Estilo'][]
  promesas: Esquemas['Promesa'][]
  pideRevisionDe: RevisionPedible[]
}

export function validarNegocio(
  entrada: EntradaNegocio,
  tiposValidos?: string[],
  barriosValidos?: string[],
): { datos?: NegocioEditable; errores: Record<string, string> } {
  const errores: Record<string, string> = {}
  const nombreNegocio = entrada.nombreNegocio.trim()
  const tipo = entrada.tipo.trim()
  const barrio = entrada.barrio.trim()
  const direccion = entrada.direccion.trim()

  if (!nombreNegocio) {
    errores.nombreNegocio = 'Escribe el nombre del negocio.'
  } else if (nombreNegocio.length < 2) {
    errores.nombreNegocio = 'El nombre del negocio lleva al menos 2 letras.'
  } else if (nombreNegocio.length > 80) {
    errores.nombreNegocio = 'El nombre del negocio admite hasta 80 letras.'
  }

  if (!tipo || (tiposValidos && tiposValidos.length > 0 && !tiposValidos.includes(tipo))) {
    errores.tipo = 'Elige el tipo de negocio.'
  }

  if (!barrio || (barriosValidos && barriosValidos.length > 0 && !barriosValidos.includes(barrio))) {
    errores.barrio = 'Elige un barrio de Quito.'
  }

  if (!direccion) {
    errores.direccion = 'Escribe la dirección del local.'
  } else if (direccion.length < 5) {
    errores.direccion = 'La dirección lleva al menos 5 caracteres.'
  } else if (direccion.length > 160) {
    errores.direccion = 'La dirección admite hasta 160 caracteres.'
  }

  const buscaAyudaEn = entrada.buscaAyudaEn.map((item) => item.trim()).filter(Boolean)
  const ayudasUnicas = new Set(buscaAyudaEn.map((item) => item.toLowerCase()))
  if (buscaAyudaEn.length < 1) {
    errores.buscaAyudaEn = 'Elige al menos una ayuda que necesites.'
  } else if (buscaAyudaEn.length > 15) {
    errores.buscaAyudaEn = 'Puedes agregar hasta 15 ayudas.'
  } else if (buscaAyudaEn.some((item) => item.length > 24)) {
    errores.buscaAyudaEn = 'Cada ayuda lleva de 1 a 24 caracteres.'
  } else if (ayudasUnicas.size !== buscaAyudaEn.length) {
    errores.buscaAyudaEn = 'No repitas lo que buscas.'
  }

  const estilosUnicos = new Set(entrada.estilos)
  const parRepetido = PARES_DE_ESTILOS.some(([a, b]) => estilosUnicos.has(a) && estilosUnicos.has(b))
  if (entrada.estilos.length !== 5) {
    errores.estilos = 'Elige exactamente 5 estilos de trabajo.'
  } else if (entrada.estilos.some((e) => !ESTILOS_NEGOCIO.includes(e))) {
    errores.estilos = 'Elige estilos de la lista.'
  } else if (estilosUnicos.size !== entrada.estilos.length) {
    errores.estilos = 'No repitas estilos.'
  } else if (parRepetido) {
    errores.estilos = 'Elige solo una opción de cada par de estilos.'
  }

  const promesasUnicas = new Set(entrada.promesas)
  if (entrada.promesas.some((p) => !PROMESAS_NEGOCIO.includes(p))) {
    errores.promesas = 'Elige promesas de la lista.'
  } else if (promesasUnicas.size !== entrada.promesas.length) {
    errores.promesas = 'No repitas promesas.'
  }

  const revisionesUnicas = new Set(entrada.pideRevisionDe)
  if (entrada.pideRevisionDe.some((r) => !REVISIONES_PEDIBLES.includes(r))) {
    errores.pideRevisionDe = 'Elige si quieres revisar la identidad o la dirección.'
  } else if (revisionesUnicas.size !== entrada.pideRevisionDe.length) {
    errores.pideRevisionDe = 'No repitas la misma revisión.'
  }

  if (Object.keys(errores).length > 0) return { errores }

  return {
    errores,
    datos: {
      nombreNegocio,
      tipo,
      barrio,
      direccion,
      buscaAyudaEn,
      estilos: entrada.estilos,
      promesas: entrada.promesas,
      ...(entrada.pideRevisionDe.length > 0 ? { pideRevisionDe: entrada.pideRevisionDe } : {}),
    },
  }
}

export interface EntradaCalificacion {
  nota: string
  etiquetas: EtiquetaDeCalificacion[]
  comentario: string
}

export function validarCalificacion(entrada: EntradaCalificacion): {
  datos?: CalificacionNueva
  errores: Record<string, string>
} {
  const errores: Record<string, string> = {}
  const textoNota = entrada.nota.trim()
  const numeroNota = Number(textoNota)

  if (!textoNota) {
    errores.nota = 'Elige una nota entera del 1 al 5.'
  } else if (
    !/^\d+$/.test(textoNota) ||
    !Number.isInteger(numeroNota) ||
    numeroNota < 1 ||
    numeroNota > 5
  ) {
    errores.nota = 'La nota debe ser un número entero del 1 al 5 (sin decimales).'
  }

  const unicas = new Set(entrada.etiquetas)
  if (entrada.etiquetas.length > 4) {
    errores.etiquetas = 'Puedes elegir hasta 4 etiquetas.'
  } else if (entrada.etiquetas.some((item) => !ETIQUETAS_EMPLEADOR.includes(item))) {
    errores.etiquetas = 'Elige etiquetas válidas para el estudiante.'
  } else if (unicas.size !== entrada.etiquetas.length) {
    errores.etiquetas = 'No repitas etiquetas.'
  }

  const comentario = entrada.comentario.trim()
  if (comentario.length > 300) {
    errores.comentario = 'El comentario admite hasta 300 caracteres.'
  }

  if (Object.keys(errores).length > 0) return { errores }

  return {
    errores,
    datos: {
      nota: numeroNota,
      etiquetas: entrada.etiquetas,
      comentario: comentario || undefined,
    },
  }
}