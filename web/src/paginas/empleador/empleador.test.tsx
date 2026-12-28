import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { expect, test, vi } from 'vitest'
import type { components } from '../../api/tipos'
import { FormularioCalificacion } from './EquipoEmpleador'
import { AvisoFotoPendiente, ListaDeOfertas } from './InicioEmpleador'
import { FormularioNegocio, ListaDeCalificaciones } from './NegocioEmpleador'
import { ListaDePostulantes } from './PostulantesEmpleador'
import {
  publicarOfertaConFoto,
  validarCalificacion,
  validarNegocio,
  validarOferta,
} from './validaciones'

type Esquemas = components['schemas']

const ofertaBase: Esquemas['Oferta'] = {
  id: 10,
  estado: 'PUBLICADA',
  titulo: 'Soporte técnico en librería',
  descripcion: 'Ayuda con inventarios y mantenimiento básico de equipos.',
  categoria: 'SOPORTE_TECNICO',
  habilidades: ['Computadoras', 'Excel'],
  turno: { tipo: 'SEMANAL', dia: 'LUNES', desde: '14:00', hasta: '16:00' },
  pagoPorDia: 15,
  formaDePago: 'EFECTIVO',
  negocioId: 2,
  nombreNegocio: 'Librería Central',
  barrio: 'La Floresta',
  fotoUrl: null,
  pagoMensualEstimado: 60,
  publicadaEn: '2026-12-20T09:00:00-05:00',
}

const postulacionBase: Esquemas['PostulacionRecibida'] = {
  id: 7,
  ofertaId: 10,
  estado: 'ENVIADA',
  afinidad: { total: 84, habilidades: 35, experiencia: 15, cercania: 18, gustos: 16 },
  enviadaEn: '2026-12-21T10:00:00-05:00',
  postulante: {
    id: 3,
    nombre: 'Dani Pérez',
    carrera: 'Sistemas de Información',
    semestre: 6,
    habilidades: ['Excel', 'Computadoras'],
    nota: { promedio: 4.5, cantidad: 2 },
    historial: [{ titulo: 'Ayuda en inventario', nota: 5 }],
    fotoUrl: '/fotos/dani.png',
  },
}

const noop = () => {}

test('las pantallas de empleador usan componentes del proyecto y nombres legibles', () => {
  const ofertasHtml = renderToStaticMarkup(
    <MemoryRouter>
      <ListaDeOfertas ofertas={[ofertaBase]} />
    </MemoryRouter>,
  )
  expect(ofertasHtml).toContain('tarjeta')
  expect(ofertasHtml).toContain('etiqueta')
  expect(ofertasHtml).toContain('boton')
  expect(ofertasHtml).toContain('Soporte técnico')
  expect(ofertasHtml).toContain('Publicada')
  expect(ofertasHtml).toContain('Efectivo')
  expect(ofertasHtml).not.toContain('SOPORTE_TECNICO')
  expect(ofertasHtml).not.toContain('PUBLICADA')
  expect(ofertasHtml).not.toContain('LUNES')

  const negocioHtml = renderToStaticMarkup(
    <FormularioNegocio
      nombreNegocio="Librería Central"
      tipo="Librería"
      barrio="La Floresta"
      direccion="Av. 12 de Octubre y Colón"
      buscaAyudaEn={['Soporte técnico']}
      estilos={['EXPLICA_AL_INICIO']}
      promesas={['FALTAR_EN_EXAMENES']}
      pideRevisionDe={[]}
      tiposDeNegocio={['Librería']}
      barrios={['La Floresta']}
      error={{ campos: {} }}
      guardando={false}
      alCambiarNombre={noop}
      alCambiarTipo={noop}
      alCambiarBarrio={noop}
      alCambiarDireccion={noop}
      alCambiarBuscaAyudaEn={noop}
      alAlternarEstilo={noop}
      alAlternarPromesa={noop}
      alAlternarRevision={noop}
      alEnviar={noop}
    />,
  )
  expect(negocioHtml).toContain('Explica todo al inicio')
  expect(negocioHtml).toContain('Puede faltar en semana de exámenes')
  expect(negocioHtml).not.toContain('EXPLICA_AL_INICIO')
  expect(negocioHtml).not.toContain('FALTAR_EN_EXAMENES')

  const calificacionesHtml = renderToStaticMarkup(
    <ListaDeCalificaciones
      calificaciones={[
        {
          nota: 5,
          etiquetas: ['RESPETO_MIS_CLASES'],
          comentario: 'Muy buen trato',
          autor: 'Dani · Sistemas de Información',
          tituloDelTrabajo: 'Soporte técnico en librería',
          enviadaEn: '2026-12-22T12:00:00-05:00',
        },
      ]}
    />,
  )
  expect(calificacionesHtml).toContain('Respetó mis clases')
  expect(calificacionesHtml).not.toContain('RESPETO_MIS_CLASES')
})

