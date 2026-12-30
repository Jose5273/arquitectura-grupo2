import type { components } from '../tipos'
import { empleador, estudiante, negocios } from './cuentas'
import { crearOferta, ofertas, resultadoDe } from './ofertas'

type Esquemas = components['schemas']
export type Postulacion = Esquemas['Postulacion']

const ofertaTerminadaPorCalificar: Esquemas['Oferta'] = {
  ...crearOferta(6, negocios[2], {
    titulo: 'Instalar el punto de cobro',
    descripcion: 'Configurar el lector de tarjetas y hacer pruebas de venta.',
    categoria: 'SOPORTE_TECNICO',
    habilidades: ['Computadoras'],
    turno: { tipo: 'UNICO', fecha: '2026-12-19', desde: '09:00', hasta: '11:00' },
    pagoPorDia: 20,
    formaDePago: 'EFECTIVO',
  }),
  estado: 'CERRADA',
}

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
      oferta: ofertaTerminadaPorCalificar,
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
    {
      id: 3,
      estado: 'TERMINADO',
      oferta: ofertas[3],
      estudiante: { id: estudiante.id, nombre: estudiante.nombre, fotoUrl: estudiante.fotoUrl },
      direccion: 'Av. La Gasca N23-40',
      puedoCalificar: false,
    },
  ] as Esquemas['Trabajo'][],
  periodos: new Map<number, Esquemas['PeriodoCalificado'][]>([
    [
      3,
      [
        {
          periodo: '2026-12',
          visible: true,
          mia: {
            nota: 5,
            etiquetas: ['PAGO_A_TIEMPO', 'BUEN_AMBIENTE'],
            comentario: 'Todo claro desde el inicio.',
            autor: estudiante.nombre,
            tituloDelTrabajo: ofertas[3].titulo,
            enviadaEn: '2026-12-13T08:30:00-05:00',
          },
          delOtro: {
            nota: 5,
            etiquetas: ['FUE_PUNTUAL', 'RESUELVE_SOLO'],
            comentario: 'Dejó todo funcionando.',
            autor: 'Cafetería La Gasca',
            tituloDelTrabajo: ofertas[3].titulo,
            enviadaEn: '2026-12-13T09:00:00-05:00',
          },
        },
      ],
    ],
  ]),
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
