package ec.edu.uce.camello.postulaciones;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Arrays;
import java.util.List;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import ec.edu.uce.camello.cuentas.dominio.Rol;

@Repository
class CalificacionRepositorio {

    private static final String CONSULTA = """
            SELECT p.oferta_id, p.estudiante_id, c.autor, c.periodo, c.nota, c.comentario, c.enviada_en,
                   ARRAY(SELECT e.etiqueta FROM postulaciones.calificacion_etiqueta e
                         WHERE e.calificacion_id = c.id) AS etiquetas
            FROM postulaciones.calificacion c
            JOIN postulaciones.trabajo t ON t.id = c.trabajo_id
            JOIN postulaciones.postulacion p ON p.id = t.postulacion_id
            """;

    private static final String VISIBLES_DEL_MAS_NUEVO = """
             AND EXISTS (
                SELECT 1 FROM postulaciones.calificacion otra
                WHERE otra.trabajo_id = c.trabajo_id
                  AND otra.periodo = c.periodo
                  AND otra.autor <> c.autor
            )
            ORDER BY c.enviada_en DESC, c.id DESC
            """;

    private final JdbcTemplate jdbcTemplate;

    public CalificacionRepositorio(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public void crear(long trabajoId, Rol autor, String periodo, CalificacionNueva nueva, Instant ahora) {
        long calificacionId = jdbcTemplate.queryForObject("""
                INSERT INTO postulaciones.calificacion (trabajo_id, autor, periodo, nota, comentario, enviada_en)
                VALUES (?, ?, ?, ?, ?, ?)
                RETURNING id
                """, Long.class, trabajoId, autor.name(), periodo, nueva.nota(), nueva.comentario(),
                ahora.atOffset(ZoneOffset.UTC));
        for (Etiqueta etiqueta : nueva.etiquetas()) {
            jdbcTemplate.update("""
                    INSERT INTO postulaciones.calificacion_etiqueta (calificacion_id, etiqueta) VALUES (?, ?)
                    """, calificacionId, etiqueta.name());
        }
    }

    public boolean yaCalifico(long trabajoId, Rol autor, String periodo) {
        return Boolean.TRUE.equals(jdbcTemplate.queryForObject("""
                SELECT EXISTS (
                    SELECT 1 FROM postulaciones.calificacion WHERE trabajo_id = ? AND autor = ? AND periodo = ?
                )
                """, Boolean.class, trabajoId, autor.name(), periodo));
    }

    public List<CalificacionGuardada> delTrabajo(long trabajoId) {
        return jdbcTemplate.query(CONSULTA + "WHERE t.id = ? ORDER BY c.periodo DESC",
                this::leerCalificacion, trabajoId);
    }

    public List<CalificacionGuardada> visiblesDelEstudiante(long estudianteId) {
        return jdbcTemplate.query(
                CONSULTA + "WHERE p.estudiante_id = ? AND c.autor = 'EMPLEADOR'" + VISIBLES_DEL_MAS_NUEVO,
                this::leerCalificacion, estudianteId);
    }

    public List<CalificacionGuardada> visiblesDeLasOfertas(List<Long> ofertaIds) {
        return jdbcTemplate.query(
                CONSULTA + "WHERE p.oferta_id = ANY (?) AND c.autor = 'ESTUDIANTE'" + VISIBLES_DEL_MAS_NUEVO,
                this::leerCalificacion, (Object) ofertaIds.toArray(Long[]::new));
    }

    private CalificacionGuardada leerCalificacion(ResultSet fila, int numero) throws SQLException {
        String[] etiquetas = (String[]) fila.getArray("etiquetas").getArray();
        return new CalificacionGuardada(
                fila.getLong("oferta_id"),
                fila.getLong("estudiante_id"),
                Rol.valueOf(fila.getString("autor")),
                fila.getString("periodo"),
                fila.getInt("nota"),
                Arrays.stream(etiquetas).map(Etiqueta::valueOf).sorted().toList(),
                fila.getString("comentario"),
                fila.getObject("enviada_en", OffsetDateTime.class).toInstant());
    }
}
