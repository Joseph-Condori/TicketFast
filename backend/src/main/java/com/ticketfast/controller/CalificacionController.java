package com.ticketfast.controller;

import com.ticketfast.dto.CalificacionRequest;
import com.ticketfast.dto.CalificacionResponse;
import com.ticketfast.dto.ResumenCalificacionFuncionDto;
import com.ticketfast.security.UserPrincipal;
import com.ticketfast.service.CalificacionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/calificaciones")
@Tag(name = "Calificaciones", description = "Registro y consulta de calificaciones por función")
public class CalificacionController {

    private final CalificacionService calificacionService;

    public CalificacionController(CalificacionService calificacionService) {
        this.calificacionService = calificacionService;
    }

    @PostMapping
    @Operation(summary = "Registrar o actualizar la calificación de una función")
    public ResponseEntity<CalificacionResponse> registrarOActualizar(
        @AuthenticationPrincipal UserPrincipal principal,
        @Valid @RequestBody CalificacionRequest request
    ) {
        return ResponseEntity.ok(calificacionService.registrarOActualizar(principal.getId(), request));
    }

    @GetMapping("/funcion/{funcionId}")
    @Operation(summary = "Obtener resumen y listado de calificaciones de una función")
    public ResponseEntity<ResumenCalificacionFuncionDto> obtenerResumenPorFuncion(
        @PathVariable Long funcionId
    ) {
        return ResponseEntity.ok(calificacionService.obtenerResumenPorFuncion(funcionId));
    }
}
