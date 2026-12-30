package ec.edu.uce.camello.postulaciones;

import java.util.List;

import ec.edu.uce.camello.cuentas.seguridad.SesionAutenticada;

/** Interfaz pública del módulo Postulaciones para los demás módulos. */
public interface PostulacionesApi {

    PostulacionEnviada postular(long estudianteId, long ofertaId);

    List<PostulacionEnviada> listarEnviadas(long estudianteId, EstadoDePostulacion estado);

    List<PostulacionRecibida> listarRecibidas(long empleadorId, long ofertaId);

    PostulacionRecibida decidir(long empleadorId, long postulacionId, EstadoDePostulacion decision);

    List<Trabajo> listarTrabajos(SesionAutenticada sesion, EstadoDeTrabajo estado);

    Trabajo avanzarTrabajo(SesionAutenticada sesion, long trabajoId, EstadoDeTrabajo siguiente);

    PeriodoCalificado calificar(SesionAutenticada sesion, long trabajoId, CalificacionNueva nueva);

    List<PeriodoCalificado> verCalificacionesDelTrabajo(SesionAutenticada sesion, long trabajoId);

    List<Calificacion> listarCalificacionesRecibidas(long cuentaId);
}