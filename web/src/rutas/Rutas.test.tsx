import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { expect, test } from 'vitest'
import { pedir } from '../api/cliente'
import { guardarSesion } from '../api/sesion'
import { menus } from '../plantillas/menus'
import { Rutas } from './Rutas'

const abrir = (ruta: string) =>
  renderToStaticMarkup(
    <MemoryRouter initialEntries={[ruta]}>
      <Rutas />
    </MemoryRouter>,
  )

test('las rutas de CAM-21 y CAM-29 abren sus páginas', async () => {
  guardarSesion(await pedir('post', '/sesiones', { cuerpo: { correo: 'dani@uce.edu.ec', codigo: '1234' } }))
  expect(abrir('/')).toContain('Inicio')
  expect(abrir('/trabajo')).toContain('Trabajo')
  expect(abrir('/trabajo/1')).toContain('Cargando el trabajo')
  expect(abrir('/negocios/1')).toContain('Cargando el negocio')
  expect(abrir('/perfil')).toContain('Mi perfil')
  expect(abrir('/perfil')).not.toContain('En construcción')
})

test('las rutas de CAM-25 abren sus páginas', async () => {
  guardarSesion(await pedir('post', '/sesiones', { cuerpo: { correo: 'dani@uce.edu.ec', codigo: '1234' } }))
  expect(abrir('/aceptados')).toContain('Cargando tus aceptados')
  expect(abrir('/historial')).toContain('Cargando tu historial')
  expect(abrir('/trabajos/1/calificar')).toContain('Cargando la calificación')
})

test('sin sesión se ve la entrada en cualquier dirección', () => {
  expect(abrir('/trabajo')).toContain('¿Quién eres hoy?')
})

test.each([
  ['ESTUDIANTE', 'dani@uce.edu.ec', 'Aceptados', 'Postulantes'],
  ['EMPLEADOR', 'raul@elportal.example', 'Postulantes', 'Aceptados'],
] as const)('%s ve su menú y cada opción abre una página', async (rol, correo, propia, ajena) => {
  guardarSesion(await pedir('post', '/sesiones', { cuerpo: { correo, codigo: '1234' } }))
  for (const { ruta } of menus[rol]) {
    const pagina = abrir(ruta)
    expect(pagina).toMatch(/<h1[\s>]/)
    expect(pagina).toContain(propia)
    expect(pagina).not.toContain(ajena)
  }
})

test('un estudiante con perfil incompleto siempre abre crear perfil', async () => {
  const sesion = await pedir('post', '/sesiones', {
    cuerpo: { correo: 'dani@uce.edu.ec', codigo: '1234' },
  })
  guardarSesion({ ...sesion, perfilCompleto: false })
  for (const ruta of ['/', '/trabajo', '/perfil']) {
    const pagina = abrir(ruta)
    expect(pagina).toContain('Paso 1 de 5')
    expect(pagina).not.toContain('Aceptados')
  }
  guardarSesion({ ...sesion, perfilCompleto: true })
  expect(abrir('/')).toContain('Aceptados')
})

test('un empleador con perfil incompleto siempre abre crear negocio', async () => {
  const sesion = await pedir('post', '/sesiones', {
    cuerpo: { correo: 'raul@elportal.example', codigo: '1234' },
  })
  guardarSesion({ ...sesion, perfilCompleto: false })
  for (const ruta of ['/', '/postulantes', '/equipo', '/negocio']) {
    const pagina = abrir(ruta)
    expect(pagina).toContain('Paso 1 de 5')
    expect(pagina).not.toContain('Postulantes')
  }
  guardarSesion({ ...sesion, perfilCompleto: true })
  expect(abrir('/')).toContain('Postulantes')
})