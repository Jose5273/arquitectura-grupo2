import { useState } from 'react'
import type { components } from '../../api/tipos'
import { Boton } from '../../componentes/Boton'
import { ModalCalificar } from './Calificar'

type Trabajo = components['schemas']['Trabajo']

/** Por qué no se puede calificar ahora: `puedoCalificar` lo decide el servidor. */
export function motivoSinCalificar({ estado, oferta }: Trabajo) {
  const esFijo = oferta.turno.tipo === 'SEMANAL'
  if (estado === 'POR_EMPEZAR') return `Podrás calificar cuando ${esFijo ? 'empiece' : 'termine'}.`
  return esFijo && estado === 'EN_CURSO' ? 'Ya calificaste este mes.' : 'Ya calificaste este trabajo.'
}

export function textoDeCalificar(oferta: Trabajo['oferta']): string {
  return oferta.turno.tipo === 'SEMANAL' ? 'Calificar este mes' : 'Calificar trabajo'
}

export function AccionDeCalificar({
  trabajo,
  variante = 'borde',
  alCalificar,
}: {
  trabajo: Trabajo
  variante?: 'borde' | 'primario'
  alCalificar?: () => void
}) {
  const [abierta, setAbierta] = useState(false)

  if (!trabajo.puedoCalificar) return <p className="motivo-calificar">{motivoSinCalificar(trabajo)}</p>
  return (
    <>
      <Boton type="button" variante={variante} chico onClick={() => setAbierta(true)}>
        {textoDeCalificar(trabajo.oferta)}
      </Boton>
      {abierta && (
        <ModalCalificar
          trabajo={trabajo}
          alCerrar={(enviada) => {
            setAbierta(false)
            if (enviada) alCalificar?.()
          }}
        />
      )}
    </>
  )
}
