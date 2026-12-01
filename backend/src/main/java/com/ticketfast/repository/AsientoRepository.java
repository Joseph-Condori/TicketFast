package com.ticketfast.repository;

import com.ticketfast.entity.Asiento;
import jakarta.persistence.LockModeType;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AsientoRepository extends JpaRepository<Asiento, Long> {

    List<Asiento> findBySalaIdOrderByFilaAscNumeroAsc(Long salaId);

    long countBySalaId(Long salaId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT a FROM Asiento a WHERE a.id IN :ids AND a.sala.id = :salaId ORDER BY a.id ASC")
    List<Asiento> findAllByIdInAndSalaIdForUpdate(@Param("ids") List<Long> ids, @Param("salaId") Long salaId);
}
