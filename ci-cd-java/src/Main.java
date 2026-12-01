import java.io.InputStream;
import java.io.PrintStream;
import java.util.Locale;
import java.util.Scanner;

/**
 * TicketFast - Módulo CI/CD Java (Versión 3).
 * Lectura validada de 3 calificaciones en escala 0 a 20 y cálculo de promedio decimal (double).
 */
public class Main {

    public static final double NOTA_MINIMA = 0.0;
    public static final double NOTA_MAXIMA = 20.0;
    public static final int TOTAL_NOTAS = 3;

    public static void main(String[] args) {
        double promedio = ejecutarEvaluacion(System.in, System.out);
        System.out.printf(Locale.US, "Promedio final: %.2f%n", promedio);
    }

    /**
     * Valida que una nota se encuentre dentro del rango permitido [0.0, 20.0].
     */
    public static void validarNota(double nota) {
        if (Double.isNaN(nota) || Double.isInfinite(nota) || nota < NOTA_MINIMA || nota > NOTA_MAXIMA) {
            throw new IllegalArgumentException(
                "La nota debe estar entre " + NOTA_MINIMA + " y " + NOTA_MAXIMA + ". Valor recibido: " + nota
            );
        }
    }

    /**
     * Calcula el promedio decimal exacto de tres calificaciones previamente validadas.
     */
    public static double calcularPromedio(double nota1, double nota2, double nota3) {
        validarNota(nota1);
        validarNota(nota2);
        validarNota(nota3);
        return (nota1 + nota2 + nota3) / (double) TOTAL_NOTAS;
    }

    /**
     * Lee desde el flujo de entrada 3 notas válidas entre 0 y 20 (descartando entradas inválidas
     * hasta completar las 3 notas válidas o agotar el flujo) y devuelve el promedio decimal.
     */
    public static double ejecutarEvaluacion(InputStream in, PrintStream out) {
        Scanner scanner = new Scanner(in).useLocale(Locale.US);
        double[] notas = new double[TOTAL_NOTAS];
        int indice = 0;
        String[] criterios = {"Audio", "Proyección", "Atención"};

        while (indice < TOTAL_NOTAS) {
            out.print("Ingrese nota de " + criterios[indice] + " (0 - 20): ");
            if (!scanner.hasNext()) {
                throw new IllegalStateException(
                    "Flujo de entrada incompleto: se esperaban " + TOTAL_NOTAS + " notas válidas."
                );
            }

            String token = scanner.next().trim().replace(',', '.');
            try {
                double valor = Double.parseDouble(token);
                validarNota(valor);
                notas[indice] = valor;
                indice++;
            } catch (IllegalArgumentException ex) {
                out.println("Entrada inválida (" + token + "). Ingrese un número entre 0 y 20.");
            }
        }

        return calcularPromedio(notas[0], notas[1], notas[2]);
    }
}
