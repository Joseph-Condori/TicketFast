package com.ticketfast.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record PeliculaRequest(
    @NotBlank(message = "El título es obligatorio.")
    @Size(max = 160)
    String titulo,

    @NotBlank(message = "La sinopsis es obligatoria.")
    String sinopsis,

    @NotBlank(message = "El género es obligatorio.")
    @Size(max = 60)
    String genero,

    @NotNull(message = "La duración es obligatoria.")
    @Min(value = 30, message = "La duración mínima es 30 minutos.")
    @Max(value = 400, message = "La duración máxima es 400 minutos.")
    Integer duracionMin,

    @NotBlank(message = "La clasificación es obligatoria.")
    @Size(max = 15)
    String clasificacion,

    @NotBlank(message = "El director es obligatorio.")
    @Size(max = 120)
    String director,

    @NotBlank(message = "La URL del póster es obligatoria.")
    @Size(max = 500)
    String posterUrl,

    @NotNull(message = "La fecha de estreno es obligatoria.")
    LocalDate fechaEstreno,

    Boolean destacada,
    Boolean activa
) {
}
