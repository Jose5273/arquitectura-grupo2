import { useEffect, useId, useState, type FormEvent } from 'react'
import { pedir } from '../../api/cliente'
import { ErrorDeApi } from '../../api/errores'
import type { components } from '../../api/tipos'
import { Boton } from '../../componentes/Boton'
import { Campo } from '../../componentes/Campo'
import { erroresPorCampo } from '../../utilidades/campos'
import { validarFoto, validarRegistro } from '../../validadores/cuenta'
import { VentanaDeTerminos } from './VentanaDeTerminos'

type Rol = components['schemas']['Rol']

interface Props {
  rol: Rol
  alRegistrar: (correo: string) => void
  alCambiarRol: (rol: Rol) => void
  alIrAIngreso: (correo: string) => void
}

export function armarFormularioDeRegistro(datos: {
  rol: Rol
  nombre: string
  correo: string
  aceptaTerminos: boolean
  foto: File
}) {
  const formulario = new FormData()
  formulario.append('rol', datos.rol)
  formulario.append('nombre', datos.nombre.trim())
  formulario.append('correo', datos.correo.trim())
  formulario.append('aceptaTerminos', String(datos.aceptaTerminos))
  formulario.append('foto', datos.foto)
  return formulario
}

export function Registro({ rol, alRegistrar, alCambiarRol, alIrAIngreso }: Props) {
  const [nombre, setNombre] = useState('')
  const [correo, setCorreo] = useState('')
  const [foto, setFoto] = useState<File | null>(null)
  const [vistaPrevia, setVistaPrevia] = useState<string | null>(null)
  const [aceptaTerminos, setAceptaTerminos] = useState(false)
  const [viendoTerminos, setViendoTerminos] = useState(false)
  const [errores, setErrores] = useState<Record<string, string>>({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [cuentaExistente, setCuentaExistente] = useState(false)
  const [enviando, setEnviando] = useState(false)

  const fotoId = useId()
  const terminosId = useId()

  useEffect(() => {
    if (!foto) {
      setVistaPrevia(null)
      return
    }
    const url = URL.createObjectURL(foto)
    setVistaPrevia(url)
    return () => URL.revokeObjectURL(url)
  }, [foto])

  function limpiarError(campo: string) {
    if (!errores[campo]) return
    setErrores((anteriores) => {
      const copia = { ...anteriores }
      delete copia[campo]
      return copia
    })
  }

  function elegirFoto(archivo: File | null) {
    setFoto(archivo)
    const problema = archivo ? validarFoto(archivo) : null
    setErrores((anteriores) => {
      const copia = { ...anteriores }
      if (problema) copia.foto = problema
      else delete copia.foto
      return copia
    })
  }

  async function enviar(evento: FormEvent) {
    evento.preventDefault()
    setErrorGeneral('')
    setCuentaExistente(false)
    const problemas = validarRegistro({ rol, nombre, correo, aceptaTerminos, foto })
    if (Object.keys(problemas).length > 0 || !foto) {
      setErrores(problemas)
      return
    }
    setErrores({})
    setEnviando(true)
    try {
      const formulario = armarFormularioDeRegistro({ rol, nombre, correo, aceptaTerminos, foto })
      const cuenta = await pedir('post', '/cuentas', { cuerpo: formulario })
      alRegistrar(cuenta.correo)
    } catch (causa) {
      if (causa instanceof ErrorDeApi) {
        if (causa.codigo === 'DATOS_INVALIDOS') {
          const marcados = erroresPorCampo(causa.campos)
          setErrores(marcados)
          if (Object.keys(marcados).length === 0) setErrorGeneral(causa.message)
        } else if (causa.codigo === 'CUENTA_EXISTENTE') {
          setCuentaExistente(true)
          setErrorGeneral(causa.message)
        } else {
          setErrorGeneral(causa.message)
        }
      } else {
        setErrorGeneral('No pudimos crear tu cuenta. Inténtalo otra vez.')
      }
    } finally {
      setEnviando(false)
    }
  }

  const esEstudiante = rol === 'ESTUDIANTE'

  return (
    <section className="registro-pantalla" aria-labelledby="registro-titulo">
      <form className="registro-grid" onSubmit={enviar} noValidate>
        <div className="registro-datos">
          <div className="camello-marca">
            <img src="/logo.png" alt="" width="50" height="50" />
            <span>camello</span>
          </div>

          <h1 id="registro-titulo" className="registro-titulo">
            Crear cuenta
          </h1>

          <div className="selector-rol" role="group" aria-label="Tipo de cuenta">
            <button
              type="button"
              className="pestana-rol"
              aria-pressed={esEstudiante}
              onClick={() => {
                alCambiarRol('ESTUDIANTE')
                limpiarError('correo')
              }}
            >
              Estudiante
            </button>
            <button
              type="button"
              className="pestana-rol"
              aria-pressed={!esEstudiante}
              onClick={() => {
                alCambiarRol('EMPLEADOR')
                limpiarError('correo')
              }}
            >
              Empleador
            </button>
          </div>

          <Campo
            etiqueta="Nombre y apellido"
            autoComplete="name"
            maxLength={80}
            placeholder="Dani Torres"
            value={nombre}
            onChange={(evento) => {
              setNombre(evento.target.value)
              limpiarError('nombre')
            }}
            error={errores.nombre}
          />

          <div>
            <Campo
              etiqueta={esEstudiante ? 'Correo de la Central' : 'Correo'}
              type="email"
              autoComplete="email"
              maxLength={120}
              placeholder={esEstudiante ? 'nombre@uce.edu.ec' : 'correo@ejemplo.com'}
              value={correo}
              onChange={(evento) => {
                setCorreo(evento.target.value)
                limpiarError('correo')
                setCuentaExistente(false)
              }}
              error={errores.correo}
            />
            {esEstudiante && !errores.correo && (
              <p className="ayuda">Solo para estudiantes de la Universidad Central.</p>
            )}
          </div>
        </div>

        <div className="registro-foto-columna">
          <div className="registro-foto-bloque">
            <label className={vistaPrevia ? 'subir-foto con-foto' : 'subir-foto'} htmlFor={fotoId}>
              <input
                id={fotoId}
                type="file"
                className="solo-lector"
                accept="image/jpeg,image/png"
                aria-label="Sube tu foto, obligatoria"
                aria-invalid={errores.foto ? true : undefined}
                aria-describedby={
                  errores.foto ? `${fotoId}-ayuda ${fotoId}-error` : `${fotoId}-ayuda`
                }
                onChange={(evento) => elegirFoto(evento.target.files?.[0] ?? null)}
              />
              {vistaPrevia ? (
                <img src={vistaPrevia} alt="Vista previa de tu foto" className="subir-foto-previa" />
              ) : (
                <span className="subir-foto-contenido" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 8a2 2 0 0 1 2-2h2l1.5-2h5L16 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Z" />
                    <circle cx="12" cy="13" r="3.5" />
                  </svg>
                  <strong>Sube tu foto</strong>
                  <span>Obligatoria</span>
                </span>
              )}
            </label>
            <p id={`${fotoId}-ayuda`} className="ayuda registro-foto-ayuda">
              {vistaPrevia
                ? 'Toca el círculo para cambiarla. JPG o PNG, hasta 5 MB.'
                : 'Formato JPG o PNG, hasta 5 MB.'}
            </p>
            {errores.foto && (
              <p id={`${fotoId}-error`} className="campo-error" role="alert">
                {errores.foto}
              </p>
            )}
          </div>

          <hr className="registro-linea" />

          <div>
            <div className="casilla-fila">
              <input
                id={terminosId}
                type="checkbox"
                className="casilla-arco"
                aria-label="Acepto los términos y condiciones"
                checked={aceptaTerminos}
                aria-invalid={errores.aceptaTerminos ? true : undefined}
                aria-describedby={errores.aceptaTerminos ? `${terminosId}-error` : undefined}
                onChange={(evento) => {
                  setAceptaTerminos(evento.target.checked)
                  limpiarError('aceptaTerminos')
                }}
              />
              <span className="casilla-texto">
                <label htmlFor={terminosId}>Acepto los</label>{' '}
                <button
                  type="button"
                  className="enlace-texto"
                  onClick={() => setViendoTerminos(true)}
                >
                  términos y condiciones
                </button>
              </span>
            </div>
            {errores.aceptaTerminos && (
              <p id={`${terminosId}-error`} className="campo-error" role="alert">
                {errores.aceptaTerminos}
              </p>
            )}
          </div>

          {errorGeneral && (
            <div className="aviso-error" role="alert">
              <p>{errorGeneral}</p>
              {cuentaExistente && (
                <Boton
                  variante="borde"
                  chico
                  onClick={() => alIrAIngreso(correo.trim())}
                >
                  Ingresar con este correo
                </Boton>
              )}
            </div>
          )}

          <div className="registro-acciones">
            <Boton type="submit" disabled={enviando}>
              {enviando ? 'Creando cuenta…' : 'Crear cuenta'}
            </Boton>
            <button
              type="button"
              className="enlace-texto"
              onClick={() => alIrAIngreso(correo.trim())}
              disabled={enviando}
            >
              Ya tengo cuenta
            </button>
          </div>
        </div>
      </form>

      {viendoTerminos && (
        <VentanaDeTerminos
          alCerrar={() => setViendoTerminos(false)}
          alAceptar={() => {
            setAceptaTerminos(true)
            limpiarError('aceptaTerminos')
            setViendoTerminos(false)
          }}
        />
      )}
    </section>
  )
}
