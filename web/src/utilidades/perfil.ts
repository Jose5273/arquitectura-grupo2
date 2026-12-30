import type { components } from '../api/tipos'
import { validarClases } from '../validadores/horario'
import {
  type DatosDeCarrera,
  validarCarrera,
  validarHabilidades,
  validarSector,
} from '../validadores/perfil'

type Esquemas = components['schemas']
type Catalogos = Esquemas['Catalogos']
type Clase = Esquemas['Clase']
type EstudianteEditable = Esquemas['EstudianteEditable']

export interface BorradorDePerfil {
  carrera: DatosDeCarrera
  habilidades: string[]
  clases: Clase[]
  sector: string | null
}

/** Convierte el perfil cargado de GET /estudiantes/yo en estado editable del formulario. */
export function borradorDesdePerfil(perfil: EstudianteEditable): BorradorDePerfil {
  return {
    carrera: {
      carrera: perfil.carrera,
      semestre: perfil.semestre,
      fechaNacimiento: perfil.fechaNacimiento,
    },
    habilidades: [...perfil.habilidades],
    clases: perfil.clases.map((clase) => ({ ...clase })),
    sector: perfil.sector ?? null,
  }
}

/**
 * Arma el cuerpo completo de PUT /estudiantes/yo.
 * Conserva `elecciones` y cualquier campo no editado, y envía `sector: null` al quitarlo.
 */
export function armarPerfilCompleto(
  original: EstudianteEditable,
  borrador: BorradorDePerfil,
): EstudianteEditable {
  return {
    carrera: borrador.carrera.carrera,
    semestre: borrador.carrera.semestre ?? original.semestre,
    fechaNacimiento: borrador.carrera.fechaNacimiento || original.fechaNacimiento,
    habilidades: borrador.habilidades,
    sector: borrador.sector,
    clases: borrador.clases,
    elecciones: [...original.elecciones],
  }
}

/** Conserva todo el perfil actual y reemplaza únicamente las elecciones del juego. */
export function perfilConElecciones(
  original: EstudianteEditable,
  elecciones: Esquemas['Gusto'][],
): EstudianteEditable {
  return {
    ...original,
    clases: original.clases.map((c) => ({ ...c })),
    habilidades: [...original.habilidades],
    elecciones: [...elecciones],
  }
}

/** Valida los campos editables de /perfil reutilizando las reglas de validadores/. */
export function validarEdicionDePerfil(
  borrador: BorradorDePerfil,
  catalogos: Pick<Catalogos, 'carreras' | 'barrios'>,
  hoy: string,
): Record<string, string> {
  const nombresDeCarreras = catalogos.carreras.map((una) => una.nombre)
  const nombresDeBarrios = catalogos.barrios.map((uno) => uno.nombre)
  const errores: Record<string, string> = {
    ...validarCarrera(borrador.carrera, nombresDeCarreras, hoy),
  }
  const errorHabilidades = validarHabilidades(borrador.habilidades)
  if (errorHabilidades) errores.habilidades = errorHabilidades
  const errorClases = validarClases(borrador.clases)
  if (errorClases) errores.clases = errorClases
  const errorSector = validarSector(borrador.sector, nombresDeBarrios)
  if (errorSector) errores.sector = errorSector
  return errores
}

/** «Estudiante de Sistemas de Información, 7.º semestre». */
export function formatearOcupacion(carrera: string, semestre: number): string {
  return `Estudiante de ${carrera}, ${semestre}.º semestre`
}

/** «4 trabajos realizados» / «1 trabajo realizado» / «Todavía ninguno». */
export function formatearExperiencia(cantidad: number): string {
  if (cantidad <= 0) return 'Todavía ninguno'
  return cantidad === 1 ? '1 trabajo realizado' : `${cantidad} trabajos realizados`
}

/** El sector siempre aclara que es privado. */
export function formatearSectorPrivado(sector: string | null | undefined): string {
  return sector ? `${sector}. Solo tú lo ves` : 'Prefiero no decirlo. Solo tú lo ves'
}

/** Quita una oferta de la página de guardados y actualiza el total sin mutar la lista original. */
export function quitarDeGuardados(
  pagina: Esquemas['PaginaDeRecomendaciones'],
  ofertaId: number,
): Esquemas['PaginaDeRecomendaciones'] {
  const elementos = pagina.elementos.filter((una) => una.oferta.id !== ofertaId)
  const quitadas = pagina.elementos.length - elementos.length
  return {
    ...pagina,
    elementos,
    total: Math.max(0, pagina.total - quitadas),
  }
}
