package ec.edu.uce.camello.cuentas.dominio;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.List;

import org.junit.jupiter.api.Test;

import ec.edu.uce.camello.errores.CampoInvalido;
import ec.edu.uce.camello.errores.ErrorDeDatosInvalidos;

/** Reglas puras de cuentas: correo institucional, datos de registro, foto y términos. */
class ReglasDeCuentaTest {

    private static final long PESO_VALIDO = 1024L;

    @Test
    void unEstudianteSeRegistraConCorreoDeLaUce() {
        ReglasDeCuenta.CuentaValidada cuenta = ReglasDeCuenta.validarRegistro(
                "ESTUDIANTE", "  Ana Pérez  ", "  Ana@UCE.edu.ec ", "true",
                true, "image/png", PESO_VALIDO);

        assertThat(cuenta.rol()).isEqualTo(Rol.ESTUDIANTE);
        assertThat(cuenta.nombre()).isEqualTo("Ana Pérez");
        assertThat(cuenta.correo()).isEqualTo("ana@uce.edu.ec");
        assertThat(cuenta.extensionDeFoto()).isEqualTo("png");
    }

    @Test
    void unEstudianteNoSeRegistraConOtroCorreo() {
        assertThatThrownBy(() -> ReglasDeCuenta.validarRegistro(
                "ESTUDIANTE", "Ana Pérez", "ana@gmail.com", "true",
                true, "image/jpeg", PESO_VALIDO))
                .isInstanceOfSatisfying(ErrorDeDatosInvalidos.class, error -> {
                    assertThat(error.codigo().name()).isEqualTo("DATOS_INVALIDOS");
                    assertThat(error.campos()).containsExactly(
                            new CampoInvalido("correo", "Usa tu correo @uce.edu.ec"));
                });
    }

    @Test
    void rechazaCorreosParecidosAlInstitucional() {
        for (String correo : List.of(
                "ana@uce.edu.ec.com", "ana@sub.uce.edu.ec", "ana@notuce.edu.ec", "ana@uce.edu")) {
            assertThatThrownBy(() -> ReglasDeCuenta.validarRegistro(
                    "ESTUDIANTE", "Ana Pérez", correo, "true",
                    true, "image/jpeg", PESO_VALIDO))
                    .as("correo %s", correo)
                    .isInstanceOfSatisfying(ErrorDeDatosInvalidos.class, error ->
                            assertThat(error.campos())
                                    .contains(new CampoInvalido("correo", "Usa tu correo @uce.edu.ec")));
        }
    }

    @Test
    void unEmpleadorSeRegistraConCualquierCorreoValido() {
        ReglasDeCuenta.CuentaValidada cuenta = ReglasDeCuenta.validarRegistro(
                "empleador", "Negocio Central", "contacto@negocio.com", "TRUE",
                true, "IMAGE/JPEG; charset=UTF-8", PESO_VALIDO);

        assertThat(cuenta.rol()).isEqualTo(Rol.EMPLEADOR);
        assertThat(cuenta.correo()).isEqualTo("contacto@negocio.com");
        assertThat(cuenta.extensionDeFoto()).isEqualTo("jpg");
    }

    @Test
    void juntaTodosLosErroresDeRegistro() {
        assertThatThrownBy(() -> ReglasDeCuenta.validarRegistro(
                "ADMIN", "A", "no-es-correo", "false",
                true, "image/gif", PESO_VALIDO))
                .isInstanceOfSatisfying(ErrorDeDatosInvalidos.class, error -> {
                    assertThat(error.campos()).extracting(CampoInvalido::campo)
                            .containsExactly("rol", "nombre", "correo", "aceptaTerminos", "foto");
                    assertThat(error.campos()).contains(
                            new CampoInvalido("rol", "Elige si eres estudiante o empleador."),
                            new CampoInvalido("nombre", "Escribe tu nombre y apellido."),
                            new CampoInvalido("correo", "Revisa tu correo."),
                            new CampoInvalido("aceptaTerminos", "Acepta los términos para continuar."),
                            new CampoInvalido("foto", "La foto debe ser JPG o PNG."));
                });
    }

    @Test
    void exigeNombreDentroDelRangoYPermiteLosLimites() {
        ReglasDeCuenta.CuentaValidada minima = ReglasDeCuenta.validarRegistro(
                "EMPLEADOR", "  Al  ", "a@b.co", "true",
                true, "image/jpeg", PESO_VALIDO);
        assertThat(minima.nombre()).isEqualTo("Al");

        ReglasDeCuenta.CuentaValidada maxima = ReglasDeCuenta.validarRegistro(
                "EMPLEADOR", "x".repeat(80), "a@b.co", "true",
                true, "image/jpeg", PESO_VALIDO);
        assertThat(maxima.nombre()).hasSize(80);

        assertThatThrownBy(() -> ReglasDeCuenta.validarRegistro(
                "EMPLEADOR", "x".repeat(81), "a@b.co", "true",
                true, "image/jpeg", PESO_VALIDO))
                .isInstanceOfSatisfying(ErrorDeDatosInvalidos.class, error ->
                        assertThat(error.campos()).containsExactly(
                                new CampoInvalido("nombre", "El nombre admite hasta 80 letras.")));
    }

