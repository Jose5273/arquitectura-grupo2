package ec.edu.uce.camello.cuentas;

import java.util.Map;
import java.util.Optional;

import org.springframework.stereotype.Service;

import ec.edu.uce.camello.errores.CodigoDeError;
import ec.edu.uce.camello.errores.ErrorDeNegocio;

/** Lo que Cuentas le presta a las otras partes, para que ninguna lea sus tablas. */
@Service
public class ConsultaDeCuentasServicio {

    private final ConsultaDeCuentasRepositorio repositorio;

    public ConsultaDeCuentasServicio(ConsultaDeCuentasRepositorio repositorio) {
        this.repositorio = repositorio;
    }

    /** Está vacío si el estudiante todavía no completa su perfil. */
    public Optional<PerfilDelEstudiante> buscarPerfil(long estudianteId) {
        return repositorio.buscarPerfil(estudianteId);
    }

    public DatosDelPostulante buscarPostulante(long estudianteId) {
        return repositorio.buscarPostulante(estudianteId).orElseThrow(() -> new ErrorDeNegocio(
                CodigoDeError.NO_EXISTE, "No encontramos lo que buscas."));
    }

    public Map<Long, DatosDelLocal> consultarLocales() {
        return repositorio.consultarLocales();
    }
}
