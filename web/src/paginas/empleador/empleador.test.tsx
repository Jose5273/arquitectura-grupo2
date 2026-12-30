import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { expect, test, vi } from 'vitest'
import type { components } from '../../api/tipos'
import { FormularioCalificacion } from './EquipoEmpleador'
import { AvisoFotoPendiente, ListaDeOfertas } from './InicioEmpleador'
import { FormularioNegocio, ListaDeCalificaciones, TarjetaAsiTeVen } from './NegocioEmpleador'
import { ContenidoPerfilPostulante, ListaDePostulantes } from './PostulantesEmpleador'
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
  afinidad: { total: 80, habilidades: 35, experiencia: 15, cercania: 18, gustos: 12 },
  enviadaEn: '2026-12-21T10:00:00-05:00',
  postulante: {
    id: 3,
    nombre: 'Dani Pérez',
    carrera: 'Sistemas de Información',
    semestre: 6,
    habilidades: ['Excel', 'Computadoras'],
    nota: { promedio: 4.5, cantidad: 2 },
    historial: [
      { titulo: 'Ayuda en inventario', nota: 5 },
      { titulo: 'Apoyo en feria', nota: null },
    ],
    fotoUrl: '/fotos/dani.png',
  },
}

const negocioBase: Esquemas['Negocio'] = {
  id: 1,
  nombreNegocio: 'Librería El Portal',
  tipo: 'Librería',
  barrio: 'La Floresta',
  responsable: 'Raúl',
  fotoUrl: '/fotos/raul.png',
  desde: '2026-09-01',
  estudiantesQueTrabajaron: 4,
  buscaAyudaEn: ['Computadoras', 'Inventario'],
  estilos: [
    'EXPLICA_AL_INICIO',
    'TRANQUILO',
    'ENSENA_DESDE_CERO',
    'HORARIO_CONVERSABLE',
    'EN_EQUIPO',
  ],
  promesas: ['FALTAR_EN_EXAMENES', 'PAGA_EL_MISMO_DIA'],
  seguridad: { correoVerificado: true, identidad: 'REVISADA', direccion: 'EN_REVISION' },
  nota: { promedio: 4.5, cantidad: 2 },
}

const noop = () => {}

test('las pantallas de empleador usan componentes del proyecto y nombres legibles', () => {
  const ofertasHtml = renderToStaticMarkup(
    <MemoryRouter>
      <ListaDeOfertas ofertas={[ofertaBase]} conteosPostulantes={{ 10: 3 }} />
    </MemoryRouter>,
  )
  expect(ofertasHtml).toContain('tarjeta')
  expect(ofertasHtml).toContain('etiqueta')
  expect(ofertasHtml).toContain('boton')
  expect(ofertasHtml).toContain('Soporte técnico')
  expect(ofertasHtml).toContain('Publicada')
  expect(ofertasHtml).toContain('Efectivo')
  expect(ofertasHtml).toContain('Postularon 3 personas')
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
  expect(negocioHtml.toLowerCase()).not.toContain('simulada')
  expect(negocioHtml).not.toContain('institucional/personal')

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
  expect(calificacionesHtml).toContain('arcos-resena')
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

test('la calificación usa cinco arcos sin nota ni etiqueta premarcadas', () => {
  expect(validarCalificacion({ nota: '4.5', etiquetas: [], comentario: '' }).errores.nota).toBeTruthy()
  expect(validarCalificacion({ nota: '0', etiquetas: [], comentario: '' }).errores.nota).toBeTruthy()
  expect(validarCalificacion({ nota: '6', etiquetas: [], comentario: '' }).errores.nota).toBeTruthy()
  expect(validarCalificacion({ nota: '', etiquetas: [], comentario: '' }).errores.nota).toBeTruthy()

  const valida = validarCalificacion({ nota: '4', etiquetas: ['FUE_PUNTUAL'], comentario: 'Excelente' })
  expect(valida.errores).toEqual({})
  expect(valida.datos).toEqual({ nota: 4, etiquetas: ['FUE_PUNTUAL'], comentario: 'Excelente' })

  const html = renderToStaticMarkup(
    <FormularioCalificacion
      nota=""
      etiquetas={[]}
      comentario=""
      errores={{ campos: { nota: 'Elige una nota entera del 1 al 5.' } }}
      enviando={false}
      alCambiarNota={noop}
      alAlternarEtiqueta={noop}
      alCambiarComentario={noop}
      alEnviar={noop}
      alCancelar={noop}
    />,
  )
  expect(html).toContain('arcos-nota')
  expect(html).toContain('type="radio"')
  expect(html).not.toContain('checked=""')
  expect(html).toContain('Fue puntual')
  const textoVisible = html.replace(/<[^>]+>/g, ' ')
  expect(textoVisible).not.toContain('FUE_PUNTUAL')
  expect(html).toContain('0 de 300')
})

test('negocio valida campos y rechaza pares opuestos de estilos', () => {
  const resultado = validarNegocio(
    {
      nombreNegocio: 'A',
      tipo: '',
      barrio: '',
      direccion: '123',
      buscaAyudaEn: [],
      estilos: [
        'EXPLICA_AL_INICIO',
        'DEJA_DESCUBRIR',
        'TRANQUILO',
        'HORARIO_FIJO',
        'EN_EQUIPO',
      ],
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
  expect(resultado.errores.estilos).toContain('par de estilos')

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

test('postulantes y perfil muestran foto e historial sin sector ni correo', () => {
  const html = renderToStaticMarkup(
    <ListaDePostulantes postulaciones={[postulacionBase]} alDecidir={noop} />,
  )
  expect(html).toContain('Dani Pérez')
  expect(html).toContain('Por revisar')
  expect(html).toContain('Esta vez no')
  expect(html).toContain('4,5 de 5')
  expect(html).toContain('/fotos/dani.png')
  expect(html).not.toContain('ENVIADA')
  expect(html.toLowerCase()).not.toContain('sector')
  expect(html.toLowerCase()).not.toContain('@uce.edu.ec')

  const perfilHtml = renderToStaticMarkup(
    <ContenidoPerfilPostulante
      postulacion={postulacionBase}
      mostrarHistorial
      alAlternarHistorial={noop}
      alDecidir={noop}
    />,
  )
  expect(perfilHtml).toContain('Ayuda en inventario')
  expect(perfilHtml).toContain('5 de 5')
  expect(perfilHtml).toContain('Apoyo en feria')
  expect(perfilHtml).toContain('Nota aún no visible')
  expect(perfilHtml.toLowerCase()).not.toContain('sector')
  expect(perfilHtml.toLowerCase()).not.toContain('@uce.edu.ec')
})

test('la tarjeta Así te ven nunca expone la dirección exacta', () => {
  const html = renderToStaticMarkup(<TarjetaAsiTeVen negocio={negocioBase} />)
  expect(html).toContain('Así te ven')
  expect(html).toContain('Ver perfil completo')
  expect(html).toContain('Raúl, Librería El Portal')
  expect(html).toContain('4,5 de 5')
  expect(html).not.toContain('Av. 12 de Octubre')
})