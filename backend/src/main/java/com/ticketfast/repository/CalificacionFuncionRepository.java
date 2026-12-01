package com.ticketfast.repository;

import com.ticketfast.entity.CalificacionFuncion;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CalificacionFuncionRepository extends JpaRepository<CalificacionFuncion, Long> {

    @Query("SELECT c FROM CalificacionFuncion c JOIN FETCH c.usuario u WHERE c.funcion.id = :funcionId ORDER BY c.fechaRegistro DESC")
    List<CalificacionFuncion> findByFuncionIdConUsuario(@Param("funcionId") Long funcionId);

    Optional<CalificacionFuncion> findByFuncionIdAndUsuarioId(Long funcionId, Long usuarioId);

    @Query("SELECT COALESCE(AVG(c.promedio), 0.0) FROM CalificacionFuncion c WHERE c.funcion.id = :funcionId")
    Double findPromedioByFuncionId(@Param("funcionId") Long funcionId);

    long countByFuncionId(Long funcionId);
}
