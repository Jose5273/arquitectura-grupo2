import type { components } from '../tipos'
import { negocios } from './cuentas'

type Esquemas = components['schemas']

export const crearOferta = (
  id: number,
  negocio: Esquemas['Negocio'],
  datos: Esquemas['OfertaNueva'],
): Esquemas['Oferta'] => ({
  ...datos,
  id,
  estado: 'PUBLICADA',
  negocioId: negocio.id,
  nombreNegocio: negocio.nombreNegocio,
  barrio: negocio.barrio,
  fotoUrl: null,
  pagoMensualEstimado: datos.turno.tipo === 'SEMANAL' ? datos.pagoPorDia * 4 : null,
  publicadaEn: new Date().toISOString(),
})

const [libreria, cafeteria, minimarket] = negocios

export const ofertas: Esquemas['Oferta'][] = [
  crearOferta(1, libreria, {
    titulo: 'Soporte técnico en una librería',
    descripcion: 'Revisar las dos computadoras y la red del local.',
    tareas: ['Limpiar los equipos', 'Revisar la red'],
    categoria: 'SOPORTE_TECNICO',
    habilidades: ['Computadoras', 'Redes'],
    turno: { tipo: 'SEMANAL', dia: 'MARTES', desde: '14:00', hasta: '18:00' },
    pagoPorDia: 15,
    formaDePago: 'TRANSFERENCIA',
  }),
  crearOferta(2, cafeteria, {
    titulo: 'Página web para una cafetería',
    descripcion: 'Una página sencilla con el menú y la ubicación.',
    categoria: 'PAGINAS_WEB',
    habilidades: ['Páginas web'],
    turno: { tipo: 'UNICO', fecha: '2027-01-16', desde: '09:00', hasta: '13:00' },
    pagoPorDia: 25,
    formaDePago: 'EFECTIVO',
  }),
  crearOferta(3, minimarket, {
    titulo: 'Inventario de un minimarket',
    descripcion: 'Contar los productos y pasarlos a una hoja de Excel.',
    categoria: 'INVENTARIO',
    habilidades: ['Excel', 'Inventario'],
    turno: { tipo: 'SEMANAL', dia: 'LUNES', desde: '10:00', hasta: '13:00' },
    pagoPorDia: 12,
    formaDePago: 'EFECTIVO',
  }),
  {
    ...crearOferta(4, cafeteria, {
      titulo: 'Arreglar la impresora de una cafetería',
      descripcion: 'La impresora de facturas no responde.',
      categoria: 'SOPORTE_TECNICO',
      habilidades: ['Computadoras'],
      turno: { tipo: 'UNICO', fecha: '2026-12-12', desde: '09:00', hasta: '11:00' },
      pagoPorDia: 20,
      formaDePago: 'EFECTIVO',
    }),
    estado: 'CERRADA',
  },
]

type Resultado = Pick<Esquemas['Recomendacion'], 'afinidad' | 'choque' | 'cercaDeTuCasa'>

/** Los puntajes 67, 81 y 58 son los ejemplos resueltos del contrato. */
const resultados: Record<number, Resultado> = {
  1: { afinidad: { total: 67, habilidades: 20, experiencia: 20, cercania: 12, gustos: 15 }, choque: null, cercaDeTuCasa: false },
  2: { afinidad: { total: 81, habilidades: 40, experiencia: 12, cercania: 19, gustos: 10 }, choque: null, cercaDeTuCasa: true },
  3: { afinidad: { total: 58, habilidades: 20, experiencia: 12, cercania: 18, gustos: 8 }, choque: { tipo: 'CLASE', con: 'Programación Web' }, cercaDeTuCasa: true },
}

const sinCalcular: Resultado = {
  afinidad: { total: 34, habilidades: 12, experiencia: 12, cercania: 6, gustos: 4 },
  choque: null,
  cercaDeTuCasa: false,
}

export const resultadoDe = (ofertaId: number) => resultados[ofertaId] ?? sinCalcular
