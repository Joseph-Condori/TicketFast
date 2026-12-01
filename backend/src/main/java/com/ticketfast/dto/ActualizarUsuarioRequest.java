package com.ticketfast.dto;

import com.ticketfast.entity.Rol;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ActualizarUsuarioRequest(
    @NotBlank(message = "El nombre completo es obligatorio.")
    @Size(min = 3, max = 120, message = "El nombre debe tener entre 3 y 120 caracteres.")
    String nombreCompleto,

    @NotNull(message = "El rol es obligatorio.")
    Rol rol,

    @NotNull(message = "El estado activo es obligatorio.")
    Boolean activo
) {
}
