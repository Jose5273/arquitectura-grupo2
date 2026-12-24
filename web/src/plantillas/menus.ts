import type { components } from '../api/tipos'

export interface OpcionDeMenu {
  ruta: string
  texto: string
  icono: string
}

const INICIO = 'M10 20V14H14V20M4 11L12 4L20 11V20H4Z'
const MALETIN = 'M9 8V5H15V8M4 13H20M4 8H20V19H4Z'
const VISTO = 'M4 12L9 17L20 6'
const RELOJ = 'M12 4A8 8 0 1 1 4 12M4 5V10H9M12 8V13L15 15'
const PERSONAS = 'M9 11A3.5 3.5 0 1 0 9 4A3.5 3.5 0 0 0 9 11ZM3 20A6 6 0 0 1 15 20M16 4A3.5 3.5 0 0 1 16 11M18 14.5A6 6 0 0 1 21 20'
const PERSONA_ELEGIDA = 'M4 21A8 8 0 0 1 20 21M9 17L11 19L15 15M12 3A4 4 0 1 1 12 11A4 4 0 0 1 12 3'
const LOCAL = 'M4 10V20H20V10M10 20V15H14V20M3 10L5 4H19L21 10Z'

export const menus: Record<components['schemas']['Rol'], OpcionDeMenu[]> = {
  ESTUDIANTE: [
    { ruta: '/', texto: 'Inicio', icono: INICIO },
    { ruta: '/trabajo', texto: 'Trabajo', icono: MALETIN },
    { ruta: '/aceptados', texto: 'Aceptados', icono: VISTO },
    { ruta: '/historial', texto: 'Historial', icono: RELOJ },
  ],
  EMPLEADOR: [
    { ruta: '/', texto: 'Inicio', icono: INICIO },
    { ruta: '/postulantes', texto: 'Postulantes', icono: PERSONAS },
    { ruta: '/equipo', texto: 'Equipo', icono: PERSONA_ELEGIDA },
    { ruta: '/negocio', texto: 'Negocio', icono: LOCAL },
  ],
}
