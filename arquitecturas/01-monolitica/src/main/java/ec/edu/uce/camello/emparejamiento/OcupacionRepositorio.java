package ec.edu.uce.camello.emparejamiento;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class OcupacionRepositorio {

    private final JdbcTemplate jdbcTemplate;

    public OcupacionRepositorio(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Ocupacion> trabajosDe(long estudianteId) {
        return jdbcTemplate.query("""
                SELECT titulo, dia, fecha, desde, hasta
                FROM bloque_ocupado
                WHERE estudiante_id = ?
                """, (fila, numero) -> {
            LocalDate fecha = fila.getObject("fecha", LocalDate.class);
            LocalTime desde = fila.getObject("desde", LocalTime.class);
            LocalTime hasta = fila.getObject("hasta", LocalTime.class);
            Bloque bloque = fecha != null
                    ? new Bloque(fecha, desde, hasta)
                    : new Bloque(Dia.valueOf(fila.getString("dia")).deLaSemana(), desde, hasta);
            return new Ocupacion(TipoDeOcupacion.TRABAJO, fila.getString("titulo"), bloque);
        }, estudianteId);
    }
}
