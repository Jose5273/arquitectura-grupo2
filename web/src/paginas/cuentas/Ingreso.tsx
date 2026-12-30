import { useId, useState, type FormEvent } from 'react'
import { pedir } from '../../api/cliente'
import { ErrorDeApi } from '../../api/errores'
import type { components } from '../../api/tipos'
import { Boton } from '../../componentes/Boton'
import { erroresPorCampo } from '../../utilidades/campos'
import { validarCorreo } from '../../validadores/cuenta'

type Rol = components['schemas']['Rol']

interface Props {
  rol: Rol
  correoInicial?: string
  alEnviarCodigo: (correo: string) => void
  alIrARegistro: () => void
  alVolver: () => void
}

export function Ingreso({
  rol,
  correoInicial = '',
  alEnviarCodigo,
  alIrARegistro,
  alVolver,
}: Props) {
  const [correo, setCorreo] = useState(correoInicial)
  const [errorCorreo, setErrorCorreo] = useState('')
  const [errorGeneral, setErrorGeneral] = useState('')
  const [enviando, setEnviando] = useState(false)
  const correoId = useId()

  async function enviar(evento: FormEvent) {
    evento.preventDefault()
    const limpio = correo.trim()
    const problema = validarCorreo(limpio)
    if (problema) {
      setErrorCorreo(problema)
      setErrorGeneral('')
      return
    }
    setErrorCorreo('')
    setErrorGeneral('')
    setEnviando(true)
    try {
      await pedir('post', '/codigos', { cuerpo: { correo: limpio } })
      alEnviarCodigo(limpio)
    } catch (causa) {
      if (causa instanceof ErrorDeApi) {
        if (causa.codigo === 'DATOS_INVALIDOS') {
          const campos = erroresPorCampo(causa.campos)
          setErrorCorreo(campos.correo ?? '')
          setErrorGeneral(campos.correo ? '' : causa.message)
        } else {
          setErrorGeneral(causa.message)
        }
      } else {
        setErrorGeneral('No pudimos enviar el código. Inténtalo otra vez.')
      }
    } finally {
      setEnviando(false)
    }
  }

  const esEmpleador = rol === 'EMPLEADOR'

  return (
    <section className="cuenta-arco" aria-labelledby="ingreso-titulo">
      <div className="arco-avatar">
        <img
          src={esEmpleador ? '/dibujos/persona-empleador.svg' : '/dibujos/persona-dani.svg'}
          alt=""
          className={esEmpleador ? 'arco-avatar-empleador' : 'arco-avatar-dani'}
        />
      </div>
      <h1 id="ingreso-titulo" className="cuenta-titulo">
        Iniciar sesión
      </h1>
      <p className="ayuda cuenta-subtitulo">
        {esEmpleador ? 'Como empleador' : 'Como estudiante de la Central'}
      </p>

      <form className="formulario-cuenta" onSubmit={enviar} noValidate>
        <div className="campo">
          <label className="solo-lector" htmlFor={correoId}>
            Correo
          </label>
          <input
            id={correoId}
            type="email"
            autoComplete="email"
            maxLength={120}
            placeholder={esEmpleador ? 'correo@ejemplo.com' : 'nombre@uce.edu.ec'}
            value={correo}
            aria-invalid={errorCorreo ? true : undefined}
            aria-describedby={errorCorreo ? `${correoId}-error` : undefined}
            onChange={(evento) => {
              setCorreo(evento.target.value)
              if (errorCorreo) setErrorCorreo('')
            }}
          />
          {errorCorreo && (
            <p id={`${correoId}-error`} className="campo-error" role="alert">
              {errorCorreo}
            </p>
          )}
        </div>

        {errorGeneral && (
          <p className="aviso-error" role="alert">
            {errorGeneral}
          </p>
        )}

        <Boton type="submit" disabled={enviando}>
          {enviando ? 'Enviando código…' : 'Enviarme un código'}
        </Boton>
      </form>

      <div className="cuenta-enlaces">
        <button type="button" className="enlace-texto" onClick={alIrARegistro} disabled={enviando}>
          Crear cuenta
        </button>
        <button type="button" className="enlace-texto" onClick={alVolver} disabled={enviando}>
          Volver
        </button>
      </div>
    </section>
  )
}
