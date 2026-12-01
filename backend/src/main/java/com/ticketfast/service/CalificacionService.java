package com.ticketfast.service;

import com.ticketfast.dto.CalificacionRequest;
import com.ticketfast.dto.CalificacionResponse;
import com.ticketfast.dto.ResumenCalificacionFuncionDto;
import com.ticketfast.entity.CalificacionFuncion;
import com.ticketfast.entity.Funcion;
import com.ticketfast.entity.Usuario;
import com.ticketfast.exception.ResourceNotFoundException;
import com.ticketfast.repository.CalificacionFuncionRepository;
import com.ticketfast.repository.FuncionRepository;
import com.ticketfast.repository.UsuarioRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CalificacionService {

    private final CalificacionFuncionRepository calificacionRepository;
    private final FuncionRepository funcionRepository;
    private final UsuarioRepository usuarioRepository;

    public CalificacionService(
        CalificacionFuncionRepository calificacionRepository,
        FuncionRepository funcionRepository,
        UsuarioRepository usuarioRepository
    ) {
        this.calificacionRepository = calificacionRepository;
        this.funcionRepository = funcionRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Transactional
    public CalificacionResponse registrarOActualizar(Long usuarioId, CalificacionRequest request) {
        Funcion funcion = funcionRepository.findById(request.funcionId())
            .orElseThrow(() -> new ResourceNotFoundException("Función no encontrada con ID " + request.funcionId()));

        Usuario usuario = usuarioRepository.findById(usuarioId)
            .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado."));

        double promedio = (request.notaAudio() + request.notaProyeccion() + request.notaAtencion()) / 3.0;
        double promedioRedondeado = Math.round(promedio * 100.0) / 100.0;

        CalificacionFuncion calificacion = calificacionRepository
            .findByFuncionIdAndUsuarioId(funcion.getId(), usuario.getId())
            .orElseGet(CalificacionFuncion::new);

        calificacion.setFuncion(funcion);
        calificacion.setUsuario(usuario);
        calificacion.setNotaAudio(request.notaAudio());
        calificacion.setNotaProyeccion(request.notaProyeccion());
        calificacion.setNotaAtencion(request.notaAtencion());
        calificacion.setPromedio(promedioRedondeado);
        calificacion.setComentario(request.comentario() != null ? request.comentario().trim() : null);

        CalificacionFuncion guardada = calificacionRepository.save(calificacion);
        return toResponse(guardada);
    }

    @Transactional(readOnly = true)
    public ResumenCalificacionFuncionDto obtenerResumenPorFuncion(Long funcionId) {
        if (!funcionRepository.existsById(funcionId)) {
            throw new ResourceNotFoundException("Función no encontrada con ID " + funcionId);
        }

        List<CalificacionResponse> lista = calificacionRepository.findByFuncionIdConUsuario(funcionId)
            .stream()
            .map(CalificacionService::toResponse)
            .toList();

        Double promedio = calificacionRepository.findPromedioByFuncionId(funcionId);
        Double promedioRedondeado = promedio != null ? Math.round(promedio * 100.0) / 100.0 : 0.0;

        return new ResumenCalificacionFuncionDto(funcionId, promedioRedondeado, lista.size(), lista);
    }

    private static CalificacionResponse toResponse(CalificacionFuncion c) {
        return new CalificacionResponse(
            c.getId(),
            c.getFuncion().getId(),
            c.getUsuario().getId(),
            c.getUsuario().getNombreCompleto(),
            c.getNotaAudio(),
            c.getNotaProyeccion(),
            c.getNotaAtencion(),
            c.getPromedio(),
            c.getComentario(),
            c.getFechaRegistro()
        );
    }
}
