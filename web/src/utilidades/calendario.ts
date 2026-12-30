import type { components } from '../api/tipos'

type Esquemas = components['schemas']
type Clase = Esquemas['Clase']
type Trabajo = Esquemas['Trabajo']
type Dia = Esquemas['Dia']

// Índices de `getUTCDay`: 0 es domingo.
const DIAS: Dia[] = ['DOMINGO', 'LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO']

/** El día de la semana de una fecha `AAAA-MM-DD`, sin correrse por la zona horaria. */
export function diaDeLaSemana(fechaISO: string): Dia {
  const [anio, mes, dia] = fechaISO.split('-').map(Number)
  return DIAS[new Date(Date.UTC(anio, mes - 1, dia)).getUTCDay()]
}

/** `AAAA-MM-DD` con ceros a la izquierda, para comparar con las fechas del contrato. */
export function fechaISO(anio: number, mes: number, dia: number): string {
  return `${anio}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
}

/** Todas las fechas del mes (mes de 1 a 12), en orden. */
export function diasDelMes(anio: number, mes: number): string[] {
  const total = new Date(Date.UTC(anio, mes, 0)).getUTCDate()
  return Array.from({ length: total }, (_, indice) => fechaISO(anio, mes, indice + 1))
}

/** Las clases de esa fecha: las clases son semanales, así que manda el día de la semana. */
export function clasesDeUnDia(fecha: string, clases: Clase[]): Clase[] {
  const dia = diaDeLaSemana(fecha)
  return clases.filter((clase) => clase.dia === dia)
}

/**
 * Los trabajos de esa fecha. Un turno semanal ocurre cada semana ese día;
 * uno de un solo día, solo en su fecha. Es la misma comparación del choque.
 * Un semanal ya terminado no se repite; el de un solo día queda en su fecha.
 */
export function trabajosDeUnDia(fecha: string, trabajos: Trabajo[]): Trabajo[] {
  const dia = diaDeLaSemana(fecha)
  return trabajos.filter((trabajo) => {
    const turno = trabajo.oferta.turno
    return turno.tipo === 'SEMANAL'
      ? trabajo.estado !== 'TERMINADO' && turno.dia === dia
      : turno.fecha === fecha
  })
}

export type BloqueDeDia = {
  tipo: 'CLASE' | 'TRABAJO' | 'OFERTA'
  titulo: string
  desde: string
  hasta: string
}

/** Clases, trabajos activos y la oferta en ese día, ordenados por hora. */
export function bloquesDelDiaParaOferta(
  oferta: Pick<Esquemas['Oferta'], 'titulo' | 'turno'>,
  clases: Clase[],
  trabajos: Trabajo[],
): BloqueDeDia[] {
  const { turno } = oferta
  const dia = turno.tipo === 'SEMANAL' ? turno.dia : diaDeLaSemana(turno.fecha)
  const clasesDia: BloqueDeDia[] = clases
    .filter((c) => c.dia === dia)
    .map((c) => ({ tipo: 'CLASE', titulo: c.materia ?? 'Tu clase', desde: c.desde, hasta: c.hasta }))

  const trabajosActivos =
    turno.tipo === 'UNICO'
      ? trabajosDeUnDia(turno.fecha, trabajos).filter((t) => t.estado !== 'TERMINADO')
      : trabajos.filter(
          (t) =>
            t.estado !== 'TERMINADO' &&
            t.oferta.turno.tipo === 'SEMANAL' &&
            t.oferta.turno.dia === dia,
        )

  const trabajosDia: BloqueDeDia[] = trabajosActivos.map((t) => ({
    tipo: 'TRABAJO',
    titulo: t.oferta.titulo,
    desde: t.oferta.turno.desde,
    hasta: t.oferta.turno.hasta,
  }))

  const bloqueOferta: BloqueDeDia = {
    tipo: 'OFERTA',
    titulo: oferta.titulo,
    desde: turno.desde,
    hasta: turno.hasta,
  }

  return [...clasesDia, ...trabajosDia, bloqueOferta].sort(
    (a, b) => a.desde.localeCompare(b.desde) || a.hasta.localeCompare(b.hasta),
  )
}

/** Última clase del día que termina antes o a la hora de inicio del turno. */
export function claseAntesDelTurno(clases: Clase[], turno: Esquemas['Turno']): Clase | null {
  const dia = turno.tipo === 'SEMANAL' ? turno.dia : diaDeLaSemana(turno.fecha)
  const previas = clases
    .filter((c) => c.dia === dia && c.hasta <= turno.desde)
    .sort((a, b) => b.hasta.localeCompare(a.hasta))
  return previas[0] ?? null
}

/**
 * Próxima fecha `AAAA-MM-DD` en que ocurre el turno desde `desdeFechaISO` (incluida hoy).
 * En un turno de un solo día devuelve directamente su fecha.
 */
export function proximaFechaDeTurno(turno: Esquemas['Turno'], desdeFechaISO?: string): string {
  if (turno.tipo === 'UNICO') return turno.fecha
  let base = desdeFechaISO
  if (!base) {
    const hoy = new Date()
    base = fechaISO(hoy.getFullYear(), hoy.getMonth() + 1, hoy.getDate())
  }
  const [anio, mes, dia] = base.split('-').map(Number)
  for (let paso = 0; paso < 7; paso++) {
    const fecha = new Date(Date.UTC(anio, mes - 1, dia + paso))
    const iso = fechaISO(fecha.getUTCFullYear(), fecha.getUTCMonth() + 1, fecha.getUTCDate())
    if (diaDeLaSemana(iso) === turno.dia) return iso
  }
  return base
}
