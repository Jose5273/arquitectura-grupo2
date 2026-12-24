import { useMemo, useSyncExternalStore } from 'react'
import { leerSesion, suscribirSesion, textoDeSesion } from '../api/sesion'

export function useSesion() {
  // React compara por identidad, así que se observa el texto y no el objeto.
  const texto = useSyncExternalStore(suscribirSesion, textoDeSesion, textoDeSesion)
  return useMemo(() => leerSesion(), [texto])
}
