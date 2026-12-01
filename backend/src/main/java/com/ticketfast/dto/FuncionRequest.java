package com.ticketfast.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record FuncionRequest(
    @NotNull(message = "La película es obligatoria.")
    Long peliculaId,

    @NotNull(message = "La sala es obligatoria.")
    Long salaId,

    @NotNull(message = "La fecha y hora de la función son obligatorias.")
    LocalDateTime fechaHora,

    @NotNull(message = "El precio es obligatorio.")
    @DecimalMin(value = "1.00", message = "El precio debe ser mayor o igual a 1.00.")
    BigDecimal precio,

    @NotBlank(message = "El idioma es obligatorio.")
    @Size(max = 40)
    String idioma,

    @NotBlank(message = "El formato es obligatorio.")
    @Size(max = 20)
    String formato,

    Boolean activa
) {
}
