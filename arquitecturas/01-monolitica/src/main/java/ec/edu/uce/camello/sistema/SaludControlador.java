package ec.edu.uce.camello.sistema;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class SaludControlador {

    @GetMapping("/salud")
    public Salud consultarSalud() {
        return new Salud("ARRIBA", "monolitica");
    }
}
