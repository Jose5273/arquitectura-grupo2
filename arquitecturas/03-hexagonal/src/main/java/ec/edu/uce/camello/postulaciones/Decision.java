package ec.edu.uce.camello.postulaciones;

import ec.edu.uce.camello.dominio.postulaciones.EstadoDePostulacion;
import jakarta.validation.constraints.NotNull;

public record Decision(@NotNull(message = "Elige una decisión") EstadoDePostulacion estado) {
}
