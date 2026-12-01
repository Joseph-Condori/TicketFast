package com.ticketfast.dto;

import com.ticketfast.entity.EstadoReserva;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record ReservaResponse(
    Long id,
    String codigoReserva,
    Long funcionId,
    String peliculaTitulo,
    String peliculaPosterUrl,
    String salaNombre,
    String formato,
    String idioma,
    LocalDateTime fechaHoraFuncion,
    BigDecimal total,
    String metodoPago,
    EstadoReserva estado,
    LocalDateTime fechaReserva,
    LocalDateTime fechaCancelacion,
    List<ReservaAsientoDto> asientos
) {
}
