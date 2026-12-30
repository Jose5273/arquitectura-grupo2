package ec.edu.uce.camello.emparejamiento;

import ec.edu.uce.camello.ofertas.Oferta;

/** Interfaz pública del módulo Emparejamiento para los demás módulos. */
public interface EmparejamientoApi {

    Recomendacion verRecomendacion(long estudianteId, long ofertaId);

    boolean sigueCabiendo(long estudianteId, long ofertaId);

    void ocuparHorario(long estudianteId, long trabajoId, Oferta oferta);

    void registrarTrabajoTerminado(long estudianteId, long trabajoId, String categoria);
}