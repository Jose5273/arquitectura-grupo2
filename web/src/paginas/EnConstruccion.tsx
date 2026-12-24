import { Etiqueta } from '../componentes/Etiqueta'
import { Tarjeta } from '../componentes/Tarjeta'

/** Ocupa el lugar de una pantalla hasta que su tarjeta de Jira la construya. */
export function EnConstruccion({ titulo, tarjeta }: { titulo: string; tarjeta: string }) {
  return (
    <>
      <h1>{titulo}</h1>
      <Tarjeta>
        <Etiqueta>En construcción</Etiqueta>
        <p>Esta pantalla llega con {tarjeta}.</p>
      </Tarjeta>
    </>
  )
}
