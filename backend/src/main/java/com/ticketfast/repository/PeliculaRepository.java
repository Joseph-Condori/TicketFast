package com.ticketfast.repository;

import com.ticketfast.entity.Pelicula;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PeliculaRepository extends JpaRepository<Pelicula, Long> {
    List<Pelicula> findByActivaTrueOrderByDestacadaDescFechaEstrenoDesc();
    List<Pelicula> findAllByOrderByIdDesc();
}
