package com.ticketfast.repository;

import com.ticketfast.entity.Funcion;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface FuncionRepository extends JpaRepository<Funcion, Long> {

    @Query("SELECT f FROM Funcion f JOIN FETCH f.pelicula p JOIN FETCH f.sala s WHERE f.activa = true ORDER BY f.fechaHora ASC")
    List<Funcion> findAllActivasConDetalle();

    @Query("SELECT f FROM Funcion f JOIN FETCH f.pelicula p JOIN FETCH f.sala s ORDER BY f.fechaHora DESC")
    List<Funcion> findAllConDetalle();

    @Query("SELECT f FROM Funcion f JOIN FETCH f.pelicula p JOIN FETCH f.sala s WHERE f.activa = true AND p.id = :peliculaId ORDER BY f.fechaHora ASC")
    List<Funcion> findActivasByPeliculaId(@Param("peliculaId") Long peliculaId);

    @Query("SELECT f FROM Funcion f JOIN FETCH f.pelicula p JOIN FETCH f.sala s WHERE f.id = :id")
    Optional<Funcion> findByIdConDetalle(@Param("id") Long id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT f FROM Funcion f WHERE f.id = :id")
    Optional<Funcion> findByIdForUpdate(@Param("id") Long id);
}
