package com.ticketfast.dto;

import java.util.List;

public record ResumenCalificacionFuncionDto(
    Long funcionId,
    Double promedioGeneral,
    long totalCalificaciones,
    List<CalificacionResponse> calificaciones
) {
}
