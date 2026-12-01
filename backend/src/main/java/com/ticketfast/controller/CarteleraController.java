package com.ticketfast.controller;

import com.ticketfast.dto.FuncionDto;
import com.ticketfast.dto.MapaAsientosFuncionDto;
import com.ticketfast.dto.PeliculaDto;
import com.ticketfast.dto.SalaDto;
import com.ticketfast.service.CarteleraService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@Tag(name = "Cartelera", description = "Consulta pública de películas, funciones, salas y mapa de asientos")
public class CarteleraController {

    private final CarteleraService carteleraService;

    public CarteleraController(CarteleraService carteleraService) {
        this.carteleraService = carteleraService;
    }

    @GetMapping("/peliculas")
    @Operation(summary = "Listar películas activas")
    public ResponseEntity<List<PeliculaDto>> listarPeliculasActivas() {
        return ResponseEntity.ok(carteleraService.listarPeliculasActivas());
    }

    @GetMapping("/peliculas/{id}")
    @Operation(summary = "Obtener detalle de una película")
    public ResponseEntity<PeliculaDto> obtenerPelicula(@PathVariable Long id) {
        return ResponseEntity.ok(carteleraService.obtenerPelicula(id));
    }

    @GetMapping("/funciones")
    @Operation(summary = "Listar funciones activas, opcionalmente filtradas por película")
    public ResponseEntity<List<FuncionDto>> listarFunciones(
        @RequestParam(required = false) Long peliculaId
    ) {
        return ResponseEntity.ok(carteleraService.listarFunciones(peliculaId));
    }

    @GetMapping("/funciones/{id}")
    @Operation(summary = "Obtener detalle de una función")
    public ResponseEntity<FuncionDto> obtenerFuncion(@PathVariable Long id) {
        return ResponseEntity.ok(carteleraService.obtenerFuncion(id));
    }

    @GetMapping("/funciones/{id}/asientos")
    @Operation(summary = "Obtener el mapa de asientos disponibles y ocupados de una función")
    public ResponseEntity<MapaAsientosFuncionDto> obtenerMapaAsientos(@PathVariable Long id) {
        return ResponseEntity.ok(carteleraService.obtenerMapaAsientos(id));
    }

    @GetMapping("/salas")
    @Operation(summary = "Listar salas activas")
    public ResponseEntity<List<SalaDto>> listarSalasActivas() {
        return ResponseEntity.ok(carteleraService.listarSalasActivas());
    }
}
