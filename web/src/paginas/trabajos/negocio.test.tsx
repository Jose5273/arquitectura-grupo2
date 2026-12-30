import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import type { components } from '../../api/tipos'
import { NotaEnArcos } from './NotaEnArcos'
import { ListaDeSeguridad } from './ListaDeSeguridad'
import { VistaDeNegocio } from './PerfilDeNegocio'

type Esquemas = components['schemas']
type Negocio = Esquemas['Negocio']

const negocioBase: Negocio = {
  id: 3,
  nombreNegocio: 'Minimarket Miraflores',
  responsable: 'Marta',
  tipo: 'Minimarket',
  barrio: 'Miraflores',
  buscaAyudaEn: [],
  estilos: ['EXPLICA_AL_INICIO'],
  promesas: ['PAGA_EL_MISMO_DIA'],
  fotoUrl: '',
  desde: '2025-03-10',
  estudiantesQueTrabajaron: 0,
  seguridad: { correoVerificado: true, identidad: 'REVISADA', direccion: 'REVISADA' },
  nota: { promedio: 4.8, cantidad: 2 },
}

const ver = (elemento: React.ReactNode) => renderToStaticMarkup(elemento)

const contar = (html: string, clase: string) => html.split(clase).length - 1

test('NotaEnArcos con valor muestra el texto redondeado y los arcos llenos', () => {
  const html = ver(<NotaEnArcos valor={4.7} />)
  expect(html).toContain('4,7 de 5')
  expect(contar(html, 'arco-lleno')).toBe(5)
  expect(contar(html, 'arco-vacio')).toBe(0)
})

test('NotaEnArcos redondea el valor hacia el entero más cercano', () => {
  const html = ver(<NotaEnArcos valor={4.2} />)
  expect(html).toContain('4,2 de 5')
  expect(contar(html, 'arco-lleno')).toBe(4)
})

test('NotaEnArcos con null solo dice «Sin notas todavía», sin arcos', () => {
  const html = ver(<NotaEnArcos valor={null} />)
  expect(html).toContain('Sin notas todavía')
  expect(html).not.toContain('arco-lleno')
  expect(html).not.toContain('arco-vacio')
})

test('ListaDeSeguridad con todo confirmado muestra visto y detalles confirmados', () => {
  const html = ver(
    <ListaDeSeguridad negocio={{ ...negocioBase, estudiantesQueTrabajaron: 6 }} />,
  )
  expect(html).toContain('Correo confirmado')
  expect(html).toContain('Entró con un código')
  expect(html).toContain('RUC o cédula revisados')
  expect(html).toContain('El equipo de Camello comprobó quién es')
  expect(html).toContain('Dirección revisada')
  expect(html).toContain('6 estudiantes trabajaron aquí')
  expect(contar(html, 'insignia-tinta')).toBe(4)
  expect(contar(html, '<svg')).toBe(4)
})

test('ListaDeSeguridad sin confirmar usa insignia arena y sin visto', () => {
  const html = ver(
    <ListaDeSeguridad
      negocio={{
        ...negocioBase,
        estudiantesQueTrabajaron: 0,
        seguridad: { correoVerificado: false, identidad: 'NO_PEDIDA', direccion: 'EN_REVISION' },
      }}
    />,
  )
  expect(html).toContain('Correo sin confirmar')
  expect(html).toContain('No pedida')
  expect(html).toContain('En revisión')
  expect(html).toContain('Todavía no trabaja ningún estudiante aquí')
  expect(contar(html, 'insignia-arena')).toBe(4)
  expect(html).not.toContain('<svg')
})

test('el negocio sin foto usa el dibujo de respaldo', () => {
  expect(ver(<VistaDeNegocio negocio={negocioBase} />)).toContain('/dibujos/persona-empleador.svg')
  const conFoto = ver(<VistaDeNegocio negocio={{ ...negocioBase, fotoUrl: '/fotos/3' }} />)
  expect(conFoto).not.toContain('persona-empleador')
})

test('ListaDeSeguridad con un estudiante usa el singular', () => {
  const html = ver(<ListaDeSeguridad negocio={{ ...negocioBase, estudiantesQueTrabajaron: 1 }} />)
  expect(html).toContain('1 estudiante trabajó aquí')
})
