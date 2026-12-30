import type { components } from '../../api/tipos'
import { Icono } from '../../componentes/Icono'
import { nombreDeRevision } from '../../utilidades/formatos'

type Negocio = components['schemas']['Negocio']

function textoEstudiantes(cantidad: number): string {
  if (cantidad === 0) return 'Todavía no trabaja ningún estudiante aquí'
  if (cantidad === 1) return '1 estudiante trabajó aquí'
  return `${cantidad} estudiantes trabajaron aquí`
}

/** Qué está comprobado del negocio. Lo que falta va en arena y sin visto. */
export function ListaDeSeguridad({ negocio }: { negocio: Negocio }) {
  const { seguridad, estudiantesQueTrabajaron } = negocio
  const identidad = seguridad.identidad === 'REVISADA'
  const direccion = seguridad.direccion === 'REVISADA'
  const filas = [
    {
      listo: seguridad.correoVerificado,
      titulo: seguridad.correoVerificado ? 'Correo confirmado' : 'Correo sin confirmar',
      detalle: seguridad.correoVerificado ? 'Entró con un código' : '',
    },
    {
      listo: identidad,
      titulo: identidad ? 'RUC o cédula revisados' : 'RUC o cédula',
      detalle: identidad
        ? 'El equipo de Camello comprobó quién es'
        : nombreDeRevision(seguridad.identidad),
    },
    {
      listo: direccion,
      titulo: direccion ? 'Dirección revisada' : 'Dirección',
      detalle: direccion
        ? 'El local existe y está donde dice'
        : nombreDeRevision(seguridad.direccion),
    },
    {
      listo: estudiantesQueTrabajaron > 0,
      titulo: textoEstudiantes(estudiantesQueTrabajaron),
      detalle: '',
    },
  ]

  return (
    <ul className="lista-seguridad">
      {filas.map((fila) => (
        <li key={fila.titulo}>
          <span className={`insignia ${fila.listo ? 'insignia-tinta' : 'insignia-arena'}`}>
            {fila.listo && <Icono trazo="M4 12L9 17L20 6" />}
          </span>
          <div>
            <strong className="titulo-seguridad">{fila.titulo}</strong>
            {fila.detalle && <span className="detalle-seguridad">{fila.detalle}</span>}
          </div>
        </li>
      ))}
    </ul>
  )
}
