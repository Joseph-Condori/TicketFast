package com.ticketfast.controller;

import com.ticketfast.dto.*;
import com.ticketfast.service.AdminService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class PanelCineCatalogoRest {

    private final AdminService gestorAdminTf;

    public PanelCineCatalogoRest(AdminService gestorAdminTf) {
        this.gestorAdminTf = gestorAdminTf;
    }

    @GetMapping("/peliculas")
    public List<PeliculaDto> tfListarPeliculas() { return gestorAdminTf.listarTodasPeliculas(); }
    @PostMapping("/peliculas")
    @ResponseStatus(HttpStatus.CREATED)
    public PeliculaDto tfCrearPelicula(@Valid @RequestBody PeliculaRequest req) { return gestorAdminTf.crearPelicula(req); }
    @PutMapping("/peliculas/{id}")
    public PeliculaDto tfActualizarPelicula(@PathVariable Long id, @Valid @RequestBody PeliculaRequest req) {
        return gestorAdminTf.actualizarPelicula(id, req);
    }
    @DeleteMapping("/peliculas/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void tfDesactivarPelicula(@PathVariable Long id) { gestorAdminTf.desactivarPelicula(id); }

    @GetMapping("/salas")
    public List<SalaDto> tfListarSalas() { return gestorAdminTf.listarTodasSalas(); }
    @PostMapping("/salas")
    @ResponseStatus(HttpStatus.CREATED)
    public SalaDto tfCrearSala(@Valid @RequestBody SalaRequest req) { return gestorAdminTf.crearSala(req); }
    @PutMapping("/salas/{id}")
    public SalaDto tfActualizarSala(@PathVariable Long id, @Valid @RequestBody SalaRequest req) {
        return gestorAdminTf.actualizarSala(id, req);
    }
}
