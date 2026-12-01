import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;

/**
 * Pruebas unitarias automáticas con aserciones para Main (Versión 3).
 */
public class MainTest {

    private static final double EPSILON = 1e-6;

    public static void main(String[] args) {
        testPromedioEnteroExacto();
        testPromedioDecimal();
        testLimitesValidos();
        testRechazaNotaMenorACero();
        testRechazaNotaMayorAVeinte();
        testRechazaNaN();
        testLecturaValidadaConEntradasInvalidasIntermedias();
        testFlujoIncompletoLanzaExcepcion();
        System.out.println("OK: Todas las aserciones de MainTest pasaron correctamente (8/8).");
    }

    private static void testPromedioEnteroExacto() {
        double resultado = Main.calcularPromedio(18.0, 16.0, 20.0);
        assertEquals(18.0, resultado, "El promedio de 18, 16 y 20 debe ser 18.0");
    }

    private static void testPromedioDecimal() {
        double resultado = Main.calcularPromedio(15.5, 17.0, 18.5);
        assertEquals(17.0, resultado, "El promedio de 15.5, 17.0 y 18.5 debe ser 17.0");

        double decimal = Main.calcularPromedio(14.0, 15.0, 17.0);
        assertEquals(15.3333333333, decimal, "El promedio de 14, 15 y 17 debe conservar decimales (15.3333...)");
    }

    private static void testLimitesValidos() {
        assertEquals(0.0, Main.calcularPromedio(0.0, 0.0, 0.0), "Límite inferior 0.0 debe ser válido");
        assertEquals(20.0, Main.calcularPromedio(20.0, 20.0, 20.0), "Límite superior 20.0 debe ser válido");
    }

    private static void testRechazaNotaMenorACero() {
        boolean lanzoExcepcion = false;
        try {
            Main.calcularPromedio(-0.1, 15.0, 18.0);
        } catch (IllegalArgumentException ex) {
            lanzoExcepcion = true;
        }
        assertTrue(lanzoExcepcion, "Una nota negativa debe lanzar IllegalArgumentException");
    }

    private static void testRechazaNotaMayorAVeinte() {
        boolean lanzoExcepcion = false;
        try {
            Main.calcularPromedio(15.0, 20.5, 18.0);
        } catch (IllegalArgumentException ex) {
            lanzoExcepcion = true;
        }
        assertTrue(lanzoExcepcion, "Una nota mayor a 20 debe lanzar IllegalArgumentException");
    }

    private static void testRechazaNaN() {
        boolean lanzoExcepcion = false;
        try {
            Main.validarNota(Double.NaN);
        } catch (IllegalArgumentException ex) {
            lanzoExcepcion = true;
        }
        assertTrue(lanzoExcepcion, "NaN debe ser rechazado por validarNota");
    }

    private static void testLecturaValidadaConEntradasInvalidasIntermedias() {
        String entrada = "abc\n-5\n25\n18\n16\n20\n";
        ByteArrayInputStream in = new ByteArrayInputStream(entrada.getBytes(StandardCharsets.UTF_8));
        ByteArrayOutputStream bufferSalida = new ByteArrayOutputStream();
        PrintStream out = new PrintStream(bufferSalida, true, StandardCharsets.UTF_8);

        double promedio = Main.ejecutarEvaluacion(in, out);
        assertEquals(18.0, promedio, "Debe ignorar valores inválidos y promediar 18, 16 y 20");
    }

    private static void testFlujoIncompletoLanzaExcepcion() {
        String entrada = "18\n16\n";
        ByteArrayInputStream in = new ByteArrayInputStream(entrada.getBytes(StandardCharsets.UTF_8));
        PrintStream out = new PrintStream(new ByteArrayOutputStream(), true, StandardCharsets.UTF_8);

        boolean lanzoExcepcion = false;
        try {
            Main.ejecutarEvaluacion(in, out);
        } catch (IllegalStateException ex) {
            lanzoExcepcion = true;
        }
        assertTrue(lanzoExcepcion, "Un flujo con menos de 3 notas válidas debe lanzar IllegalStateException");
    }

    private static void assertEquals(double esperado, double actual, String mensaje) {
        if (Math.abs(esperado - actual) > EPSILON) {
            throw new AssertionError(mensaje + " | Esperado: " + esperado + ", Actual: " + actual);
        }
    }

    private static void assertTrue(boolean condicion, String mensaje) {
        if (!condicion) {
            throw new AssertionError(mensaje);
        }
    }
}