test('la lista de ofertas pide la foto subida a la API', () => {
  vi.stubEnv('VITE_API_URL', 'http://localhost:8081/v1')
  const html = renderToStaticMarkup(
    <MemoryRouter>
      <ListaDeOfertas ofertas={[{ ...ofertaBase, fotoUrl: '/fotos/a.png' }]} />
    </MemoryRouter>,
  )
  vi.unstubAllEnvs()
  expect(html).toContain('src="http://localhost:8081/v1/fotos/a.png"')
})

test('la nota solo permite enteros del 1 al 5 y el formulario expone step=1', () => {
  expect(validarCalificacion({ nota: '4.5', etiquetas: [], comentario: '' }).errores.nota).toBeTruthy()
  expect(validarCalificacion({ nota: '0', etiquetas: [], comentario: '' }).errores.nota).toBeTruthy()
  expect(validarCalificacion({ nota: '6', etiquetas: [], comentario: '' }).errores.nota).toBeTruthy()
  expect(validarCalificacion({ nota: '', etiquetas: [], comentario: '' }).errores.nota).toBeTruthy()

  const valida = validarCalificacion({ nota: '4', etiquetas: ['FUE_PUNTUAL'], comentario: 'Excelente' })
  expect(valida.errores).toEqual({})
  expect(valida.datos).toEqual({ nota: 4, etiquetas: ['FUE_PUNTUAL'], comentario: 'Excelente' })

  const html = renderToStaticMarkup(
    <FormularioCalificacion
      nota="4.5"
      etiquetas={['FUE_PUNTUAL']}
      comentario=""
      errores={{ campos: { nota: 'La nota debe ser un número entero del 1 al 5 (sin decimales).' } }}
      enviando={false}
      alCambiarNota={noop}
      alAlternarEtiqueta={noop}
      alCambiarComentario={noop}
      alEnviar={noop}
      alCancelar={noop}
    />,
  )
  expect(html).toContain('step="1"')
  expect(html).toContain('min="1"')
  expect(html).toContain('max="5"')
  expect(html).toContain('Fue puntual')
  expect(html).not.toContain('FUE_PUNTUAL')
  expect(html).toContain('sin decimales')
})

