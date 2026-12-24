import type { components } from '../tipos'

type Esquemas = components['schemas']

export const catalogos: Esquemas['Catalogos'] = {
  carreras: [
    { nombre: 'Sistemas de Información', habilidades: ['Computadoras', 'Redes', 'Páginas web', 'Excel', 'Bases de datos'] },
    { nombre: 'Pedagogía', habilidades: ['Dar clases', 'Redacción', 'Lectura'] },
    { nombre: 'Comunicación', habilidades: ['Fotografía', 'Redes sociales', 'Audio'] },
  ],
  categorias: [
    { codigo: 'SOPORTE_TECNICO', nombre: 'Soporte técnico', gusto: 'ARREGLAR' },
    { codigo: 'PAGINAS_WEB', nombre: 'Páginas web', gusto: 'CREAR' },
    { codigo: 'ENSENANZA', nombre: 'Enseñanza', gusto: 'ENSENAR' },
    { codigo: 'DATOS', nombre: 'Datos', gusto: 'ORGANIZAR' },
    { codigo: 'FOTO_Y_REDES', nombre: 'Foto y redes', gusto: 'CREAR' },
    { codigo: 'BIBLIOTECA', nombre: 'Biblioteca', gusto: 'ORGANIZAR' },
    { codigo: 'INVENTARIO', nombre: 'Inventario', gusto: 'ORGANIZAR' },
    { codigo: 'AUDIO', nombre: 'Audio', gusto: 'ARREGLAR' },
    { codigo: 'ATENCION_AL_PUBLICO', nombre: 'Atención al público', gusto: 'ATENDER' },
  ],
  barrios: [
    { nombre: 'La Gasca', latitud: -0.192, longitud: -78.501, kmDesdeUce: 0.8 },
    { nombre: 'Miraflores', latitud: -0.205, longitud: -78.508, kmDesdeUce: 1 },
    { nombre: 'La Floresta', latitud: -0.2085, longitud: -78.483, kmDesdeUce: 3.1 },
  ],
  tiposDeNegocio: ['Librería', 'Cafetería', 'Minimarket'],
  gustos: [
    { codigo: 'ARREGLAR', aparicionesEnElJuego: 3 },
    { codigo: 'ENSENAR', aparicionesEnElJuego: 2 },
    { codigo: 'CREAR', aparicionesEnElJuego: 2 },
    { codigo: 'ORGANIZAR', aparicionesEnElJuego: 3 },
    { codigo: 'ATENDER', aparicionesEnElJuego: 2 },
  ],
}

/** Dani, la misma persona de los ejemplos resueltos del contrato. */
export const estudiante: Esquemas['Estudiante'] = {
  id: 1,
  rol: 'ESTUDIANTE',
  nombre: 'Dani Paredes',
  correo: 'dani@uce.edu.ec',
  correoVerificado: true,
  fotoUrl: '/logo.png',
  nota: { promedio: 4.8, cantidad: 1 },
  perfil: {
    carrera: 'Sistemas de Información',
    semestre: 7,
    fechaNacimiento: '2004-05-12',
    habilidades: ['Computadoras', 'Páginas web', 'Excel', 'Bases de datos'],
    sector: 'La Gasca',
    clases: [
      { dia: 'LUNES', desde: '09:00', hasta: '11:00', materia: 'Programación Web' },
      { dia: 'MIERCOLES', desde: '07:00', hasta: '09:00', materia: 'Arquitectura de Software' },
    ],
    elecciones: ['ARREGLAR', 'ARREGLAR', 'ARREGLAR', 'CREAR', 'ORGANIZAR', 'ATENDER'],
  },
}

const negocio = (
  datos: Pick<Esquemas['Negocio'], 'id' | 'nombreNegocio' | 'tipo' | 'barrio' | 'responsable'>,
): Esquemas['Negocio'] => ({
  buscaAyudaEn: ['Computadoras', 'Inventario'],
  estilos: ['EXPLICA_AL_INICIO', 'TRANQUILO', 'ENSENA_DESDE_CERO', 'HORARIO_CONVERSABLE', 'EN_EQUIPO'],
  promesas: ['FALTAR_EN_EXAMENES', 'PAGA_EL_MISMO_DIA'],
  fotoUrl: '/logo.png',
  desde: '2026-10-05',
  estudiantesQueTrabajaron: 2,
  seguridad: { correoVerificado: true, identidad: 'REVISADA', direccion: 'EN_REVISION' },
  nota: { promedio: 4.5, cantidad: 2 },
  ...datos,
})

export const negocios = [
  negocio({ id: 1, nombreNegocio: 'Librería El Portal', tipo: 'Librería', barrio: 'La Floresta', responsable: 'Raúl' }),
  negocio({ id: 2, nombreNegocio: 'Cafetería La Gasca', tipo: 'Cafetería', barrio: 'La Gasca', responsable: 'Lucía' }),
  negocio({ id: 3, nombreNegocio: 'Minimarket Miraflores', tipo: 'Minimarket', barrio: 'Miraflores', responsable: 'Marta' }),
]

export const empleador: Esquemas['MiNegocio'] = {
  id: 2,
  rol: 'EMPLEADOR',
  nombre: 'Raúl Mena',
  correo: 'raul@elportal.example',
  correoVerificado: true,
  negocio: negocios[0],
  direccion: 'Calle de ejemplo N24-10',
}
