import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import type { components } from '../../api/tipos'
import { MapaDelBarrio, VistaDeDetalle } from './DetalleDeTrabajo'
import { FichaDeNegocio } from './FichaDeNegocio'
import { recomendacionesPrincipales, TareasActuales } from './Inicio'
import { VistaRapida } from './VistaRapida'
import { ErrorConReintentar } from './estados'
import { VistaDeNegocio } from './PerfilDeNegocio'
import { DibujoDeCategoria, TarjetaDeTrabajo } from './TarjetaDeTrabajo'
import { ListaDeTrabajos } from './ListaDeTrabajos'
import { Trabajos } from './Trabajos'

type Esquemas = components['schemas']
type Recomendacion = Esquemas['Recomendacion']

const oferta: Esquemas['Oferta'] = {
  id: 2,
  estado: 'PUBLICADA',
  titulo: 'Página web para una cafetería',
  descripcion: 'Una página sencilla con el menú y la ubicación.',
  categoria: 'PAGINAS_WEB',
  habilidades: ['Páginas web'],
  turno: { tipo: 'UNICO', fecha: '2027-01-16', desde: '09:00', hasta: '13:00' },
  pagoPorDia: 25,
  formaDePago: 'EFECTIVO',
  negocioId: 2,
  nombreNegocio: 'Cafetería La Gasca',
  barrio: 'La Gasca',
  fotoUrl: null,
  pagoMensualEstimado: null,
  publicadaEn: '2026-12-20T09:00:00-05:00',
}

const sinChoque: Recomendacion = {
  oferta: { ...oferta, turno: { tipo: 'SEMANAL', dia: 'MIERCOLES', desde: '14:00', hasta: '17:00' }, pagoMensualEstimado: 72 },
  choque: null,
  afinidad: { total: 81, habilidades: 40, experiencia: 12, cercania: 19, gustos: 10 },
  cercaDeTuCasa: true,
  guardada: false,
}

const conChoque: Recomendacion = {
  ...sinChoque,
  choque: { tipo: 'CLASE', con: 'Programación Web' },
  cercaDeTuCasa: false,
}

const pagina = (elementos: Recomendacion[]): Esquemas['PaginaDeRecomendaciones'] => ({
  pagina: 0,
  tamano: 20,
  total: elementos.length,
  elementos,
})

const negocio: Esquemas['Negocio'] = {
  id: 2,
  nombreNegocio: 'Cafetería La Gasca',
  tipo: 'Cafetería',
  barrio: 'La Gasca',
  buscaAyudaEn: ['Páginas web'],
  estilos: ['EXPLICA_AL_INICIO', 'TRANQUILO', 'ENSENA_DESDE_CERO', 'HORARIO_CONVERSABLE', 'EN_EQUIPO'],
  promesas: ['PAGA_EL_MISMO_DIA'],
  responsable: 'Lucía',
  fotoUrl: '',
  desde: '2026-10-05',
  estudiantesQueTrabajaron: 1,
  seguridad: { correoVerificado: true, identidad: 'REVISADA', direccion: 'EN_REVISION' },
  nota: { promedio: null, cantidad: 0 },
}

const trabajoDe = (estado: Esquemas['EstadoDeTrabajo']): Esquemas['Trabajo'] => ({
  id: 1,
  estado,
  oferta: { ...oferta, turno: { tipo: 'SEMANAL', dia: 'MARTES', desde: '14:00', hasta: '18:00' }, pagoMensualEstimado: 72 },
  estudiante: { id: 1, nombre: 'Dani', fotoUrl: '/logo.png' },
  direccion: 'Calle de ejemplo',
  puedoCalificar: false,
})

const ver = (elemento: React.ReactNode) =>
  renderToStaticMarkup(<MemoryRouter>{elemento}</MemoryRouter>)

afterEach(() => vi.unstubAllEnvs())

test('la tarjeta muestra afinidad, turno, pago y km, sin choque', () => {
  const html = ver(<TarjetaDeTrabajo recomendacion={sinChoque} kmDesdeUce={0.8} />)
  expect(html).toContain('Página web para una cafetería')
  expect(html).toContain('Miércoles, 14:00 a 17:00')
  expect(html).toContain('La Gasca, a 0,8 km')
  expect(html).toContain('$72')
  expect(html).toContain('al mes')
  expect(html).toContain('Va contigo 81 de 100')
  expect(html).not.toContain('Choca con')
  // Sin foto usa el dibujo de la categoría.
  expect(html).toContain('dibujo-categoria')
})

test('la tarjeta con choque lo dice y atenúa el dibujo', () => {
  const html = ver(<TarjetaDeTrabajo recomendacion={conChoque} kmDesdeUce={0.8} />)
  expect(html).toContain('Choca con Programación Web')
  expect(html).toContain('dibujo-atenuado')
})

