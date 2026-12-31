package ec.edu.uce.camello.postulaciones;

import java.time.Clock;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import ec.edu.uce.camello.aplicacion.emparejamiento.puerto.entrada.ReservarHorario;
import ec.edu.uce.camello.aplicacion.postulaciones.puerto.salida.CalificacionRepositorio;
import ec.edu.uce.camello.aplicacion.postulaciones.puerto.salida.TrabajoRepositorio;
import ec.edu.uce.camello.cuentas.ConsultaDeCuentasServicio;
import ec.edu.uce.camello.dominio.cuentas.DatosDelPostulante;
import ec.edu.uce.camello.dominio.cuentas.Rol;
import ec.edu.uce.camello.cuentas.seguridad.SesionAutenticada;
import ec.edu.uce.camello.dominio.errores.CodigoDeError;
import ec.edu.uce.camello.dominio.errores.ErrorDeNegocio;
import ec.edu.uce.camello.dominio.ofertas.Oferta;
import ec.edu.uce.camello.dominio.postulaciones.*;
import ec.edu.uce.camello.ofertas.OfertaServicio;

@Service
public class TrabajoServicio {

    private final TrabajoRepositorio trabajos;
    private final CalificacionRepositorio calificaciones;
    private final OfertaServicio ofertas;
    private final ReservarHorario horario;
    private final ConsultaDeCuentasServicio cuentas;
    private final Clock reloj;

    public TrabajoServicio(
            TrabajoRepositorio trabajos,
            CalificacionRepositorio calificaciones,
            OfertaServicio ofertas,
            ReservarHorario horario,
            ConsultaDeCuentasServicio cuentas,
            Clock reloj) {
        this.trabajos = trabajos;
        this.calificaciones = calificaciones;
        this.ofertas = ofertas;
        this.horario = horario;
        this.cuentas = cuentas;
        this.reloj = reloj;
    }

    public List<Trabajo> listarTrabajos(SesionAutenticada sesion, EstadoDeTrabajo estado) {
        List<TrabajoGuardado> guardados = sesion.rol() == Rol.ESTUDIANTE
                ? trabajos.delEstudiante(sesion.cuentaId())
                : trabajos.deLasOfertas(ofertas.idsDelNegocio(sesion.cuentaId()));
        Map<Long, Oferta> susOfertas = ofertas.buscarOfertas(
                guardados.stream().map(TrabajoGuardado::ofertaId).toList());
        return guardados.stream()
                .filter(trabajo -> estado == null || trabajo.estado() == estado)
                .map(trabajo -> armarTrabajo(trabajo, susOfertas.get(trabajo.ofertaId()), sesion.rol()))
                .toList();
    }

    /** Al terminar, también se libera el horario y se suma la experiencia. Todo se guarda junto. */
    @Transactional
    public Trabajo avanzarTrabajo(SesionAutenticada sesion, long trabajoId, EstadoDeTrabajo siguiente) {
        TrabajoGuardado trabajo = trabajos.buscarParaCambiar(trabajoId).orElseThrow(TrabajoServicio::noExiste);
        Oferta oferta = ofertas.buscarOferta(trabajo.ofertaId());
        if (oferta.negocioId() != sesion.cuentaId()) {
            throw sinPermiso();
        }
        if (!trabajo.estado().puedePasarA(siguiente, oferta.turno().esDeUnSoloDia())) {
            throw new ErrorDeNegocio(CodigoDeError.CAMBIO_NO_PERMITIDO,
                    trabajo.estado() == EstadoDeTrabajo.TERMINADO
                            ? "Un trabajo terminado no se puede reabrir."
                            : "Ese cambio no se puede hacer ahora.");
        }
        if (siguiente == EstadoDeTrabajo.EN_CURSO) {
            trabajos.empezar(trabajoId, reloj.instant());
        } else {
            trabajos.terminar(trabajoId, reloj.instant());
            horario.registrarTrabajoTerminado(trabajo.estudianteId(), trabajoId, oferta.categoria());
        }
        return armarTrabajo(exigirTrabajo(trabajoId), oferta, sesion.rol());
    }

    /** Devuelve el trabajo solo si la cuenta es del estudiante o del negocio. */
    TrabajoGuardado buscarTrabajoDe(SesionAutenticada sesion, long trabajoId) {
        TrabajoGuardado trabajo = exigirTrabajo(trabajoId);
        long participante = sesion.rol() == Rol.ESTUDIANTE
                ? trabajo.estudianteId()
                : ofertas.buscarOferta(trabajo.ofertaId()).negocioId();
        if (participante != sesion.cuentaId()) {
            throw sinPermiso();
        }
        return trabajo;
    }

    private Trabajo armarTrabajo(TrabajoGuardado trabajo, Oferta oferta, Rol rol) {
        DatosDelPostulante estudiante = cuentas.buscarPostulante(trabajo.estudianteId());
        return new Trabajo(
                trabajo.id(),
                trabajo.estado(),
                oferta,
                new Trabajo.EstudianteDelTrabajo(
                        estudiante.id(), estudiante.nombre(), estudiante.fotoUrl()),
                cuentas.buscarDireccion(oferta.negocioId()),
                puedeCalificar(trabajo, oferta, rol));
    }

    private boolean puedeCalificar(TrabajoGuardado trabajo, Oferta oferta, Rol rol) {
        Optional<YearMonth> periodo = PeriodoDeCalificacion.actual(trabajo, oferta.turno(), reloj.instant());
        return periodo.isPresent()
                && !calificaciones.yaCalifico(trabajo.id(), rol, periodo.get().toString());
    }

    private TrabajoGuardado exigirTrabajo(long trabajoId) {
        return trabajos.buscarPorId(trabajoId).orElseThrow(TrabajoServicio::noExiste);
    }

    private static ErrorDeNegocio noExiste() {
        return new ErrorDeNegocio(CodigoDeError.NO_EXISTE, "No encontramos lo que buscas.");
    }

    private static ErrorDeNegocio sinPermiso() {
        return new ErrorDeNegocio(CodigoDeError.SIN_PERMISO, "Esta acción no te corresponde.");
    }
}
