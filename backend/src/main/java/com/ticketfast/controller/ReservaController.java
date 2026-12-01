package com.ticketfast.controller;

import com.ticketfast.dto.CrearReservaRequest;
import com.ticketfast.dto.ReservaResponse;
import com.ticketfast.entity.Rol;
import com.ticketfast.security.UserPrincipal;
import com.ticketfast.service.ReservaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reservas")
@Tag(name = "Reservas", description = "Creación, consulta y cancelación de reservas de butacas")
public class ReservaController {

    private final ReservaService reservaService;

    public ReservaController(ReservaService reservaService) {
        this.reservaService = reservaService;
    }

    @PostMapping
    @Operation(summary = "Crear una nueva reserva de asientos")
    public ResponseEntity<ReservaResponse> crearReserva(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody CrearReservaRequest request
    ) {
        ReservaResponse response = reservaService.crearReserva(principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/mias")
    @Operation(summary = "Listar las reservas del usuario autenticado")
    public ResponseEntity<List<ReservaResponse>> listarMisReservas(
        @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(reservaService.listarMisReservas(principal.getId()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener el detalle de una reserva")
    public ResponseEntity<ReservaResponse> obtenerReserva(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long id
    ) {
        return ResponseEntity.ok(reservaService.obtenerReserva(principal.getId(), id, esAdmin(principal)));
    }

    @PatchMapping("/{id}/cancelar")
    @Operation(summary = "Cancelar una reserva y liberar sus asientos")
    public ResponseEntity<ReservaResponse> cancelarReserva(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long id
    ) {
        return ResponseEntity.ok(reservaService.cancelarReserva(principal.getId(), id, esAdmin(principal)));
    }

    private static boolean esAdmin(UserPrincipal principal) {
        return principal.getRol() == Rol.ROLE_ADMIN;
    }
}
