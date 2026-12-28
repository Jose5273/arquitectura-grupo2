import type { components } from '../tipos'
import { empleador, estudiante, negocios } from './cuentas'
import { crearOferta, ofertas, resultadoDe } from './ofertas'

type Esquemas = components['schemas']
export type Postulacion = Esquemas['Postulacion']

/** Lo que cambia al usar la web con ejemplos. */
// shortcut: vive en memoria y vuelve al inicio al recargar; guardarlo si las pantallas lo necesitan.
export const estado = {
  estudiante,
  empleador,
  ofertas,
  guardadas: new Set<number>([1]),
  postulaciones: [
    { id: 1, ofertaId: 1, estado: 'ENVIADA', afinidad: resultadoDe(1).afinidad, enviadaEn: '2026-12-22T10:00:00-05:00' },
  ] as Postulacion[],
  trabajos: [
    {
      id: 1,
      estado: 'TERMINADO',
      oferta: ofertas[3],
      estudiante: { id: estudiante.id, nombre: estudiante.nombre, fotoUrl: estudiante.fotoUrl },
      direccion: 'Calle de ejemplo Oe5-20',
      puedoCalificar: true,
    },
    {
      id: 2,
      estado: 'EN_CURSO',
      oferta: {
        ...crearOferta(5, negocios[0], {
          titulo: 'Ordenar el catálogo de una librería',
          descripcion: 'Pasar los libros nuevos a la hoja de Excel.',
          categoria: 'INVENTARIO',
          habilidades: ['Excel'],
          turno: { tipo: 'SEMANAL', dia: 'JUEVES', desde: '15:00', hasta: '18:00' },
          pagoPorDia: 14,
          formaDePago: 'EFECTIVO',
        }),
        estado: 'CERRADA',
      },
      estudiante: { id: estudiante.id, nombre: estudiante.nombre, fotoUrl: estudiante.fotoUrl },
      direccion: 'Calle de ejemplo N24-10',
      puedoCalificar: true,
    },
  ] as Esquemas['Trabajo'][],
  periodos: new Map<number, Esquemas['PeriodoCalificado'][]>(),
  siguienteId: 100,
}

export const recomendar = (oferta: Esquemas['Oferta']): Esquemas['Recomendacion'] => ({
  oferta,
  ...resultadoDe(oferta.id),
  guardada: estado.guardadas.has(oferta.id),
})

export const postulante = (): Esquemas['Postulante'] => {
  const { id, nombre, fotoUrl, nota, perfil } = estado.estudiante
  return {
    id,
    nombre,
    fotoUrl,
    nota,
    carrera: perfil?.carrera ?? '',
    semestre: perfil?.semestre ?? 1,
    habilidades: perfil?.habilidades ?? [],
    historial: [{ titulo: 'Arreglar la impresora de una cafetería', nota: null }],
  }
}
