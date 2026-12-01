package com.ticketfast.dto;

import com.ticketfast.entity.TipoSala;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record SalaRequest(
    @NotBlank(message = "El nombre de la sala es obligatorio.")
    @Size(max = 80)
    String nombre,

    @NotNull(message = "El tipo de sala es obligatorio.")
    TipoSala tipo,

    @NotNull(message = "La cantidad de filas es obligatoria.")
    @Min(value = 1, message = "Debe tener al menos 1 fila.")
    @Max(value = 26, message = "Máximo 26 filas (A-Z).")
    Integer filas,

    @NotNull(message = "La cantidad de columnas es obligatoria.")
    @Min(value = 1, message = "Debe tener al menos 1 columna.")
    @Max(value = 30, message = "Máximo 30 columnas.")
    Integer columnas,

    Boolean activa
) {
}
