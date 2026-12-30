package ec.edu.uce.camello.postulaciones;

import java.util.List;

import org.springframework.stereotype.Service;

import ec.edu.uce.camello.cuentas.seguridad.SesionAutenticada;

@Service
class PostulacionesModulo implements PostulacionesApi {

    private final PostulacionServicio postulaciones;
    private final TrabajoServicio trabajos;
    private final CalificacionServicio calificaciones;

    PostulacionesModulo(
            PostulacionServicio postulaciones,
            TrabajoServicio trabajos,
            CalificacionServicio calificaciones) {
        this.postulaciones = postulaciones;
        this.trabajos = trabajos;
        this.calificaciones = calificaciones;
    }

    @Override
    public PostulacionEnviada postular(long estudianteId, long ofertaId) {
        return postulaciones.postular(estudianteId, ofertaId);
    }

    @Override
    public List<PostulacionEnviada> listarEnviadas(long estudianteId, EstadoDePostulacion estado) {
        return postulaciones.listarEnviadas(estudianteId, estado);
    }

    @Override
    public List<PostulacionRecibida> listarRecibidas(long empleadorId, long ofertaId) {
        return postulaciones.listarRecibidas(empleadorId, ofertaId);
    }

    @Override
    public PostulacionRecibida decidir(long empleadorId, long postulacionId, EstadoDePostulacion decision) {
        return postulaciones.decidir(empleadorId, postulacionId, decision);
    }

    @Override
    public List<Trabajo> listarTrabajos(SesionAutenticada sesion, EstadoDeTrabajo estado) {
        return trabajos.listarTrabajos(sesion, estado);
    }

    @Override
    public Trabajo avanzarTrabajo(SesionAutenticada sesion, long trabajoId, EstadoDeTrabajo siguiente) {
        return trabajos.avanzarTrabajo(sesion, trabajoId, siguiente);
    }

    @Override
    public PeriodoCalificado calificar(SesionAutenticada sesion, long trabajoId, CalificacionNueva nueva) {
        return calificaciones.calificar(sesion, trabajoId, nueva);
    }

    @Override
    public List<PeriodoCalificado> verCalificacionesDelTrabajo(SesionAutenticada sesion, long trabajoId) {
        return calificaciones.verCalificacionesDelTrabajo(sesion, trabajoId);
    }

    @Override
    public List<Calificacion> listarCalificacionesRecibidas(long cuentaId) {
        return calificaciones.listarRecibidas(cuentaId);
    }
}