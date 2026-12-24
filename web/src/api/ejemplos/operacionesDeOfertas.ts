import { ErrorDeApi } from '../errores'
import { buscar, paginar } from './buscar'
import { catalogos } from './cuentas'
import { estado, recomendar } from './estado'
import type { Ejemplos } from './index'
import { crearOferta } from './ofertas'

const simplificar = (texto: string) =>
  texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

export const operacionesDeOfertas = {
  'post /ofertas': ({ cuerpo }) => {
    const { negocio } = estado.empleador
    if (!negocio) throw new ErrorDeApi('PERFIL_INCOMPLETO', 'Completa tu perfil para seguir.')
    const oferta = crearOferta(estado.siguienteId++, negocio, cuerpo)
    estado.ofertas.unshift(oferta)
    return oferta
  },
  'get /ofertas/mias': ({ consulta }) =>
    paginar(estado.ofertas.filter((una) => una.negocioId === estado.empleador.negocio?.id), consulta),
  'get /ofertas/{ofertaId}': ({ ruta }) => buscar(estado.ofertas, ruta.ofertaId),
  'put /ofertas/{ofertaId}/foto': ({ ruta }) =>
    Object.assign(buscar(estado.ofertas, ruta.ofertaId), { fotoUrl: '/logo.png' }),

  'get /recomendaciones': ({ consulta = {} }) => {
    const { texto = '', soloCaben, deMiCarrera, soloGuardadas } = consulta
    const { perfil } = estado.estudiante
    if (!perfil) throw new ErrorDeApi('PERFIL_INCOMPLETO', 'Completa tu perfil para seguir.')
    const carrera = catalogos.carreras.find((una) => una.nombre === perfil.carrera)
    const encontradas = estado.ofertas
      .filter((una) => una.estado === 'PUBLICADA')
      .map(recomendar)
      .filter(({ oferta, choque, guardada }) => {
        const donde = simplificar(`${oferta.titulo} ${oferta.barrio} ${oferta.nombreNegocio}`)
        return (
          donde.includes(simplificar(texto)) &&
          (!soloCaben || !choque) &&
          (!soloGuardadas || guardada) &&
          (!deMiCarrera || oferta.habilidades.some((una) => carrera?.habilidades.includes(una)))
        )
      })
      .sort(
        (a, b) =>
          Number(a.choque !== null) - Number(b.choque !== null) ||
          b.afinidad.total - a.afinidad.total ||
          a.oferta.id - b.oferta.id,
      )
    return paginar(encontradas, consulta)
  },
  'get /recomendaciones/{ofertaId}': ({ ruta }) => recomendar(buscar(estado.ofertas, ruta.ofertaId)),

  'put /guardados/{ofertaId}': ({ ruta }) => {
    estado.guardadas.add(buscar(estado.ofertas, ruta.ofertaId).id)
    return undefined
  },
  'delete /guardados/{ofertaId}': ({ ruta }) => {
    estado.guardadas.delete(ruta.ofertaId)
    return undefined
  },
} satisfies Partial<Ejemplos>
