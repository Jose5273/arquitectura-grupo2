import type { components } from '../../api/tipos'

export {
  nombreDeCategoria,
  nombreDeEstilo,
  nombreDePago,
  nombreDePromesa,
  nombreDeRevision,
} from '../../utilidades/formatos'

type Esquemas = components['schemas']
export type Dia = Esquemas['Dia']
export type Estilo = Esquemas['Estilo']
export type EstadoDeOferta = Esquemas['Oferta']['estado']
export type EstadoDePostulacion = Esquemas['EstadoDePostulacion']
export type EstadoDeTrabajo = Esquemas['EstadoDeTrabajo']
export type EtiquetaDeCalificacion = NonNullable<Esquemas['CalificacionNueva']['etiquetas']>[number]
export type RevisionPedible = NonNullable<Esquemas['NegocioEditable']['pideRevisionDe']>[number]

export const DIAS: Dia[] = ['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO', 'DOMINGO']

const NOMBRES_DIA: Record<Dia, string> = {
  LUNES: 'Lunes',
  MARTES: 'Martes',
  MIERCOLES: 'Miércoles',
  JUEVES: 'Jueves',
  VIERNES: 'Viernes',
  SABADO: 'Sábado',
  DOMINGO: 'Domingo',
}

const NOMBRES_ESTADO_OFERTA: Record<EstadoDeOferta, string> = {
  PUBLICADA: 'Publicada',
  CERRADA: 'Cerrada',
}

const NOMBRES_ESTADO_POSTULACION: Record<EstadoDePostulacion, string> = {
  ENVIADA: 'Por revisar',
  ACEPTADA: 'Aceptada',
  RECHAZADA: 'Rechazada',
}

const NOMBRES_ESTADO_TRABAJO: Record<EstadoDeTrabajo, string> = {
  POR_EMPEZAR: 'Por empezar',
  EN_CURSO: 'En curso',
  TERMINADO: 'Terminado',
}

const NOMBRES_ETIQUETA: Record<EtiquetaDeCalificacion, string> = {
  RESPETO_MIS_CLASES: 'Respetó mis clases',
  PAGO_A_TIEMPO: 'Pagó a tiempo',
  EXPLICO_BIEN: 'Explicó bien',
  BUEN_AMBIENTE: 'Buen ambiente',
  FUE_PUNTUAL: 'Fue puntual',
  APRENDE_RAPIDO: 'Aprende rápido',
  RESUELVE_SOLO: 'Resuelve solo',
  TRATA_BIEN: 'Trata bien',
}

const NOMBRES_REVISION: Record<RevisionPedible, string> = {
  IDENTIDAD: 'Identidad',
  DIRECCION: 'Dirección',
}

export const ETIQUETAS_EMPLEADOR: EtiquetaDeCalificacion[] = [
  'FUE_PUNTUAL',
  'APRENDE_RAPIDO',
  'RESUELVE_SOLO',
  'TRATA_BIEN',
]

/** Cinco pares opuestos del contrato: una opción por ronda. */
export const PARES_DE_ESTILOS: readonly (readonly [Estilo, Estilo])[] = [
  ['EXPLICA_AL_INICIO', 'DEJA_DESCUBRIR'],
  ['CON_MOVIMIENTO', 'TRANQUILO'],
  ['BUSCA_EXPERIENCIA', 'ENSENA_DESDE_CERO'],
  ['HORARIO_CONVERSABLE', 'HORARIO_FIJO'],
  ['EN_EQUIPO', 'A_TU_RITMO'],
]

export const ESTILOS_NEGOCIO: Estilo[] = PARES_DE_ESTILOS.flat()

export const PROMESAS_NEGOCIO: Esquemas['Promesa'][] = [
  'FALTAR_EN_EXAMENES',
  'DA_ALMUERZO',
  'PAGA_EL_MISMO_DIA',
]

export const REVISIONES_PEDIBLES: RevisionPedible[] = ['IDENTIDAD', 'DIRECCION']

/** Sugerencias de la pantalla 12 del Figma (todas hasta 24 caracteres). */
export const SUGERENCIAS_AYUDA: string[] = [
  'Computadoras',
  'Páginas web',
  'Inventario',
  'Excel',
  'Bases de datos',
  'Programación',
  'Redes',
  'Facturación',
  'Cuentas',
  'Ventas',
  'Atención al público',
  'Enseñar',
  'Matemática',
  'Lectura',
  'Inglés',
  'Fotografía',
  'Redes sociales',
  'Video',
  'Audio',
  'Primeros auxilios',
  'Orden de fichas',
]

export const primerNombre = (nombreCompleto: string) =>
  nombreCompleto.trim().split(/\s+/)[0] || nombreCompleto.trim()

export const nombreDeDia = (dia: Dia) => NOMBRES_DIA[dia]
export const nombreDeEstadoDeOferta = (estado: EstadoDeOferta) => NOMBRES_ESTADO_OFERTA[estado]
export const nombreDeEstadoDePostulacion = (estado: EstadoDePostulacion) =>
  NOMBRES_ESTADO_POSTULACION[estado]
export const nombreDeEstadoDeTrabajo = (estado: EstadoDeTrabajo) => NOMBRES_ESTADO_TRABAJO[estado]
export const nombreDeEtiqueta = (etiqueta: EtiquetaDeCalificacion) => NOMBRES_ETIQUETA[etiqueta]
export const nombreDeRevisionPedible = (revision: RevisionPedible) => NOMBRES_REVISION[revision]