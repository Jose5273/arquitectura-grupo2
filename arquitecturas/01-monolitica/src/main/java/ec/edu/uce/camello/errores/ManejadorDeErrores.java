package ec.edu.uce.camello.errores;

import java.net.URI;
import java.util.List;

import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.resource.NoResourceFoundException;

@RestControllerAdvice
public class ManejadorDeErrores {

    @ExceptionHandler(ErrorDeNegocio.class)
    public ProblemDetail responderErrorDeNegocio(ErrorDeNegocio error) {
        return crearRespuesta(error.codigo(), error.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail responderDatosInvalidos(MethodArgumentNotValidException error) {
        List<CampoInvalido> campos = error.getFieldErrors().stream()
                .map(campo -> new CampoInvalido(campo.getField(), campo.getDefaultMessage()))
                .toList();
        ProblemDetail respuesta = crearRespuesta(CodigoDeError.DATOS_INVALIDOS, "Revisa los campos marcados.");
        respuesta.setProperty("campos", campos);
        return respuesta;
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ProblemDetail responderCuerpoIlegible() {
        return crearRespuesta(CodigoDeError.DATOS_INVALIDOS, "No pudimos leer los datos enviados.");
    }

    @ExceptionHandler(NoResourceFoundException.class)
    public ProblemDetail responderNoExiste() {
        return crearRespuesta(CodigoDeError.NO_EXISTE, "No encontramos lo que buscas.");
    }

    private ProblemDetail crearRespuesta(CodigoDeError codigo, String detalle) {
        ProblemDetail respuesta = ProblemDetail.forStatusAndDetail(
                HttpStatusCode.valueOf(codigo.estado()), detalle);
        respuesta.setType(URI.create("about:blank"));
        respuesta.setTitle(codigo.titulo());
        respuesta.setProperty("codigo", codigo.name());
        return respuesta;
    }
}
