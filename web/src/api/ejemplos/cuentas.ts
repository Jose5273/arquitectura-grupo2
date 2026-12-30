import type { components } from '../tipos'

type Esquemas = components['schemas']

export const catalogos: Esquemas['Catalogos'] = {
  carreras: [
    { nombre: 'Sistemas de Información', habilidades: ['Computadoras', 'Redes', 'Páginas web', 'Excel', 'Bases de datos'] },
    { nombre: 'Pedagogía', habilidades: ['Dar clases', 'Redacción', 'Lectura'] },
    { nombre: 'Comunicación', habilidades: ['Fotografía', 'Redes sociales', 'Audio'] },
    { nombre: 'Computación', habilidades: ['Computadoras', 'Páginas web', 'Excel', 'Bases de datos', 'Programación', 'Redes'] },
    { nombre: 'Contabilidad y Auditoría', habilidades: ['Facturación', 'Inventario', 'Cuentas', 'Ventas', 'Excel', 'Matemática'] },
    { nombre: 'Administración', habilidades: ['Inventario', 'Cuentas', 'Ventas', 'Atención al público', 'Excel', 'Matemática'] },
    { nombre: 'Enfermería', habilidades: ['Atención al público', 'Lectura', 'Inglés', 'Primeros auxilios', 'Orden de fichas'] },
    { nombre: 'Otra carrera', habilidades: ['Matemática', 'Lectura', 'Inglés', 'Enseñar', 'Atención al público'] },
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
    { nombre: 'Santa Clara', latitud: -0.2009742, longitud: -78.4972326, kmDesdeUce: 0.79 },
    { nombre: 'Belisario Quevedo', latitud: -0.19523, longitud: -78.50035, kmDesdeUce: 0.64 },
    { nombre: 'La Comuna', latitud: -0.1900074, longitud: -78.5099809, kmDesdeUce: 1.24 },
    { nombre: 'Las Casas', latitud: -0.190091, longitud: -78.5062259, kmDesdeUce: 1.07 },
    { nombre: 'La Mariscal', latitud: -0.2070478, longitud: -78.4952303, kmDesdeUce: 1.3 },
    { nombre: 'El Girón', latitud: -0.2080132, longitud: -78.4895217, kmDesdeUce: 1.89 },
    { nombre: 'El Ejido', latitud: -0.2094018, longitud: -78.497199, kmDesdeUce: 1.35 },
    { nombre: 'La Alameda', latitud: -0.2147518, longitud: -78.5019026, kmDesdeUce: 1.72 },
    { nombre: 'San Juan', latitud: -0.20903, longitud: -78.5171, kmDesdeUce: 1.78 },
    { nombre: 'Toctiuco', latitud: -0.209138, longitud: -78.522203, kmDesdeUce: 2.27 },
    { nombre: 'El Dorado', latitud: -0.2183907, longitud: -78.4964106, kmDesdeUce: 2.27 },
    { nombre: 'San Blas', latitud: -0.2195796, longitud: -78.5052372, kmDesdeUce: 2.24 },
    { nombre: 'Iñaquito', latitud: -0.1825751, longitud: -78.4705617, kmDesdeUce: 4.19 },
    { nombre: 'La Carolina', latitud: -0.190368, longitud: -78.4855008, kmDesdeUce: 2.31 },
    { nombre: 'La Pradera', latitud: -0.194099, longitud: -78.4895669, kmDesdeUce: 1.73 },
    { nombre: 'Rumipamba', latitud: -0.1703282, longitud: -78.5160354, kmDesdeUce: 3.5 },
    { nombre: 'Granda Centeno', latitud: -0.1741283, longitud: -78.495791, kmDesdeUce: 2.97 },
    { nombre: 'González Suárez', latitud: -0.1974752, longitud: -78.4790736, kmDesdeUce: 2.8 },
  ],
  tiposDeNegocio: [
    'Librería',
    'Cafetería',
    'Minimarket',
    'Academia',
    'Consultorio',
    'Farmacia',
    'Oficina',
    'Taller',
    'Otro',
  ],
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
  fotoUrl: '',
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
  fotoUrl: '',
  desde: '2026-10-05',
  estudiantesQueTrabajaron: 2,
  seguridad: { correoVerificado: true, identidad: 'REVISADA', direccion: 'EN_REVISION' },
  nota: { promedio: 4.5, cantidad: 2 },
  ...datos,
})

// El id del negocio es el de la cuenta que lo administra, igual que en el backend.
// Raúl es la cuenta 2 y su negocio también es 2; los demás negocios usan ids libres.
export const negocios = [
  negocio({ id: 2, nombreNegocio: 'Librería El Portal', tipo: 'Librería', barrio: 'La Floresta', responsable: 'Raúl' }),
  negocio({ id: 3, nombreNegocio: 'Cafetería La Gasca', tipo: 'Cafetería', barrio: 'La Gasca', responsable: 'Lucía' }),
  negocio({ id: 4, nombreNegocio: 'Minimarket Miraflores', tipo: 'Minimarket', barrio: 'Miraflores', responsable: 'Marta' }),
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
