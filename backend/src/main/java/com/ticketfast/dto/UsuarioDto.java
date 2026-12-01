package com.ticketfast.dto;

import com.ticketfast.entity.Rol;
import java.time.LocalDateTime;

public record UsuarioDto(
    Long id,
    String nombreCompleto,
    String email,
    Rol rol,
    Boolean activo,
    LocalDateTime creadoEn
) {
}