test('la tarjeta dice «Cerca de tu casa» solo cuando el servidor lo marca', () => {
  expect(ver(<TarjetaDeTrabajo recomendacion={sinChoque} />)).toContain('Cerca de tu casa')
  expect(ver(<TarjetaDeTrabajo recomendacion={conChoque} />)).not.toContain('Cerca de tu casa')
})

test('la tarjeta y el negocio piden la foto subida a la API', () => {
  vi.stubEnv('VITE_API_URL', 'http://localhost:8081/v1')
  const fotoUrl = '/fotos/archivo.png'
  const src = 'src="http://localhost:8081/v1/fotos/archivo.png"'
  const conFoto = { ...sinChoque, oferta: { ...sinChoque.oferta, fotoUrl } }
  expect(ver(<TarjetaDeTrabajo recomendacion={conFoto} />)).toContain(src)
  expect(ver(<VistaDeNegocio negocio={{ ...negocio, fotoUrl }} />)).toContain(src)
})

test('la lista vacía tiene su mensaje', () => {
  const html = ver(<ListaDeTrabajos pagina={pagina([])} catalogos={null} />)
  expect(ver(<ListaDeTrabajos pagina={pagina([])} catalogos={null} textoVacio="Todavía no guardas trabajos." />)).toContain(
    'Todavía no guardas trabajos.',
  )
  expect(html).toContain('No hay trabajos con estos filtros')
})

test('el error se muestra con «Reintentar»', () => {
  const html = ver(<ErrorConReintentar mensaje="Pasó algo inesperado." alReintentar={() => {}} />)
  expect(html).toContain('Pasó algo inesperado.')
  expect(html).toContain('Reintentar')
  expect(html).toContain('role="alert"')
})

test('sin `alReintentar` (NO_EXISTE) no se ofrece reintentar', () => {
  const html = ver(<ErrorConReintentar mensaje="No encontramos lo que buscas." />)
  expect(html).toContain('No encontramos lo que buscas.')
  expect(html).not.toContain('Reintentar')
})

test('el detalle trae las cuatro partes de la afinidad, el pago y el mapa', () => {
  const html = ver(
    <VistaDeDetalle
      recomendacion={conChoque}
      kmDesdeUce={0.8}
      habilidadesEstudiante={['Páginas web']}
    />,
  )
  expect(html).toContain('Va contigo 81 de 100')
  for (const parte of ['Habilidades', 'Experiencia', 'Cercanía', 'Gustos']) expect(html).toContain(parte)
  expect(html).toContain('40')
  expect(html).toContain('$72')
  expect(html).toContain('al mes, $25 cada miércoles')
  expect(html).toContain('Páginas web, lo sabes')
  expect(html).toContain('Choca con Programación Web')
  expect(html).toContain('google.com/maps/dir/?api=1')
  expect(html).toContain('target="_blank"')
  expect(html).toContain('rel="noreferrer"')
  expect(html).toContain('Ver perfil')

  const sinSaber = ver(
    <VistaDeDetalle
      recomendacion={conChoque}
      kmDesdeUce={0.8}
      habilidadesEstudiante={['Excel']}
    />,
  )
  expect(sinSaber).toContain('Páginas web')
  expect(sinSaber).not.toContain('Páginas web, lo sabes')
})

test('el detalle dice «Cerca de tu casa» solo cuando el servidor lo marca', () => {
  expect(ver(<VistaDeDetalle recomendacion={sinChoque} />)).toContain('Cerca de tu casa')
  expect(ver(<VistaDeDetalle recomendacion={conChoque} />)).not.toContain('Cerca de tu casa')
})

test('el mapa codifica tildes y espacios y no lleva origen', () => {
  const html = ver(<MapaDelBarrio barrio="La Peña" />)
  expect(html).toContain('destination=La%20Pe%C3%B1a%2C%20Quito')
  expect(html).toContain('travelmode=walking')
  expect(html).not.toContain('origin=')
})

test('la vista rápida trae descripción, empleador, guardar, el enlace al detalle y cerrar', () => {
  const html = ver(<VistaRapida recomendacion={sinChoque} kmDesdeUce={0.8} alCerrar={() => {}} />)
  expect(html).toContain('<dialog')
  expect(html).toContain('Una página sencilla con el menú y la ubicación.')
  expect(html).toContain('Cafetería La Gasca')
  expect(html).toContain('href="/negocios/2"')
  expect(html).toContain('Guardar')
  expect(html).toContain('Ver propuesta en detalle')
  expect(html).toContain('href="/trabajo/2"')
  expect(html).toContain('boton-enlace')
  expect(html.indexOf('Guardar')).toBeLessThan(html.indexOf('Ver propuesta en detalle'))
  expect(html).toContain('Cerrar')
})