test('negocio valida y muestra el error en cada campo marcado', () => {
  const resultado = validarNegocio(
    {
      nombreNegocio: 'A',
      tipo: '',
      barrio: '',
      direccion: '123',
      buscaAyudaEn: [],
      estilos: ['EXPLICA_AL_INICIO'],
      promesas: [],
      pideRevisionDe: [],
    },
    ['Librería'],
    ['La Floresta'],
  )

  expect(resultado.errores.nombreNegocio).toBeTruthy()
  expect(resultado.errores.tipo).toBeTruthy()
  expect(resultado.errores.barrio).toBeTruthy()
  expect(resultado.errores.direccion).toBeTruthy()
  expect(resultado.errores.buscaAyudaEn).toBeTruthy()
  expect(resultado.errores.estilos).toBeTruthy()

  const html = renderToStaticMarkup(
    <FormularioNegocio
      nombreNegocio="A"
      tipo=""
      barrio=""
      direccion="123"
      buscaAyudaEn={[]}
      estilos={['EXPLICA_AL_INICIO']}
      promesas={[]}
      pideRevisionDe={[]}
      tiposDeNegocio={['Librería']}
      barrios={['La Floresta']}
      error={{ general: 'Revisa los campos marcados.', campos: resultado.errores }}
      guardando={false}
      alCambiarNombre={noop}
      alCambiarTipo={noop}
      alCambiarBarrio={noop}
      alCambiarDireccion={noop}
      alCambiarBuscaAyudaEn={noop}
      alAlternarEstilo={noop}
      alAlternarPromesa={noop}
      alAlternarRevision={noop}
      alEnviar={noop}
    />,
  )
  expect(html).toContain('aria-invalid="true"')
  expect(html).toContain(resultado.errores.nombreNegocio)
  expect(html).toContain(resultado.errores.tipo)
  expect(html).toContain(resultado.errores.barrio)
  expect(html).toContain(resultado.errores.direccion)
  expect(html).toContain(resultado.errores.buscaAyudaEn)
  expect(html).toContain(resultado.errores.estilos)
})

test('si falla la foto de una oferta, reintentar sube solo la foto y no duplica la oferta', async () => {
  const crearOferta = vi.fn(async () => ofertaBase)
  const subirFoto = vi
    .fn()
    .mockRejectedValueOnce(new Error('Fallo temporal'))
    .mockResolvedValueOnce(undefined)
  const archivo = new File(['img'], 'local.png', { type: 'image/png' })

  const ofertaValidada = validarOferta({
    titulo: ofertaBase.titulo,
    descripcion: ofertaBase.descripcion,
    categoria: 'SOPORTE_TECNICO',
    habilidades: ['Computadoras'],
    tipoTurno: 'SEMANAL',
    dia: 'LUNES',
    fecha: '',
    desde: '14:00',
    hasta: '16:00',
    pagoPorDia: '15',
    formaDePago: 'EFECTIVO',
    foto: archivo,
  })
  expect(ofertaValidada.datos).toBeDefined()

  const primerIntento = await publicarOfertaConFoto({
    ofertaYaCreada: null,
    datos: ofertaValidada.datos,
    foto: archivo,
    crearOferta,
    subirFoto,
  })
  expect(primerIntento.fotoSubida).toBe(false)
  expect(crearOferta).toHaveBeenCalledTimes(1)
  expect(subirFoto).toHaveBeenCalledTimes(1)

  const segundoIntento = await publicarOfertaConFoto({
    ofertaYaCreada: primerIntento.oferta,
    foto: archivo,
    crearOferta,
    subirFoto,
  })
  expect(segundoIntento.fotoSubida).toBe(true)
  expect(crearOferta).toHaveBeenCalledTimes(1)
  expect(subirFoto).toHaveBeenCalledTimes(2)
  expect(subirFoto).toHaveBeenLastCalledWith(ofertaBase.id, archivo)

  const avisoHtml = renderToStaticMarkup(
    <AvisoFotoPendiente
      oferta={primerIntento.oferta}
      error="Fallo temporal"
      enviando={false}
      alCambiarFoto={noop}
      alReintentarFoto={noop}
      alContinuarSinFoto={noop}
    />,
  )
  expect(avisoHtml).toContain('Reintentar solo la foto')
  expect(avisoHtml).toContain('no duplicar la oferta')
})

test('postulantes usa nombres legibles y no expone sector ni correo', () => {
  const html = renderToStaticMarkup(
    <ListaDePostulantes postulaciones={[postulacionBase]} alDecidir={noop} />,
  )
  expect(html).toContain('Dani Pérez')
  expect(html).toContain('Por revisar')
  expect(html).toContain('4,5 de 5')
  expect(html).not.toContain('ENVIADA')
  expect(html.toLowerCase()).not.toContain('sector')
  expect(html.toLowerCase()).not.toContain('@uce.edu.ec')
})