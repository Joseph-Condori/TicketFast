package com.ticketfast.dto;

import com.ticketfast.entity.TipoSala;

public record SalaDto(
    Long id,
    String nombre,
    TipoSala tipo,
    Integer filas,
    Integer columnas,
    Integer capacidadTotal,
    Boolean activa
) {
}
