package com.ticketfast.dto;

import java.util.List;

public record MapaAsientosFuncionDto(
    FuncionDto funcion,
    SalaDto sala,
    int maxAsientosPorReserva,
    List<AsientoMapaDto> asientos
) {
}
