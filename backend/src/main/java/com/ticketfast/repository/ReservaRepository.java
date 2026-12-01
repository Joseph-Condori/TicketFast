package com.ticketfast.repository;

import com.ticketfast.entity.EstadoReserva;
import com.ticketfast.entity.Reserva;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ReservaRepository extends JpaRepository<Reserva, Long> {

    @Query("SELECT DISTINCT r FROM Reserva r "
        + "JOIN FETCH r.funcion f "
        + "JOIN FETCH f.pelicula p "
        + "JOIN FETCH f.sala s "
        + "LEFT JOIN FETCH r.asientos ra "
        + "LEFT JOIN FETCH ra.asiento a "
        + "WHERE r.usuario.id = :usuarioId "
        + "ORDER BY r.fechaReserva DESC")
    List<Reserva> findByUsuarioIdConDetalle(@Param("usuarioId") Long usuarioId);

    @Query("SELECT DISTINCT r FROM Reserva r "
        + "JOIN FETCH r.funcion f "
        + "JOIN FETCH f.pelicula p "
        + "JOIN FETCH f.sala s "
        + "JOIN FETCH r.usuario u "
        + "LEFT JOIN FETCH r.asientos ra "
        + "LEFT JOIN FETCH ra.asiento a "
        + "WHERE r.id = :id")
    Optional<Reserva> findByIdConDetalle(@Param("id") Long id);

    boolean existsByCodigoReserva(String codigoReserva);

    @Query("SELECT COALESCE(SUM(r.total), 0) FROM Reserva r WHERE r.estado = :estado")
    BigDecimal sumTotalByEstado(@Param("estado") EstadoReserva estado);
}
