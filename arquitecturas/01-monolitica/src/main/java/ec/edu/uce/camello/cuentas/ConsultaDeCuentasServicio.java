package ec.edu.uce.camello.cuentas;

import java.util.Map;
import java.util.Optional;

import org.springframework.stereotype.Service;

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

    public Map<Long, DatosDelLocal> consultarLocales() {
        return repositorio.consultarLocales();
    }
}
