import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router'
import { pedir } from '../api/cliente'
import { guardarSesion, type Sesion } from '../api/sesion'
import { Boton } from '../componentes/Boton'
import { Icono } from '../componentes/Icono'
import { SelectorDeArquitectura } from '../componentes/SelectorDeArquitectura'
import { menus } from './menus'

async function salir() {
  try {
    await pedir('delete', '/sesiones/actual')
  } catch {
    // Aunque el servidor no responda, la persona debe poder salir de este dispositivo.
  }
  guardarSesion(null)
}

export function PlantillaConMenu({ sesion: { cuenta } }: { sesion: Sesion }) {
  // En computadora el menú siempre se ve; el botón solo aparece en celular.
  const [abierto, setAbierto] = useState(false)
  const cerrar = () => setAbierto(false)

  return (
    <div className="plantilla">
      <header className="lateral">
        <div className="lateral-barra">
          <button
            type="button"
            className="boton-menu"
            aria-label="Menú"
            aria-expanded={abierto}
            aria-controls="menu"
            onClick={() => setAbierto(!abierto)}
          >
            <Icono trazo="M4 6H20M4 12H20M4 18H20" />
          </button>
          camello
        </div>
        <div id="menu" className={`lateral-contenido ${abierto ? 'abierto' : ''}`}>
          <nav className="menu" aria-label="Menú principal">
            {menus[cuenta.rol].map(({ ruta, texto, icono }) => (
              <NavLink key={ruta} to={ruta} end={ruta === '/'} onClick={cerrar}>
                <Icono trazo={icono} />
                {texto}
              </NavLink>
            ))}
          </nav>
          <SelectorDeArquitectura />
          <div className="lateral-cuenta">
            <Link
              to={cuenta.rol === 'ESTUDIANTE' ? '/perfil' : '/negocio'}
              className="inicial"
              aria-label={`Perfil de ${cuenta.nombre}`}
              onClick={cerrar}
            >
              {cuenta.nombre[0]}
            </Link>
            <Boton variante="borde" chico onClick={salir}>
              Salir
            </Boton>
          </div>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  )
}
