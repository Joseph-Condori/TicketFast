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
public class PanelCineOperacionesRest {

    private final AdminService gestorAdminTf;

    public PanelCineOperacionesRest(AdminService gestorAdminTf) {
        this.gestorAdminTf = gestorAdminTf;
    }

    @GetMapping("/funciones")
    public List<FuncionDto> tfListarFunciones() { return gestorAdminTf.listarTodasFunciones(); }
    @PostMapping("/funciones")
    @ResponseStatus(HttpStatus.CREATED)
    public FuncionDto tfCrearFuncion(@Valid @RequestBody FuncionRequest req) { return gestorAdminTf.crearFuncion(req); }
    @PutMapping("/funciones/{id}")
    public FuncionDto tfActualizarFuncion(@PathVariable Long id, @Valid @RequestBody FuncionRequest req) {
        return gestorAdminTf.actualizarFuncion(id, req);
    }
    @DeleteMapping("/funciones/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void tfDesactivarFuncion(@PathVariable Long id) { gestorAdminTf.desactivarFuncion(id); }

    @GetMapping("/usuarios")
    public List<UsuarioDto> tfListarUsuarios() { return gestorAdminTf.listarUsuarios(); }
    @PutMapping("/usuarios/{id}")
    public UsuarioDto tfActualizarUsuario(@PathVariable Long id, @Valid @RequestBody ActualizarUsuarioRequest req) {
        return gestorAdminTf.actualizarUsuario(id, req);
    }

    @GetMapping("/dashboard")
    public DashboardAdminDto tfObtenerDashboard() { return gestorAdminTf.obtenerDashboard(); }

    @GetMapping("/reportes/ocupacion")
    public List<ReporteFuncionDto> tfObtenerOcupacion() { return gestorAdminTf.obtenerReportesOcupacion(); }
}
