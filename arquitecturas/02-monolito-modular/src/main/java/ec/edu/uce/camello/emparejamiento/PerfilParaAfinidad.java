package ec.edu.uce.camello.emparejamiento;

import java.util.Map;
import java.util.Set;

record PerfilParaAfinidad(
        Set<String> habilidades,
        Map<String, Integer> terminadosPorCategoria,
        Map<String, Integer> vecesPorGusto) {
}
