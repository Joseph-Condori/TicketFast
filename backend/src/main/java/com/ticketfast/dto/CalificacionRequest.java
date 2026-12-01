package com.ticketfast.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CalificacionRequest(
    @NotNull(message = "La función es obligatoria.")
    Long funcionId,

    @NotNull(message = "La nota de audio es obligatoria.")
    @DecimalMin(value = "0.0", message = "La nota mínima es 0.")
    @DecimalMax(value = "20.0", message = "La nota máxima es 20.")
    Double notaAudio,

    @NotNull(message = "La nota de proyección es obligatoria.")
    @DecimalMin(value = "0.0", message = "La nota mínima es 0.")
    @DecimalMax(value = "20.0", message = "La nota máxima es 20.")
    Double notaProyeccion,

    @NotNull(message = "La nota de atención es obligatoria.")
    @DecimalMin(value = "0.0", message = "La nota mínima es 0.")
    @DecimalMax(value = "20.0", message = "La nota máxima es 20.")
    Double notaAtencion,

    @Size(max = 500, message = "El comentario no puede superar los 500 caracteres.")
    String comentario
) {
}
