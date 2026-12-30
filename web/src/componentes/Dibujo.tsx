export type NombreDeDibujo =
  | 'computadora'
  | 'clase'
  | 'pagina-web'
  | 'cuentas'
  | 'fotos'
  | 'libros'
  | 'audio'
  | 'farmacia'
  | 'atencion'

/** Dibujo del Figma, solo decorativo: el texto que lo acompaña ya dice qué es. */
export function Dibujo({ nombre }: { nombre: NombreDeDibujo }) {
  return <img className="dibujo" src={`/dibujos/${nombre}.svg`} alt="" />
}
