package com.ticketfast.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public record CrearReservaRequest(
    @NotNull(message = "La función es obligatoria.")
    Long funcionId,

    @NotEmpty(message = "Debes seleccionar al menos un asiento.")
    @Size(max = 6, message = "Puedes seleccionar como máximo 6 asientos por reserva.")
    List<Long> asientoIds,

    @NotBlank(message = "El método de pago es obligatorio.")
    @Size(max = 40)
    String metodoPago
) {
}
