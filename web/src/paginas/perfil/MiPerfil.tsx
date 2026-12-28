import { Link } from 'react-router'
import { direccionDeFoto } from '../../api/arquitecturas'
import { pedir } from '../../api/cliente'
import type { components } from '../../api/tipos'
import { Boton } from '../../componentes/Boton'
import { Etiqueta } from '../../componentes/Etiqueta'
import { Tarjeta } from '../../componentes/Tarjeta'
import { formatearFecha } from '../../utilidades/formatos'
import { mostrarHora, nombreDelDia } from '../../utilidades/horas'
import {
  formatearExperiencia,
  formatearOcupacion,
  formatearSectorPrivado,
} from '../../utilidades/perfil'
import { Cargando, ErrorConReintentar, Vacio } from '../trabajos/estados'
import { ListaDeTrabajos } from '../trabajos/Trabajos'

type Esquemas = components['schemas']
type Estudiante = Esquemas['Estudiante']
type PaginaDeRecomendaciones = Esquemas['PaginaDeRecomendaciones']
type Recomendacion = Esquemas['Recomendacion']
type Catalogos = Esquemas['Catalogos']

export async function cargarCantidadDeTrabajosTerminados(
  consultar: () => Promise<Esquemas['Trabajo'][]> = () =>
    pedir('get', '/trabajos', { consulta: { estado: 'TERMINADO' } }),
): Promise<number | null> {
  try {
    const trabajos = await consultar()
    return trabajos.length
  } catch {
    return null
  }
}

export function FichaDeDatosPersonales({
  estudiante,
  trabajosTerminados = null,
  alEditar,
}: {
  estudiante: Estudiante
  trabajosTerminados?: number | null
  alEditar?: () => void
}) {
  const { perfil } = estudiante
  return (
    <Tarjeta className="datos-personales">
      <div className="perfil-cabecera">
        {estudiante.fotoUrl && (
          <img className="foto-perfil" src={direccionDeFoto(estudiante.fotoUrl)} alt="" />
        )}
        <div className="perfil-identidad">
          <h2>Datos personales</h2>
          <p className="ayuda">Tu correo se usa para ingresar y no se puede cambiar.</p>
        </div>
        {perfil && alEditar && (
          <Boton variante="borde" chico onClick={alEditar}>
            Editar perfil
          </Boton>
        )}
      </div>

      <dl className="ficha-datos">
        <div className="ficha-fila">
          <dt>Nombre</dt>
          <dd>{estudiante.nombre}</dd>
        </div>
        <div className="ficha-fila">
          <dt>Correo</dt>
          <dd>{estudiante.correo}</dd>
        </div>
        {perfil && (
          <>
            <div className="ficha-fila">
              <dt>Fecha de nacimiento</dt>
              <dd>{formatearFecha(perfil.fechaNacimiento)}</dd>
            </div>
            <div className="ficha-fila">
              <dt>Ocupación</dt>
              <dd>{formatearOcupacion(perfil.carrera, perfil.semestre)}</dd>
            </div>
            {trabajosTerminados !== null && (
              <div className="ficha-fila">
                <dt>Experiencia</dt>
                <dd>{formatearExperiencia(trabajosTerminados)}</dd>
              </div>
            )}
            <div className="ficha-fila">
              <dt>Sector donde vives</dt>
              <dd>{formatearSectorPrivado(perfil.sector)}</dd>
            </div>
          </>
        )}
      </dl>

      {perfil ? (
        <div className="perfil-resumen-bloques">
          <div>
            <h3>Habilidades</h3>
            <ul className="lista-etiquetas">
              {perfil.habilidades.map((habilidad) => (
                <li key={habilidad}>
                  <Etiqueta tono="arena">{habilidad}</Etiqueta>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Horario de clases</h3>
            {perfil.clases.length === 0 ? (
              <p className="ayuda">No tienes clases registradas.</p>
            ) : (
              <ul className="lista-clases-resumen">
                {perfil.clases.map((clase, indice) => (
                  <li key={`${clase.dia}-${clase.desde}-${indice}`} className="clase-resumen">
                    <strong>{nombreDelDia(clase.dia)}</strong>, {mostrarHora(clase.desde)} a{' '}
                    {mostrarHora(clase.hasta)}
                    {clase.materia ? ` · ${clase.materia}` : ''}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : (
        <p className="ayuda">Todavía no completaste los datos de tu perfil.</p>
      )}
    </Tarjeta>
  )
}

export function SeccionGuardados({
  pagina,
  catalogos,
  cargando,
  error,
  alReintentar,
  alCambiarPagina,
  alVistaRapida,
  alCambiarGuardado,
}: {
  pagina: PaginaDeRecomendaciones | null
  catalogos: Catalogos | null
  cargando: boolean
  error: string | null
  alReintentar: () => void
  alCambiarPagina?: (nueva: number) => void
  alVistaRapida?: (recomendacion: Recomendacion) => void
  alCambiarGuardado?: (ofertaId: number, guardada: boolean) => void
}) {
  const totalPaginas = pagina ? Math.max(1, Math.ceil(pagina.total / pagina.tamano)) : 1

  return (
    <section className="perfil-seccion" aria-label="Trabajos guardados">
      <h2>Trabajos guardados</h2>
      {cargando && !pagina && <Cargando texto="Cargando trabajos guardados…" />}
      {error && <ErrorConReintentar mensaje={error} alReintentar={alReintentar} />}
      {pagina && pagina.total === 0 && (
        <Tarjeta className="estado-bloque">
          <Vacio>Todavía no tienes trabajos guardados.</Vacio>
          <p className="sin-margen">
            <Link to="/trabajo">Explorar trabajos</Link>
          </p>
        </Tarjeta>
      )}
      {pagina && pagina.elementos.length > 0 && (
        <>
          <ListaDeTrabajos
            pagina={pagina}
            catalogos={catalogos}
            alVistaRapida={alVistaRapida}
            alCambiarGuardado={alCambiarGuardado}
            textoVacio="Todavía no tienes trabajos guardados."
          />
          {alCambiarPagina && pagina.total > pagina.tamano && (
            <div className="paginacion">
              <Boton
                variante="borde"
                chico
                disabled={pagina.pagina === 0}
                onClick={() => alCambiarPagina(pagina.pagina - 1)}
              >
                Anterior
              </Boton>
              <span aria-live="polite">
                Página {pagina.pagina + 1} de {totalPaginas}
              </span>
              <Boton
                variante="borde"
                chico
                disabled={pagina.pagina + 1 >= totalPaginas}
                onClick={() => alCambiarPagina(pagina.pagina + 1)}
              >
                Siguiente
              </Boton>
            </div>
          )}
        </>
      )}
    </section>
  )
}
