package ec.edu.uce.camello.emparejamiento;

record Ocupacion(TipoDeOcupacion tipo, String nombre, Bloque bloque) {

    public Ocupacion {
        if (tipo == TipoDeOcupacion.CLASE && (nombre == null || nombre.isBlank())) {
            nombre = "tu clase";
        }
    }
}
