package ec.edu.uce.camello.ofertas;

import static java.util.stream.Collectors.toMap;

import java.util.Collection;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import ec.edu.uce.camello.cuentas.ConsultaDeCuentasServicio;
import ec.edu.uce.camello.cuentas.DatosDelLocal;
import ec.edu.uce.camello.errores.CodigoDeError;
import ec.edu.uce.camello.errores.ErrorDeNegocio;

@Service
public class OfertaServicio {

    private final OfertaRepositorio ofertas;
    private final ConsultaDeCuentasServicio cuentas;

    public OfertaServicio(OfertaRepositorio ofertas, ConsultaDeCuentasServicio cuentas) {
        this.ofertas = ofertas;
        this.cuentas = cuentas;
    }

    public List<Oferta> consultarPublicadas() {
        Map<Long, DatosDelLocal> locales = cuentas.consultarLocales();
        return ofertas.consultarPublicadas().stream()
                .filter(oferta -> locales.containsKey(oferta.negocioId()))
                .map(oferta -> completar(oferta, locales))
                .toList();
    }

    public Oferta buscarOferta(long ofertaId) {
        Map<Long, DatosDelLocal> locales = cuentas.consultarLocales();
        return ofertas.buscarPorId(ofertaId)
                .filter(oferta -> locales.containsKey(oferta.negocioId()))
                .map(oferta -> completar(oferta, locales))
                .orElseThrow(() -> new ErrorDeNegocio(
                        CodigoDeError.NO_EXISTE, "No encontramos lo que buscas."));
    }

    public Map<Long, Oferta> buscarOfertas(Collection<Long> ofertaIds) {
        Map<Long, DatosDelLocal> locales = cuentas.consultarLocales();
        return ofertas.buscarPorIds(ofertaIds).stream()
                .collect(toMap(Oferta::id, oferta -> completar(oferta, locales)));
    }

    public List<Long> idsDelNegocio(long negocioId) {
        return ofertas.idsDelNegocio(negocioId);
    }

    /** Se usa dentro de una transacción: nadie más cambia la oferta hasta que termine. */
    public Oferta buscarOfertaParaCambiar(long ofertaId) {
        ofertas.bloquear(ofertaId);
        return buscarOferta(ofertaId);
    }

    public void cerrarOferta(long ofertaId) {
        ofertas.cambiarEstado(ofertaId, Oferta.CERRADA);
    }

    public void reabrirOferta(long ofertaId) {
        ofertas.cambiarEstado(ofertaId, Oferta.PUBLICADA);
    }

    private static Oferta completar(Oferta oferta, Map<Long, DatosDelLocal> locales) {
        DatosDelLocal local = locales.get(oferta.negocioId());
        return oferta.conNegocio(local.nombre(), local.barrio());
    }
}
