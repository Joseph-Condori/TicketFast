package com.ticketfast.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ReporteFuncionDto(
    Long funcionId,
    String peliculaTitulo,
    String salaNombre,
    LocalDateTime fechaHora,
    long capacidadTotal,
    long asientosVendidos,
    double porcentajeOcupacion,
    BigDecimal ingresosSimulados,
    Double promedioCalificacion,
    long totalCalificaciones
) {
}
