package ec.edu.uce.camello.emparejamiento;

import java.util.HashMap;
import java.util.Map;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
class ExperienciaRepositorio {

    private final JdbcTemplate jdbcTemplate;

    public ExperienciaRepositorio(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public Map<String, Integer> terminadosPorCategoria(long estudianteId) {
        Map<String, Integer> terminados = new HashMap<>();
        jdbcTemplate.query("""
                SELECT categoria, cantidad
                FROM emparejamiento.experiencia
                WHERE estudiante_id = ?
                """, fila -> {
            terminados.put(fila.getString("categoria"), fila.getInt("cantidad"));
        }, estudianteId);
        return terminados;
    }

    public void sumarTerminado(long estudianteId, String categoria) {
        jdbcTemplate.update("""
                INSERT INTO emparejamiento.experiencia (estudiante_id, categoria, cantidad)
                VALUES (?, ?, 1)
                ON CONFLICT (estudiante_id, categoria) DO UPDATE SET cantidad = experiencia.cantidad + 1
                """, estudianteId, categoria);
    }
}
