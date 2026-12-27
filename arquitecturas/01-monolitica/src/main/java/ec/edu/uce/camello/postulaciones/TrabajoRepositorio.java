package ec.edu.uce.camello.postulaciones;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class TrabajoRepositorio {

    private final JdbcTemplate jdbcTemplate;

    public TrabajoRepositorio(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public long crear(long postulacionId) {
        return jdbcTemplate.queryForObject(
                "INSERT INTO trabajo (postulacion_id) VALUES (?) RETURNING id", Long.class, postulacionId);
    }

    /** Borra el trabajo solo si no ha empezado. Devuelve si lo pudo borrar. */
    public boolean borrarSinEmpezar(long postulacionId) {
        return jdbcTemplate.update("""
                DELETE FROM trabajo
                WHERE postulacion_id = ? AND estado = 'POR_EMPEZAR'
                """, postulacionId) == 1;
    }
}
