package com.ticketfast.service;

import com.ticketfast.dto.AsientoMapaDto;
import com.ticketfast.dto.FuncionDto;
import com.ticketfast.dto.MapaAsientosFuncionDto;
import com.ticketfast.dto.PeliculaDto;
import com.ticketfast.dto.SalaDto;
import com.ticketfast.entity.Asiento;
import com.ticketfast.entity.EstadoReserva;
import com.ticketfast.entity.Funcion;
import com.ticketfast.entity.Pelicula;
import com.ticketfast.entity.Sala;
import com.ticketfast.exception.ResourceNotFoundException;
import com.ticketfast.repository.AsientoRepository;
import com.ticketfast.repository.CalificacionFuncionRepository;
import com.ticketfast.repository.FuncionRepository;
import com.ticketfast.repository.PeliculaRepository;
import com.ticketfast.repository.ReservaAsientoRepository;
import com.ticketfast.repository.SalaRepository;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class CarteleraService {

    private final PeliculaRepository peliculaRepository;
    private final FuncionRepository funcionRepository;
    private final SalaRepository salaRepository;
    private final AsientoRepository asientoRepository;
    private final ReservaAsientoRepository reservaAsientoRepository;
    private final CalificacionFuncionRepository calificacionRepository;
    private final int maxAsientosPorReserva;

    public CarteleraService(
        PeliculaRepository peliculaRepository,
        FuncionRepository funcionRepository,
        SalaRepository salaRepository,
        AsientoRepository asientoRepository,
        ReservaAsientoRepository reservaAsientoRepository,
        CalificacionFuncionRepository calificacionRepository,
        @Value("${app.reservas.max-asientos:6}") int maxAsientosPorReserva
    ) {
        this.peliculaRepository = peliculaRepository;
        this.funcionRepository = funcionRepository;
        this.salaRepository = salaRepository;
        this.asientoRepository = asientoRepository;
        this.reservaAsientoRepository = reservaAsientoRepository;
        this.calificacionRepository = calificacionRepository;
        this.maxAsientosPorReserva = maxAsientosPorReserva;
    }

    public List<PeliculaDto> listarPeliculasActivas() {
        return peliculaRepository.findByActivaTrueOrderByDestacadaDescFechaEstrenoDesc()
            .stream()
            .map(CarteleraService::toPeliculaDto)
            .toList();
    }

    public PeliculaDto obtenerPelicula(Long id) {
        Pelicula pelicula = peliculaRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Película no encontrada con ID " + id));
        return toPeliculaDto(pelicula);
    }

    public List<FuncionDto> listarFunciones(Long peliculaId) {
        List<Funcion> funciones = (peliculaId != null)
            ? funcionRepository.findActivasByPeliculaId(peliculaId)
            : funcionRepository.findAllActivasConDetalle();
        return funciones.stream().map(this::toFuncionDto).toList();
    }

    public FuncionDto obtenerFuncion(Long funcionId) {
        Funcion funcion = funcionRepository.findByIdConDetalle(funcionId)
            .orElseThrow(() -> new ResourceNotFoundException("Función no encontrada con ID " + funcionId));
        return toFuncionDto(funcion);
    }

    public MapaAsientosFuncionDto obtenerMapaAsientos(Long funcionId) {
        Funcion funcion = funcionRepository.findByIdConDetalle(funcionId)
            .orElseThrow(() -> new ResourceNotFoundException("Función no encontrada con ID " + funcionId));

        Sala sala = funcion.getSala();
        List<Asiento> asientosSala = asientoRepository.findBySalaIdOrderByFilaAscNumeroAsc(sala.getId());
        Set<Long> ocupados = new HashSet<>(reservaAsientoRepository.findAsientoIdsOcupadosByFuncionId(funcionId));

        List<AsientoMapaDto> mapa = asientosSala.stream()
            .map(a -> new AsientoMapaDto(
                a.getId(),
                a.getFila(),
                a.getNumero(),
                a.getCodigo(),
                a.getTipoAsiento(),
                ocupados.contains(a.getId()) ? "OCUPADO" : "DISPONIBLE"
            ))
            .toList();

        return new MapaAsientosFuncionDto(
            toFuncionDto(funcion),
            toSalaDto(sala),
            maxAsientosPorReserva,
            mapa
        );
    }

    public List<SalaDto> listarSalasActivas() {
        return salaRepository.findByActivaTrueOrderByNombreAsc()
            .stream()
            .map(CarteleraService::toSalaDto)
            .toList();
    }

    public FuncionDto toFuncionDto(Funcion f) {
        long totales = asientoRepository.countBySalaId(f.getSala().getId());
        long ocupados = reservaAsientoRepository.countByFuncionIdAndEstado(f.getId(), EstadoReserva.CONFIRMADA);
        Double promedio = calificacionRepository.findPromedioByFuncionId(f.getId());
        Double promedioRedondeado = promedio != null ? Math.round(promedio * 100.0) / 100.0 : null;
        return new FuncionDto(
            f.getId(),
            f.getPelicula().getId(),
            f.getPelicula().getTitulo(),
            f.getPelicula().getPosterUrl(),
            f.getPelicula().getDuracionMin(),
            f.getPelicula().getClasificacion(),
            f.getSala().getId(),
            f.getSala().getNombre(),
            f.getSala().getTipo(),
            f.getFechaHora(),
            f.getPrecio(),
            f.getIdioma(),
            f.getFormato(),
            f.getActiva(),
            Math.max(0, totales - ocupados),
            totales,
            promedioRedondeado
        );
    }

    public static PeliculaDto toPeliculaDto(Pelicula p) {
        return new PeliculaDto(
            p.getId(),
            p.getTitulo(),
            p.getSinopsis(),
            p.getGenero(),
            p.getDuracionMin(),
            p.getClasificacion(),
            p.getDirector(),
            p.getPosterUrl(),
            p.getFechaEstreno(),
            p.getDestacada(),
            p.getActiva()
        );
    }

    public static SalaDto toSalaDto(Sala s) {
        return new SalaDto(
            s.getId(),
            s.getNombre(),
            s.getTipo(),
            s.getFilas(),
            s.getColumnas(),
            s.getFilas() * s.getColumnas(),
            s.getActiva()
        );
    }
}
