package ec.edu.uce.camello.postulaciones;

import java.time.Instant;

record TrabajoGuardado(
        long id,
        long ofertaId,
        long estudianteId,
        EstadoDeTrabajo estado,
        Instant terminadoEn) {
}
