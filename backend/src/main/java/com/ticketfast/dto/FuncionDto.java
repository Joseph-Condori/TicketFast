package com.ticketfast.dto;

import com.ticketfast.entity.TipoSala;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record FuncionDto(
    Long id,
    Long peliculaId,
    String peliculaTitulo,
    String peliculaPosterUrl,
    Integer peliculaDuracionMin,
    String peliculaClasificacion,
    Long salaId,
    String salaNombre,
    TipoSala salaTipo,
    LocalDateTime fechaHora,
    BigDecimal precio,
    String idioma,
    String formato,
    Boolean activa,
    long asientosDisponibles,
    long asientosTotales,
    Double promedioCalificacion
) {
}
