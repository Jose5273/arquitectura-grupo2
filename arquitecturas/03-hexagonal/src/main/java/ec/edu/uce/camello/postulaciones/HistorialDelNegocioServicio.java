package ec.edu.uce.camello.postulaciones;

import org.springframework.stereotype.Service;

import ec.edu.uce.camello.aplicacion.postulaciones.puerto.salida.NotaRepositorio;
import ec.edu.uce.camello.cuentas.HistorialDelNegocio;
import ec.edu.uce.camello.dominio.cuentas.NotaDelNegocio;
import ec.edu.uce.camello.ofertas.OfertaServicio;

/**
 * Implementa el puerto que Cuentas usa para la nota visible y los estudiantes que trabajaron
 * en un negocio, con las tablas de Postulaciones y los ids de oferta que presta Ofertas.
 */
@Service
public class HistorialDelNegocioServicio implements HistorialDelNegocio {

    private final NotaRepositorio notas;
    private final OfertaServicio ofertas;

    public HistorialDelNegocioServicio(NotaRepositorio notas, OfertaServicio ofertas) {
        this.notas = notas;
        this.ofertas = ofertas;
    }

    @Override
    public NotaDelNegocio notaDelNegocio(long negocioId) {
        return notas.notaDelNegocio(ofertas.idsDelNegocio(negocioId));
    }

    @Override
    public int estudiantesQueTrabajaron(long negocioId) {
        return notas.estudiantesQueTrabajaron(ofertas.idsDelNegocio(negocioId));
    }
}
