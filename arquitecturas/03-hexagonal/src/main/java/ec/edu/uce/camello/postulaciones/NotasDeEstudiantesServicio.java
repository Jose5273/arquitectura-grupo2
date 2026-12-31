package ec.edu.uce.camello.postulaciones;

import org.springframework.stereotype.Service;

import ec.edu.uce.camello.aplicacion.postulaciones.puerto.salida.NotaRepositorio;
import ec.edu.uce.camello.dominio.cuentas.Nota;
import ec.edu.uce.camello.cuentas.NotasDeEstudiantes;

/**
 * Implementa el puerto de Cuentas con las tablas de Postulaciones,
 * para que Cuentas no lea calificaciones por su cuenta.
 */
@Service
public class NotasDeEstudiantesServicio implements NotasDeEstudiantes {

    private final NotaRepositorio notas;

    public NotasDeEstudiantesServicio(NotaRepositorio notas) {
        this.notas = notas;
    }

    @Override
    public Nota notaDelEstudiante(long estudianteId) {
        return notas.notaDelEstudiante(estudianteId);
    }
}
