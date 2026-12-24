import { ErrorDeApi } from '../errores'
import type { components } from '../tipos'
import { buscar } from './buscar'
import { estado, postulante, type Postulacion } from './estado'
import type { Ejemplos } from './index'
import { resultadoDe } from './ofertas'

type Calificacion = components['schemas']['Calificacion']

const conOferta = (una: Postulacion) => ({ ...una, oferta: buscar(estado.ofertas, una.ofertaId) })
const conPostulante = (una: Postulacion) => ({ ...una, postulante: postulante() })
const cambioNoPermitido = () =>
  new ErrorDeApi('CAMBIO_NO_PERMITIDO', 'Ese cambio ya no se puede hacer.')

export const operacionesDePostulaciones = {
  'post /postulaciones': ({ cuerpo: { ofertaId } }) => {
    const oferta = buscar(estado.ofertas, ofertaId)
    const { afinidad, choque } = resultadoDe(ofertaId)
    if (estado.postulaciones.some((una) => una.ofertaId === ofertaId)) {
      throw new ErrorDeApi('YA_POSTULASTE', 'Ya postulaste a este trabajo.')
    }
    if (oferta.estado === 'CERRADA') throw new ErrorDeApi('OFERTA_CERRADA', 'Ya eligieron a otra persona.')
    if (choque) throw new ErrorDeApi('CHOCA_CON_HORARIO', `Choca con ${choque.con}.`)
    const nueva: Postulacion = {
      id: estado.siguienteId++,
      ofertaId,
      estado: 'ENVIADA',
      afinidad,
      enviadaEn: new Date().toISOString(),
    }
    estado.postulaciones.unshift(nueva)
    return conOferta(nueva)
  },
  'get /postulaciones/enviadas': ({ consulta }) =>
    estado.postulaciones
      .filter((una) => !consulta?.estado || una.estado === consulta.estado)
      .map(conOferta),
  'get /postulaciones/recibidas': ({ consulta }) =>
    estado.postulaciones.filter((una) => una.ofertaId === consulta.ofertaId).map(conPostulante),

  'put /postulaciones/{postulacionId}/estado': ({ ruta, cuerpo }) => {
    const postulacion = buscar(estado.postulaciones, ruta.postulacionId)
    const oferta = buscar(estado.ofertas, postulacion.ofertaId)
    const trabajo = estado.trabajos.find((uno) => uno.oferta.id === oferta.id)
    if (cuerpo.estado === 'ENVIADA') {
      if (trabajo && trabajo.estado !== 'POR_EMPEZAR') throw cambioNoPermitido()
      estado.trabajos = estado.trabajos.filter((uno) => uno !== trabajo)
      oferta.estado = 'PUBLICADA'
    } else if (postulacion.estado !== 'ENVIADA') {
      throw cambioNoPermitido()
    } else if (cuerpo.estado === 'ACEPTADA') {
      const { id, nombre, fotoUrl } = estado.estudiante
      oferta.estado = 'CERRADA'
      estado.trabajos.unshift({
        id: estado.siguienteId++,
        estado: 'POR_EMPEZAR',
        oferta,
        estudiante: { id, nombre, fotoUrl },
        direccion: estado.empleador.direccion ?? 'Calle de ejemplo N24-10',
        puedoCalificar: false,
      })
    }
    postulacion.estado = cuerpo.estado
    return conPostulante(postulacion)
  },

  'get /trabajos': ({ consulta }) =>
    estado.trabajos.filter((uno) => !consulta?.estado || uno.estado === consulta.estado),
  'put /trabajos/{trabajoId}/estado': ({ ruta, cuerpo }) => {
    const trabajo = buscar(estado.trabajos, ruta.trabajoId)
    const esUnico = trabajo.oferta.turno.tipo === 'UNICO'
    const siguiente = trabajo.estado === 'POR_EMPEZAR' && !esUnico ? 'EN_CURSO' : 'TERMINADO'
    if (trabajo.estado === 'TERMINADO' || cuerpo.estado !== siguiente) throw cambioNoPermitido()
    return Object.assign(trabajo, { estado: siguiente, puedoCalificar: true })
  },

  'get /trabajos/{trabajoId}/calificaciones': ({ ruta }) =>
    estado.periodos.get(buscar(estado.trabajos, ruta.trabajoId).id) ?? [],
  'post /trabajos/{trabajoId}/calificaciones': ({ ruta, cuerpo }) => {
    const trabajo = buscar(estado.trabajos, ruta.trabajoId)
    if (trabajo.estado === 'POR_EMPEZAR') {
      throw new ErrorDeApi('TRABAJO_SIN_EMPEZAR', 'Podrás calificar cuando empiece.')
    }
    if (!trabajo.puedoCalificar) {
      throw new ErrorDeApi('YA_CALIFICASTE', 'Ya enviaste tu nota de este periodo.')
    }
    const enviadaEn = new Date().toISOString()
    const mia: Calificacion = {
      ...cuerpo,
      autor: estado.estudiante.nombre,
      tituloDelTrabajo: trabajo.oferta.titulo,
      enviadaEn,
    }
    const periodo = { periodo: enviadaEn.slice(0, 7), mia, delOtro: null, visible: false }
    estado.periodos.set(trabajo.id, [periodo])
    trabajo.puedoCalificar = false
    return periodo
  },
  'get /calificaciones': () => [
    {
      nota: 5,
      etiquetas: ['FUE_PUNTUAL', 'RESUELVE_SOLO'],
      comentario: 'Dejó todo funcionando.',
      autor: 'Cafetería La Gasca',
      tituloDelTrabajo: 'Arreglar la impresora de una cafetería',
      enviadaEn: '2026-12-13T09:00:00-05:00',
    },
  ],
} satisfies Partial<Ejemplos>
