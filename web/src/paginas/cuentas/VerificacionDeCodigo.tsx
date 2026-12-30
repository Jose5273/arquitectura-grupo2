import { useId, useState, type FormEvent } from 'react'
import { pedir } from '../../api/cliente'
import { ErrorDeApi } from '../../api/errores'
import { guardarSesion } from '../../api/sesion'
import { Boton } from '../../componentes/Boton'
import { erroresPorCampo } from '../../utilidades/campos'
import { validarCodigo } from '../../validadores/cuenta'

interface Props {
  correo: string
  origen: 'registro' | 'ingreso'
  alVolver: () => void
}

export function VerificacionDeCodigo({ correo, origen, alVolver }: Props) {
  const [codigo, setCodigo] = useState('')
  const [errorCodigo, setErrorCodigo] = useState('')
  const [errorGeneral, setErrorGeneral] = useState('')
  const [codigoInvalido, setCodigoInvalido] = useState(false)
  const [avisoReenvio, setAvisoReenvio] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [reenviando, setReenviando] = useState(false)
  const codigoId = useId()

  async function entrar(evento: FormEvent) {
    evento.preventDefault()
    const limpio = codigo.trim()
    const problema = validarCodigo(limpio)
    if (problema) {
      setErrorCodigo(problema)
      setErrorGeneral('')
      setCodigoInvalido(false)
      return
    }
    setErrorCodigo('')
    setErrorGeneral('')
    setCodigoInvalido(false)
    setAvisoReenvio('')
    setEnviando(true)
    try {
      const sesion = await pedir('post', '/sesiones', { cuerpo: { correo, codigo: limpio } })
      guardarSesion(sesion)
    } catch (causa) {
      if (causa instanceof ErrorDeApi) {
        if (causa.codigo === 'CODIGO_INVALIDO') {
          setCodigoInvalido(true)
          setErrorGeneral(causa.message)
        } else if (causa.codigo === 'DATOS_INVALIDOS') {
          const campos = erroresPorCampo(causa.campos)
          setErrorCodigo(campos.codigo ?? '')
          setErrorGeneral(campos.codigo ? '' : campos.correo ?? causa.message)
        } else {
          setErrorGeneral(causa.message)
        }
      } else {
        setErrorGeneral('No pudimos verificar el código. Inténtalo otra vez.')
      }
    } finally {
      setEnviando(false)
    }
  }

  async function pedirOtroCodigo() {
    setReenviando(true)
    setAvisoReenvio('')
    setErrorGeneral('')
    setCodigoInvalido(false)
    try {
      await pedir('post', '/codigos', { cuerpo: { correo } })
      setCodigo('')
      setAvisoReenvio(
        origen === 'registro'
          ? 'Enviamos un código nuevo a tu correo.'
          : 'Si existe una cuenta con ese correo, enviamos un código nuevo.',
      )
    } catch (causa) {
      setErrorGeneral(
        causa instanceof ErrorDeApi ? causa.message : 'No pudimos enviar otro código.',
      )
    } finally {
      setReenviando(false)
    }
  }

  return (
    <section className="cuenta-arco cuenta-arco-codigo" aria-labelledby="verificar-titulo">
      <h1 id="verificar-titulo" className="cuenta-titulo">
        Verifica tu correo
      </h1>
      <p className="ayuda cuenta-subtitulo">
        {origen === 'registro' ? (
          <>
            Enviamos un código a <strong>{correo}</strong>
          </>
        ) : (
          <>
            Si existe una cuenta con <strong>{correo}</strong>, enviamos un código de 4 números.
          </>
        )}
      </p>

      <form className="formulario-cuenta" onSubmit={entrar} noValidate>
        <div className="campo campo-codigo">
          <label className="solo-lector" htmlFor={codigoId}>
            Código de 4 números
          </label>
          <input
            id={codigoId}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={4}
            placeholder="0000"
            value={codigo}
            aria-invalid={errorCodigo ? true : undefined}
            aria-describedby={errorCodigo ? `${codigoId}-error` : undefined}
            onChange={(evento) => {
              setCodigo(evento.target.value.replace(/\D/g, '').slice(0, 4))
              if (errorCodigo) setErrorCodigo('')
            }}
          />
          {errorCodigo && (
            <p id={`${codigoId}-error`} className="campo-error" role="alert">
              {errorCodigo}
            </p>
          )}
        </div>

        {avisoReenvio && (
          <p className="aviso-info" role="status">
            {avisoReenvio}
          </p>
        )}

        {errorGeneral && (
          <div className="aviso-error" role="alert">
            <p>{errorGeneral}</p>
            {codigoInvalido && (
              <Boton variante="borde" chico onClick={pedirOtroCodigo} disabled={reenviando}>
                {reenviando ? 'Enviando…' : 'Pedir otro código'}
              </Boton>
            )}
          </div>
        )}

        <Boton type="submit" disabled={enviando}>
          {enviando ? 'Verificando…' : 'Verificar'}
        </Boton>
      </form>

      <div className="cuenta-enlaces">
        {!codigoInvalido && (
          <button
            type="button"
            className="enlace-texto"
            onClick={pedirOtroCodigo}
            disabled={reenviando || enviando}
          >
            {reenviando ? 'Enviando…' : 'Pedir otro código'}
          </button>
        )}
        <button type="button" className="enlace-texto" onClick={alVolver} disabled={enviando}>
          Usar otro correo
        </button>
      </div>
    </section>
  )
}
