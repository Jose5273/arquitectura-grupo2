import { type FormEvent, useState } from 'react'
import { pedir } from '../../api/cliente'
import { ErrorDeApi } from '../../api/errores'
import { guardarSesion } from '../../api/sesion'
import type { components } from '../../api/tipos'
import { Boton } from '../../componentes/Boton'
import { CampoDeSector } from '../../componentes/CampoDeSector'
import { CamposDeCarrera } from '../../componentes/CamposDeCarrera'
import { CamposDeHabilidades } from '../../componentes/CamposDeHabilidades'
import { CamposDeHorario } from '../../componentes/CamposDeHorario'
import { Tarjeta } from '../../componentes/Tarjeta'
import { erroresPorCampo } from '../../utilidades/campos'
import { fechaDeHoy } from '../../utilidades/fechas'
import { textoDeError } from '../../utilidades/formatos'
import {
  armarPerfilCompleto,
  type BorradorDePerfil,
  borradorDesdePerfil,
  validarEdicionDePerfil,
} from '../../utilidades/perfil'

type Esquemas = components['schemas']
type Catalogos = Esquemas['Catalogos']
type Estudiante = Esquemas['Estudiante']
type EstudianteEditable = Esquemas['EstudianteEditable']

interface Props {
  correo: string
  perfilOriginal: EstudianteEditable
  catalogos: Catalogos
  alGuardar: (actualizado: Estudiante) => void
  alCancelar: () => void
  hoy?: string
}

/**
 * Formulario de edición de /perfil: reutiliza los campos de CAM-17 y envía el perfil completo
 * a PUT /estudiantes/yo conservando `elecciones`, `semestre` y `fechaNacimiento`.
 */
export function FormularioDePerfil({
  correo,
  perfilOriginal,
  catalogos,
  alGuardar,
  alCancelar,
  hoy = fechaDeHoy(),
}: Props) {
  const [borrador, setBorrador] = useState<BorradorDePerfil>(() =>
    borradorDesdePerfil(perfilOriginal),
  )
  const [errores, setErrores] = useState<Record<string, string>>({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [guardando, setGuardando] = useState(false)

  const nombresDeCarreras = catalogos.carreras.map((una) => una.nombre)
  const nombresDeBarrios = catalogos.barrios.map((uno) => uno.nombre)
  const carreraElegida = catalogos.carreras.find((una) => una.nombre === borrador.carrera.carrera)
  const sugerencias = carreraElegida?.habilidades ?? []

  function limpiarErrores(...claves: string[]) {
    setErrores((actual) => {
      const siguiente = { ...actual }
      for (const clave of claves) delete siguiente[clave]
      return siguiente
    })
  }

  async function manejarEnvio(evento: FormEvent) {
    evento.preventDefault()
    setErrorGeneral('')

    const problemas = validarEdicionDePerfil(borrador, catalogos, hoy)
    if (Object.keys(problemas).length > 0) {
      setErrores(problemas)
      setErrorGeneral('Revisa los campos marcados antes de guardar.')
      return
    }

    setErrores({})
    setGuardando(true)
    const cuerpo = armarPerfilCompleto(perfilOriginal, borrador)
    try {
      const actualizado = await pedir('put', '/estudiantes/yo', { cuerpo })
      alGuardar(actualizado)
    } catch (fallo) {
      if (fallo instanceof ErrorDeApi) {
        if (fallo.codigo === 'DATOS_INVALIDOS') {
          const marcados = erroresPorCampo(fallo.campos)
          const hayCampoVisible = [
            'carrera',
            'semestre',
            'fechaNacimiento',
            'habilidades',
            'clases',
            'sector',
          ].some((clave) => clave in marcados)
          setErrores(marcados)
          setErrorGeneral(
            hayCampoVisible
              ? 'Revisa los campos marcados.'
              : (marcados.elecciones ?? fallo.message),
          )
        } else if (fallo.codigo === 'SIN_SESION') {
          guardarSesion(null)
        } else {
          setErrorGeneral(textoDeError(fallo))
        }
      } else {
        setErrorGeneral(textoDeError(fallo))
      }
    } finally {
      setGuardando(false)
    }
  }

  return (
    <Tarjeta className="formulario-perfil-tarjeta">
      <h2>Editar mi perfil</h2>
      <p className="correo-fijo">
        Correo: <strong>{correo}</strong> <span className="ayuda">(no se puede editar)</span>
      </p>
      <form className="formulario-perfil" onSubmit={manejarEnvio} noValidate>
        <section className="bloque-edicion" aria-label="Carrera, semestre y fecha de nacimiento">
          <h3>Carrera</h3>
          <CamposDeCarrera
            valor={borrador.carrera}
            onChange={(carrera) => {
              setBorrador((actual) => ({ ...actual, carrera }))
              limpiarErrores('carrera', 'semestre', 'fechaNacimiento')
            }}
            carreras={nombresDeCarreras}
            errores={errores}
            hoy={hoy}
          />
        </section>

        <section className="bloque-edicion" aria-label="Habilidades">
          <h3>Habilidades</h3>
          <CamposDeHabilidades
            valor={borrador.habilidades}
            onChange={(habilidades) => {
              setBorrador((actual) => ({ ...actual, habilidades }))
              limpiarErrores('habilidades')
            }}
            sugerencias={sugerencias}
            error={errores.habilidades}
          />
        </section>

        <section className="bloque-edicion" aria-label="Horario de clases">
          <h3>Horario de clases</h3>
          <CamposDeHorario
            valor={borrador.clases}
            onChange={(clases) => {
              setBorrador((actual) => ({ ...actual, clases }))
              limpiarErrores('clases')
            }}
            error={errores.clases}
          />
        </section>

        <section className="bloque-edicion" aria-label="Sector donde vives">
          <h3>Sector</h3>
          <CampoDeSector
            valor={borrador.sector}
            onChange={(sector) => {
              setBorrador((actual) => ({ ...actual, sector }))
              limpiarErrores('sector')
            }}
            barrios={nombresDeBarrios}
            error={errores.sector}
          />
        </section>

        {errorGeneral && (
          <p className="aviso-error" role="alert">
            {errorGeneral}
          </p>
        )}

        <div className="acciones-edicion">
          <Boton type="submit" disabled={guardando}>
            {guardando ? 'Guardando cambios…' : 'Guardar cambios'}
          </Boton>
          <Boton variante="borde" onClick={alCancelar} disabled={guardando}>
            Cancelar
          </Boton>
        </div>
      </form>
    </Tarjeta>
  )
}
