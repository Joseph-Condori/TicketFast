package com.ticketfast.dto;

import java.time.LocalDateTime;

public record CalificacionResponse(
    Long id,
    Long funcionId,
    Long usuarioId,
    String usuarioNombre,
    Double notaAudio,
    Double notaProyeccion,
    Double notaAtencion,
    Double promedio,
    String comentario,
    LocalDateTime fechaRegistro
) {
}
