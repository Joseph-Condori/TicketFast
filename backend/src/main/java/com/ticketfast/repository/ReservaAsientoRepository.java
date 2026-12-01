package com.ticketfast.repository;

import com.ticketfast.entity.EstadoReserva;
import com.ticketfast.entity.ReservaAsiento;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ReservaAsientoRepository extends JpaRepository<ReservaAsiento, Long> {

    @Query("SELECT ra.asiento.id FROM ReservaAsiento ra "
        + "WHERE ra.funcion.id = :funcionId AND ra.estado = com.ticketfast.entity.EstadoReserva.CONFIRMADA")
    List<Long> findAsientoIdsOcupadosByFuncionId(@Param("funcionId") Long funcionId);

    @Query("SELECT COUNT(ra) > 0 FROM ReservaAsiento ra "
        + "WHERE ra.funcion.id = :funcionId "
        + "AND ra.asiento.id IN :asientoIds "
        + "AND ra.estado = com.ticketfast.entity.EstadoReserva.CONFIRMADA")
    boolean existsOcupadoEnFuncion(@Param("funcionId") Long funcionId, @Param("asientoIds") List<Long> asientoIds);

    long countByFuncionIdAndEstado(Long funcionId, EstadoReserva estado);

    long countByEstado(EstadoReserva estado);

    @Query("SELECT COALESCE(SUM(ra.precioUnitario), 0) FROM ReservaAsiento ra "
        + "WHERE ra.funcion.id = :funcionId AND ra.estado = com.ticketfast.entity.EstadoReserva.CONFIRMADA")
    BigDecimal sumIngresosConfirmadosByFuncionId(@Param("funcionId") Long funcionId);
}
