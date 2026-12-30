package ec.edu.uce.camello.postulaciones;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
class TrabajoRepositorio {

    private static final String CONSULTA = """
            SELECT t.id, p.oferta_id, p.estudiante_id, t.estado, t.terminado_en
            FROM postulaciones.trabajo t
            JOIN postulaciones.postulacion p ON p.id = t.postulacion_id
            """;

    private static final String DEL_MAS_NUEVO = " ORDER BY t.creado_en DESC, t.id DESC";

    private final JdbcTemplate jdbcTemplate;

    public TrabajoRepositorio(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public long crear(long postulacionId) {
        return jdbcTemplate.queryForObject(
                "INSERT INTO postulaciones.trabajo (postulacion_id) VALUES (?) RETURNING id", Long.class, postulacionId);
    }

    public Optional<TrabajoGuardado> buscarPorId(long trabajoId) {
        return jdbcTemplate.query(CONSULTA + "WHERE t.id = ?", this::leerTrabajo, trabajoId)
                .stream().findFirst();
    }

    /** Hace esperar a cualquier otra petición que quiera cambiar este trabajo. */
    public Optional<TrabajoGuardado> buscarParaCambiar(long trabajoId) {
        return jdbcTemplate.query(CONSULTA + "WHERE t.id = ? FOR UPDATE OF t", this::leerTrabajo, trabajoId)
                .stream().findFirst();
    }

    public List<TrabajoGuardado> delEstudiante(long estudianteId) {
        return jdbcTemplate.query(CONSULTA + "WHERE p.estudiante_id = ?" + DEL_MAS_NUEVO,
                this::leerTrabajo, estudianteId);
    }

    public List<TrabajoGuardado> deLasOfertas(List<Long> ofertaIds) {
        return jdbcTemplate.query(CONSULTA + "WHERE p.oferta_id = ANY (?)" + DEL_MAS_NUEVO,
                this::leerTrabajo, (Object) ofertaIds.toArray(Long[]::new));
    }

    public void empezar(long trabajoId, Instant ahora) {
        jdbcTemplate.update("""
                UPDATE postulaciones.trabajo SET estado = 'EN_CURSO', iniciado_en = ? WHERE id = ?
                """, enUtc(ahora), trabajoId);
    }

    /** Un trabajo de un solo día no pasa por EN_CURSO, así que empieza y termina a la vez. */
    public void terminar(long trabajoId, Instant ahora) {
        jdbcTemplate.update("""
                UPDATE postulaciones.trabajo
                SET estado = 'TERMINADO', iniciado_en = COALESCE(iniciado_en, ?), terminado_en = ?
                WHERE id = ?
                """, enUtc(ahora), enUtc(ahora), trabajoId);
    }

    private TrabajoGuardado leerTrabajo(ResultSet fila, int numero) throws SQLException {
        OffsetDateTime terminadoEn = fila.getObject("terminado_en", OffsetDateTime.class);
        return new TrabajoGuardado(
                fila.getLong("id"),
                fila.getLong("oferta_id"),
                fila.getLong("estudiante_id"),
                EstadoDeTrabajo.valueOf(fila.getString("estado")),
                terminadoEn == null ? null : terminadoEn.toInstant());
    }

    private static OffsetDateTime enUtc(Instant instante) {
        return instante.atOffset(ZoneOffset.UTC);
    }

    /** Borra el trabajo solo si no ha empezado. Devuelve si lo pudo borrar. */
    public boolean borrarSinEmpezar(long postulacionId) {
        return jdbcTemplate.update("""
                DELETE FROM postulaciones.trabajo
                WHERE postulacion_id = ? AND estado = 'POR_EMPEZAR'
                """, postulacionId) == 1;
    }
}
