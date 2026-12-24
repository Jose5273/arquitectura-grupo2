import { useState } from 'react'
import { arquitecturaActual } from '../../api/arquitecturas'
import { pedir } from '../../api/cliente'
import { ErrorDeApi } from '../../api/errores'
import { guardarSesion } from '../../api/sesion'
import { Boton } from '../../componentes/Boton'
import { SelectorDeArquitectura } from '../../componentes/SelectorDeArquitectura'
import { Tarjeta } from '../../componentes/Tarjeta'

/** Permite probar los dos menús. CAM-17 la cambia por el ingreso con código. */
export function EntradaProvisional() {
  const [error, setError] = useState('')
  const conEjemplos = arquitecturaActual().url === null

  async function entrar(correo: string) {
    try {
      guardarSesion(await pedir('post', '/sesiones', { cuerpo: { correo, codigo: '1234' } }))
    } catch (causa) {
      setError(causa instanceof ErrorDeApi ? causa.message : 'No pudimos entrar.')
    }
  }

  return (
    <main className="entrada">
      <img src="/logo.png" alt="" width="128" height="128" />
      <h1>Camello</h1>
      <p>Trabajo estudiantil en Quito</p>
      <Tarjeta>
        {conEjemplos ? (
          <>
            <Boton onClick={() => entrar('dani@uce.edu.ec')}>Busco camello</Boton>
            <Boton variante="borde" onClick={() => entrar('raul@elportal.example')}>
              Ofrezco camello
            </Boton>
          </>
        ) : (
          <p>El ingreso con código llega con CAM-17. Elige «Datos de ejemplo» para ver la web.</p>
        )}
        {error && <p role="alert">{error}</p>}
        <SelectorDeArquitectura />
      </Tarjeta>
    </main>
  )
}
