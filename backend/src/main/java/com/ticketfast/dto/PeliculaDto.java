package com.ticketfast.dto;

import java.time.LocalDate;

public record PeliculaDto(
    Long id,
    String titulo,
    String sinopsis,
    String genero,
    Integer duracionMin,
    String clasificacion,
    String director,
    String posterUrl,
    LocalDate fechaEstreno,
    Boolean destacada,
    Boolean activa
) {
}
