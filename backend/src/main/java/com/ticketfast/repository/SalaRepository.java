package com.ticketfast.repository;

import com.ticketfast.entity.Sala;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SalaRepository extends JpaRepository<Sala, Long> {
    boolean existsByNombreIgnoreCase(String nombre);
    List<Sala> findByActivaTrueOrderByNombreAsc();
    List<Sala> findAllByOrderByIdAsc();
}
