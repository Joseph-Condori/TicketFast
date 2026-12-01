package com.ticketfast.service;

import com.ticketfast.dto.CrearReservaRequest;
import com.ticketfast.dto.ReservaAsientoDto;
import com.ticketfast.dto.ReservaResponse;
import com.ticketfast.entity.Asiento;
import com.ticketfast.entity.EstadoReserva;
import com.ticketfast.entity.Funcion;
import com.ticketfast.entity.Reserva;
import com.ticketfast.entity.ReservaAsiento;
import com.ticketfast.entity.Usuario;
import com.ticketfast.exception.BadRequestException;
import com.ticketfast.exception.ConflictException;
import com.ticketfast.exception.ForbiddenOperationException;
import com.ticketfast.exception.ResourceNotFoundException;
import com.ticketfast.repository.AsientoRepository;
import com.ticketfast.repository.FuncionRepository;
import com.ticketfast.repository.ReservaAsientoRepository;
import com.ticketfast.repository.ReservaRepository;
import com.ticketfast.repository.UsuarioRepository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReservaService {

    private final ReservaRepository reservaRepository;
    private final ReservaAsientoRepository reservaAsientoRepository;
    private final FuncionRepository funcionRepository;
    private final AsientoRepository asientoRepository;
    private final UsuarioRepository usuarioRepository;
    private final int maxAsientosPorReserva;

    public ReservaService(
        ReservaRepository reservaRepository,
        ReservaAsientoRepository reservaAsientoRepository,
        FuncionRepository funcionRepository,
        AsientoRepository asientoRepository,
        UsuarioRepository usuarioRepository,
        @Value("${app.reservas.max-asientos:6}") int maxAsientosPorReserva
    ) {
        this.reservaRepository = reservaRepository;
        this.reservaAsientoRepository = reservaAsientoRepository;
        this.funcionRepository = funcionRepository;
        this.asientoRepository = asientoRepository;
        this.usuarioRepository = usuarioRepository;
        this.maxAsientosPorReserva = maxAsientosPorReserva;
    }

    /**
     * Crea una reserva atómica con doble protección contra concurrencia:
     * 1) Bloqueo pesimista (PESSIMISTIC_WRITE) sobre la función y los asientos ordenados por ID.
     * 2) Restricción única en base de datos (slot_activo + índice único parcial en PostgreSQL).
     */
    @Transactional
    public ReservaResponse crearReserva(Long usuarioId, CrearReservaRequest request) {
        List<Long> idsUnicos = request.asientoIds().stream()
            .distinct()
            .sorted()
            .toList();

        if (idsUnicos.isEmpty()) {
            throw new BadRequestException("Debes seleccionar al menos un asiento.");
        }
        if (idsUnicos.size() != request.asientoIds().size()) {
            throw new BadRequestException("La lista contiene asientos duplicados.");
        }
        if (idsUnicos.size() > maxAsientosPorReserva) {
            throw new BadRequestException("Puedes reservar como máximo " + maxAsientosPorReserva + " asientos por operación.");
        }

        Usuario usuario = usuarioRepository.findById(usuarioId)
            .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado."));

        Funcion funcion = funcionRepository.findByIdForUpdate(request.funcionId())
            .orElseThrow(() -> new ResourceNotFoundException("Función no encontrada con ID " + request.funcionId()));

        if (!Boolean.TRUE.equals(funcion.getActiva())) {
            throw new ConflictException("La función seleccionada ya no se encuentra disponible para reservas.");
        }

        List<Asiento> asientosBloqueados = asientoRepository.findAllByIdInAndSalaIdForUpdate(
            idsUnicos,
            funcion.getSala().getId()
        );

        if (asientosBloqueados.size() != idsUnicos.size()) {
            throw new BadRequestException("Uno o más asientos seleccionados no existen o no pertenecen a la sala de la función.");
        }

        if (reservaAsientoRepository.existsOcupadoEnFuncion(funcion.getId(), idsUnicos)) {
            throw new ConflictException(
                "Uno o más asientos seleccionados ya fueron reservados por otro cliente. Actualiza el mapa de butacas."
            );
        }

        Reserva reserva = new Reserva();
        reserva.setCodigoReserva(generarCodigoReserva());
        reserva.setUsuario(usuario);
        reserva.setFuncion(funcion);
        reserva.setMetodoPago(request.metodoPago().trim());
        reserva.setEstado(EstadoReserva.CONFIRMADA);
        reserva.setTotal(funcion.getPrecio().multiply(BigDecimal.valueOf(asientosBloqueados.size())));

        for (Asiento asiento : asientosBloqueados) {
            ReservaAsiento detalle = new ReservaAsiento();
            detalle.setFuncion(funcion);
            detalle.setAsiento(asiento);
            detalle.setPrecioUnitario(funcion.getPrecio());
            detalle.setEstado(EstadoReserva.CONFIRMADA);
            detalle.setSlotActivo(ReservaAsiento.generarSlotActivo(funcion.getId(), asiento.getId()));
            reserva.agregarAsiento(detalle);
        }

        Reserva guardada = reservaRepository.saveAndFlush(reserva);
        Reserva completa = reservaRepository.findByIdConDetalle(guardada.getId())
            .orElse(guardada);
        return toResponse(completa);
    }

    @Transactional(readOnly = true)
    public List<ReservaResponse> listarMisReservas(Long usuarioId) {
        return reservaRepository.findByUsuarioIdConDetalle(usuarioId)
            .stream()
            .map(ReservaService::toResponse)
            .toList();
    }

    @Transactional(readOnly = true)
    public ReservaResponse obtenerReserva(Long usuarioId, Long reservaId, boolean esAdmin) {
        Reserva reserva = reservaRepository.findByIdConDetalle(reservaId)
            .orElseThrow(() -> new ResourceNotFoundException("Reserva no encontrada con ID " + reservaId));

        if (!esAdmin && !reserva.getUsuario().getId().equals(usuarioId)) {
            throw new ForbiddenOperationException("No tienes permiso para consultar esta reserva.");
        }
        return toResponse(reserva);
    }

    /**
     * Cancela una reserva y libera inmediatamente todos sus asientos (slot_activo = null).
     */
    @Transactional
    public ReservaResponse cancelarReserva(Long usuarioId, Long reservaId, boolean esAdmin) {
        Reserva reserva = reservaRepository.findByIdConDetalle(reservaId)
            .orElseThrow(() -> new ResourceNotFoundException("Reserva no encontrada con ID " + reservaId));

        if (!esAdmin && !reserva.getUsuario().getId().equals(usuarioId)) {
            throw new ForbiddenOperationException("No tienes permiso para cancelar esta reserva.");
        }

        if (reserva.getEstado() == EstadoReserva.CANCELADA) {
            throw new ConflictException("La reserva " + reserva.getCodigoReserva() + " ya fue cancelada previamente.");
        }

        reserva.setEstado(EstadoReserva.CANCELADA);
        reserva.setFechaCancelacion(LocalDateTime.now());

        for (ReservaAsiento detalle : reserva.getAsientos()) {
            detalle.setEstado(EstadoReserva.CANCELADA);
            detalle.setSlotActivo(null);
        }

        Reserva actualizada = reservaRepository.saveAndFlush(reserva);
        return toResponse(actualizada);
    }

    private String generarCodigoReserva() {
        String codigo;
        do {
            codigo = "TF-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        } while (reservaRepository.existsByCodigoReserva(codigo));
        return codigo;
    }

    public static ReservaResponse toResponse(Reserva r) {
        List<ReservaAsientoDto> asientosDto = r.getAsientos().stream()
            .sorted(Comparator.comparing(ra -> ra.getAsiento().getCodigo()))
            .map(ra -> new ReservaAsientoDto(
                ra.getAsiento().getId(),
                ra.getAsiento().getCodigo(),
                ra.getAsiento().getFila(),
                ra.getAsiento().getNumero(),
                ra.getPrecioUnitario(),
                ra.getEstado()
            ))
            .toList();

        return new ReservaResponse(
            r.getId(),
            r.getCodigoReserva(),
            r.getFuncion().getId(),
            r.getFuncion().getPelicula().getTitulo(),
            r.getFuncion().getPelicula().getPosterUrl(),
            r.getFuncion().getSala().getNombre(),
            r.getFuncion().getFormato(),
            r.getFuncion().getIdioma(),
            r.getFuncion().getFechaHora(),
            r.getTotal(),
            r.getMetodoPago(),
            r.getEstado(),
            r.getFechaReserva(),
            r.getFechaCancelacion(),
            asientosDto
        );
    }
}
