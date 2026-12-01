package com.ticketfast.dto;

import com.ticketfast.entity.EstadoReserva;
import java.math.BigDecimal;

public record ReservaAsientoDto(
    Long asientoId,
    String codigo,
    String fila,
    Integer numero,
    BigDecimal precioUnitario,
    EstadoReserva estado
) {
}
