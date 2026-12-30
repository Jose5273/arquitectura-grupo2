import { Navigate, Route, Routes } from 'react-router'
import { useSesion } from '../hooks/useSesion'
import { CrearPerfil } from '../paginas/cuentas/CrearPerfil'
import { Cuentas } from '../paginas/cuentas/Cuentas'
import { CrearNegocio } from '../paginas/empleador/CrearNegocio'
import { EquipoEmpleador } from '../paginas/empleador/EquipoEmpleador'
import { InicioEmpleador } from '../paginas/empleador/InicioEmpleador'
import { NegocioEmpleador } from '../paginas/empleador/NegocioEmpleador'
import { PostulantesEmpleador } from '../paginas/empleador/PostulantesEmpleador'
import { MiPerfil } from '../paginas/perfil/MiPerfil'
import { DetalleDeTrabajo } from '../paginas/trabajos/DetalleDeTrabajo'
import { Inicio } from '../paginas/trabajos/Inicio'
import { PerfilDeNegocio } from '../paginas/trabajos/PerfilDeNegocio'
import { Trabajos } from '../paginas/trabajos/Trabajos'
import { Aceptados } from '../paginas/postulaciones/Aceptados'
import { Historial } from '../paginas/postulaciones/Historial'
import { Calificar } from '../paginas/postulaciones/Calificar'
import { PlantillaConMenu } from '../plantillas/PlantillaConMenu'

const rutasDeEstudiante = (
  <>
    <Route index element={<Inicio />} />
    <Route path="trabajo" element={<Trabajos />} />
    <Route path="trabajo/:ofertaId" element={<DetalleDeTrabajo />} />
    <Route path="negocios/:negocioId" element={<PerfilDeNegocio />} />
    <Route path="aceptados" element={<Aceptados />} />
    <Route path="historial" element={<Historial />} />
    <Route path="trabajos/:trabajoId/calificar" element={<Calificar />} />
    <Route path="perfil" element={<MiPerfil />} />
  </>
)

const rutasDeEmpleador = (
  <>
    <Route index element={<InicioEmpleador />} />
    <Route path="postulantes" element={<PostulantesEmpleador />} />
    <Route path="equipo" element={<EquipoEmpleador />} />
    <Route path="negocio" element={<NegocioEmpleador />} />
  </>
)

export function Rutas() {
  const sesion = useSesion()
  if (!sesion) return <Cuentas />
  if (sesion.cuenta.rol === 'ESTUDIANTE' && !sesion.perfilCompleto) {
    return <CrearPerfil sesion={sesion} />
  }
  if (sesion.cuenta.rol === 'EMPLEADOR' && !sesion.perfilCompleto) {
    return <CrearNegocio sesion={sesion} />
  }
  return (
    <Routes>
      <Route element={<PlantillaConMenu sesion={sesion} />}>
        {sesion.cuenta.rol === 'ESTUDIANTE' ? rutasDeEstudiante : rutasDeEmpleador}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}