    @Test
    void revisaElCorreoVacioInvalidoOLargo() {
        assertThatThrownBy(() -> ReglasDeCuenta.validarRegistro(
                "EMPLEADOR", "Nombre", "   ", "true", true, "image/jpeg", PESO_VALIDO))
                .isInstanceOfSatisfying(ErrorDeDatosInvalidos.class, error ->
                        assertThat(error.campos()).containsExactly(
                                new CampoInvalido("correo", "Escribe tu correo.")));

        String largo = "a".repeat(115) + "@correo.com";
        assertThatThrownBy(() -> ReglasDeCuenta.validarRegistro(
                "EMPLEADOR", "Nombre", largo, "true", true, "image/jpeg", PESO_VALIDO))
                .isInstanceOfSatisfying(ErrorDeDatosInvalidos.class, error ->
                        assertThat(error.campos()).containsExactly(
                                new CampoInvalido("correo", "Revisa tu correo.")));
    }

    @Test
    void exigeAceptarLosTerminos() {
        for (String terminos : new String[] {null, "", "false", "no", "1"}) {
            assertThatThrownBy(() -> ReglasDeCuenta.validarRegistro(
                    "EMPLEADOR", "Nombre", "a@b.co", terminos,
                    true, "image/jpeg", PESO_VALIDO))
                    .as("términos %s", terminos)
                    .isInstanceOfSatisfying(ErrorDeDatosInvalidos.class, error ->
                            assertThat(error.campos()).containsExactly(new CampoInvalido(
                                    "aceptaTerminos", "Acepta los términos para continuar.")));
        }
    }

    @Test
    void exigeUnaFotoJpgOPngDeHastaCincoMegas() {
        assertThatThrownBy(() -> ReglasDeCuenta.validarRegistro(
                "EMPLEADOR", "Nombre", "a@b.co", "true", false, null, 0))
                .isInstanceOfSatisfying(ErrorDeDatosInvalidos.class, error ->
                        assertThat(error.campos()).containsExactly(
                                new CampoInvalido("foto", "Sube una foto tuya.")));

        assertThatThrownBy(() -> ReglasDeCuenta.validarRegistro(
                "EMPLEADOR", "Nombre", "a@b.co", "true", true, "image/webp", PESO_VALIDO))
                .isInstanceOfSatisfying(ErrorDeDatosInvalidos.class, error ->
                        assertThat(error.campos()).containsExactly(
                                new CampoInvalido("foto", "La foto debe ser JPG o PNG.")));

        assertThatThrownBy(() -> ReglasDeCuenta.validarRegistro(
                "EMPLEADOR", "Nombre", "a@b.co", "true", true, "image/png",
                ReglasDeCuenta.PESO_MAXIMO_FOTO + 1))
                .isInstanceOfSatisfying(ErrorDeDatosInvalidos.class, error ->
                        assertThat(error.campos()).containsExactly(
                                new CampoInvalido("foto", "La foto pesa más de 5 MB.")));

        ReglasDeCuenta.CuentaValidada alLimite = ReglasDeCuenta.validarRegistro(
                "EMPLEADOR", "Nombre", "a@b.co", "true", true, "image/png",
                ReglasDeCuenta.PESO_MAXIMO_FOTO);
        assertThat(alLimite.extensionDeFoto()).isEqualTo("png");
    }

    @Test
    void validaElCorreoParaPedirCodigo() {
        assertThat(ReglasDeCuenta.validarCorreo("  Persona@Ejemplo.COM ")).isEqualTo("persona@ejemplo.com");

        assertThatThrownBy(() -> ReglasDeCuenta.validarCorreo(null))
                .isInstanceOfSatisfying(ErrorDeDatosInvalidos.class, error ->
                        assertThat(error.campos()).containsExactly(
                                new CampoInvalido("correo", "Escribe tu correo.")));
        assertThatThrownBy(() -> ReglasDeCuenta.validarCorreo("sin-arroba"))
                .isInstanceOfSatisfying(ErrorDeDatosInvalidos.class, error ->
                        assertThat(error.campos()).containsExactly(
                                new CampoInvalido("correo", "Revisa tu correo.")));
    }

    @Test
    void validaElIngresoConCorreoYCodigoDeCuatroNumeros() {
        ReglasDeCuenta.IngresoValidado ingreso = ReglasDeCuenta.validarIngreso(
                "Persona@Ejemplo.com", "0042");
        assertThat(ingreso.correo()).isEqualTo("persona@ejemplo.com");
        assertThat(ingreso.codigo()).isEqualTo("0042");

        for (String codigo : new String[] {null, "", "123", "12345", "abcd", "12a4"}) {
            assertThatThrownBy(() -> ReglasDeCuenta.validarIngreso("persona@ejemplo.com", codigo))
                    .as("código %s", codigo)
                    .isInstanceOfSatisfying(ErrorDeDatosInvalidos.class, error ->
                            assertThat(error.campos()).containsExactly(new CampoInvalido(
                                    "codigo", "Escribe los 4 números del código.")));
        }
    }

    @Test
    void validaElTokenDeRenovacion() {
        assertThat(ReglasDeCuenta.validarRenovacion("  token  ")).isEqualTo("token");
        for (String token : new String[] {null, "", "   "}) {
            assertThatThrownBy(() -> ReglasDeCuenta.validarRenovacion(token))
                    .isInstanceOfSatisfying(ErrorDeDatosInvalidos.class, error ->
                            assertThat(error.campos()).containsExactly(new CampoInvalido(
                                    "tokenDeRenovacion", "Envía el token de renovación.")));
        }
    }
}
