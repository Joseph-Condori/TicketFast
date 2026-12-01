package com.ticketfast.dto;

import com.ticketfast.entity.TipoAsiento;

public record AsientoMapaDto(
    Long id,
    String fila,
    Integer numero,
    String codigo,
    TipoAsiento tipoAsiento,
    String estado
) {
}