test('tareas actuales deja fuera los trabajos terminados', () => {
  const html = ver(<TareasActuales trabajos={[trabajoDe('POR_EMPEZAR'), trabajoDe('TERMINADO')]} />)
  expect(html).toContain('Tareas actuales')
  expect(html).toContain('cada mar')
  expect(html).toContain('$72 al mes')
  const vacio = ver(<TareasActuales trabajos={[trabajoDe('TERMINADO')]} />)
  expect(vacio).toContain('No tienes tareas actuales')
})

test('el negocio sin notas dice «Sin notas todavía» y muestra seguridad sin dirección', () => {
  const html = ver(<VistaDeNegocio negocio={negocio} />)
  expect(html).toContain('Sin notas todavía')
  expect(html).toContain('Explica todo al inicio')
  expect(html).toContain('Paga el mismo día')
  expect(html).toContain('Correo')
  expect(html).toContain('Correo confirmado')
  expect(html).toContain('El equipo de Camello comprobó quién es')
  expect(html).toContain('RUC o cédula revisados')
  expect(html).toContain('Dirección')
  expect(html).toContain('En revisión')
  expect(html).not.toContain('Calle de ejemplo')
})

const CATEGORIAS_Y_DIBUJOS: [Esquemas['Categoria'], string][] = [
  ['SOPORTE_TECNICO', 'computadora'],
  ['PAGINAS_WEB', 'pagina-web'],
  ['ENSENANZA', 'clase'],
  ['DATOS', 'cuentas'],
  ['FOTO_Y_REDES', 'fotos'],
  ['BIBLIOTECA', 'libros'],
  ['INVENTARIO', 'farmacia'],
  ['AUDIO', 'audio'],
  ['ATENCION_AL_PUBLICO', 'atencion'],
]

test('cada categoría tiene su dibujo y el SVG existe en public/dibujos', async () => {
  const dibujos = import.meta.glob('/public/dibujos/*.svg')
  for (const [categoria, nombre] of CATEGORIAS_Y_DIBUJOS) {
    const html = ver(<DibujoDeCategoria categoria={categoria} />)
    expect(html).toContain(`src="/dibujos/${nombre}.svg"`)
    expect(`/public/dibujos/${nombre}.svg` in dibujos).toBe(true)
  }
})

test('los filtros de Trabajo son botones con aria-pressed', () => {
  const html = ver(<Trabajos />)
  expect(html).toContain('Todos')
  expect(html).toContain('Cabe en mi semana')
  expect(html).toContain('De mi carrera')
  expect(html).toContain('Guardados')
  expect(html).toContain('Buscar trabajos')
  expect(html).toContain('aria-pressed="true"')
  expect(html).toContain('aria-pressed="false"')
})

test('el inicio muestra como máximo 3 recomendadas, en el orden de la API', () => {
  const rec: Esquemas['PaginaDeRecomendaciones'] = {
    pagina: 0,
    tamano: 20,
    total: 6,
    elementos: [sinChoque, conChoque, sinChoque, conChoque, sinChoque, conChoque],
  }
  const principales = recomendacionesPrincipales(rec)
  expect(principales).toHaveLength(3)
  expect(principales).toEqual(rec.elementos.slice(0, 3))
})

test('el mapa muestra el barrio de la oferta, tiempo a pie y margen desde clase previa', () => {
  const html = ver(
    <MapaDelBarrio
      barrio="La Peña"
      kmDesdeUce={0.8}
      clasePrevia={{ materia: 'Minería de Datos', hasta: '13:00' }}
      desdeTurno="14:00"
    />,
  )
  expect(html).toContain('La Peña')
  expect(html).not.toContain('Santa Clara')
  expect(html).toContain('10')
  expect(html).toContain('minutos aprox. desde la U')
  expect(html).toContain('Sales de Minería de Datos a las 13:00. Llegas con 50 minutos de sobra.')
})

test('la ficha del negocio muestra responsable, nombre y nota, o respaldo sin datos', () => {
  const conDatos = ver(
    <FichaDeNegocio negocioId={2} nombreNegocio="Cafetería La Gasca" negocio={negocio} />,
  )
  expect(conDatos).toContain('Lucía, Cafetería La Gasca')
  expect(conDatos).toContain('Sin notas todavía')
  expect(conDatos).toContain('href="/negocios/2"')

  const sinDatos = ver(
    <FichaDeNegocio negocioId={2} nombreNegocio="Cafetería La Gasca" negocio={null} />,
  )
  expect(sinDatos).toContain('Cafetería La Gasca')
  expect(sinDatos).toContain('Ver perfil')
})
