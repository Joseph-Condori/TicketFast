package com.ticketfast.service;

import com.ticketfast.dto.ActualizarUsuarioRequest;
import com.ticketfast.dto.DashboardAdminDto;
import com.ticketfast.dto.FuncionDto;
import com.ticketfast.dto.FuncionRequest;
import com.ticketfast.dto.PeliculaDto;
import com.ticketfast.dto.PeliculaRequest;
import com.ticketfast.dto.ReporteFuncionDto;
import com.ticketfast.dto.SalaDto;
import com.ticketfast.dto.SalaRequest;
import com.ticketfast.dto.UsuarioDto;
import com.ticketfast.entity.Asiento;
import com.ticketfast.entity.EstadoReserva;
import com.ticketfast.entity.Funcion;
import com.ticketfast.entity.Pelicula;
import com.ticketfast.entity.Sala;
import com.ticketfast.entity.TipoAsiento;
import com.ticketfast.entity.TipoSala;
import com.ticketfast.entity.Usuario;
import com.ticketfast.exception.ConflictException;
import com.ticketfast.exception.ResourceNotFoundException;
import com.ticketfast.repository.AsientoRepository;
import com.ticketfast.repository.CalificacionFuncionRepository;
import com.ticketfast.repository.FuncionRepository;
import com.ticketfast.repository.PeliculaRepository;
import com.ticketfast.repository.ReservaAsientoRepository;
import com.ticketfast.repository.SalaRepository;
import com.ticketfast.repository.UsuarioRepository;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminService {

    private final PeliculaRepository peliculaRepository;
    private final SalaRepository salaRepository;
    private final AsientoRepository asientoRepository;
    private final FuncionRepository funcionRepository;
    private final UsuarioRepository usuarioRepository;
    private final ReservaAsientoRepository reservaAsientoRepository;
    private final CalificacionFuncionRepository calificacionRepository;
    private final CarteleraService carteleraService;

    public AdminService(
        PeliculaRepository peliculaRepository,
        SalaRepository salaRepository,
        AsientoRepository asientoRepository,
        FuncionRepository funcionRepository,
        UsuarioRepository usuarioRepository,
        ReservaAsientoRepository reservaAsientoRepository,
        CalificacionFuncionRepository calificacionRepository,
        CarteleraService carteleraService
    ) {
        this.peliculaRepository = peliculaRepository;
        this.salaRepository = salaRepository;
        this.asientoRepository = asientoRepository;
        this.funcionRepository = funcionRepository;
        this.usuarioRepository = usuarioRepository;
        this.reservaAsientoRepository = reservaAsientoRepository;
        this.calificacionRepository = calificacionRepository;
        this.carteleraService = carteleraService;
    }

    // --- Películas ---
    @Transactional(readOnly = true)
    public List<PeliculaDto> listarTodasPeliculas() {
        return peliculaRepository.findAllByOrderByIdDesc().stream()
            .map(CarteleraService::toPeliculaDto)
            .toList();
    }

    @Transactional
    public PeliculaDto crearPelicula(PeliculaRequest req) {
        Pelicula p = new Pelicula();
        aplicarDatosPelicula(p, req);
        return CarteleraService.toPeliculaDto(peliculaRepository.save(p));
    }

    @Transactional
    public PeliculaDto actualizarPelicula(Long id, PeliculaRequest req) {
        Pelicula p = peliculaRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Película no encontrada con ID " + id));
        aplicarDatosPelicula(p, req);
        return CarteleraService.toPeliculaDto(peliculaRepository.save(p));
    }

    @Transactional
    public void desactivarPelicula(Long id) {
        Pelicula p = peliculaRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Película no encontrada con ID " + id));
        p.setActiva(Boolean.FALSE);
        peliculaRepository.save(p);
    }

    // --- Salas y generación automática de matriz de asientos ---
    @Transactional(readOnly = true)
    public List<SalaDto> listarTodasSalas() {
        return salaRepository.findAllByOrderByIdAsc().stream()
            .map(CarteleraService::toSalaDto)
            .toList();
    }

    @Transactional
    public SalaDto crearSala(SalaRequest req) {
        if (salaRepository.existsByNombreIgnoreCase(req.nombre().trim())) {
            throw new ConflictException("Ya existe una sala con el nombre " + req.nombre());
        }
        Sala sala = new Sala(req.nombre().trim(), req.tipo(), req.filas(), req.columnas());
        sala.setActiva(req.activa() != null ? req.activa() : Boolean.TRUE);
        Sala guardada = salaRepository.save(sala);

        List<Asiento> matriz = generarMatrizAsientos(guardada);
        asientoRepository.saveAll(matriz);

        return CarteleraService.toSalaDto(guardada);
    }

    @Transactional
    public SalaDto actualizarSala(Long id, SalaRequest req) {
        Sala sala = salaRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Sala no encontrada con ID " + id));
        sala.setNombre(req.nombre().trim());
        sala.setTipo(req.tipo());
        if (req.activa() != null) {
            sala.setActiva(req.activa());
        }
        return CarteleraService.toSalaDto(salaRepository.save(sala));
    }

    public static List<Asiento> generarMatrizAsientos(Sala sala) {
        List<Asiento> asientos = new ArrayList<>();
        for (int f = 1; f <= sala.getFilas(); f++) {
            String fila = String.valueOf((char) ('A' + (f - 1)));
            TipoAsiento tipoAsiento;
            if (sala.getTipo() == TipoSala.VIP) {
                tipoAsiento = TipoAsiento.VIP;
            } else if (f >= sala.getFilas() - 1) {
                tipoAsiento = TipoAsiento.PREFERENTE;
            } else {
                tipoAsiento = TipoAsiento.NORMAL;
            }

            for (int c = 1; c <= sala.getColumnas(); c++) {
                String codigo = fila + c;
                asientos.add(new Asiento(sala, fila, c, codigo, tipoAsiento));
            }
        }
        return asientos;
    }

    // --- Funciones ---
    @Transactional(readOnly = true)
    public List<FuncionDto> listarTodasFunciones() {
        return funcionRepository.findAllConDetalle().stream()
            .map(carteleraService::toFuncionDto)
            .toList();
    }

    @Transactional
    public FuncionDto crearFuncion(FuncionRequest req) {
        Pelicula pelicula = peliculaRepository.findById(req.peliculaId())
            .orElseThrow(() -> new ResourceNotFoundException("Película no encontrada con ID " + req.peliculaId()));
        Sala sala = salaRepository.findById(req.salaId())
            .orElseThrow(() -> new ResourceNotFoundException("Sala no encontrada con ID " + req.salaId()));

        Funcion f = new Funcion();
        f.setPelicula(pelicula);
        f.setSala(sala);
        f.setFechaHora(req.fechaHora());
        f.setPrecio(req.precio());
        f.setIdioma(req.idioma().trim());
        f.setFormato(req.formato().trim());
        f.setActiva(req.activa() != null ? req.activa() : Boolean.TRUE);

        Funcion guardada = funcionRepository.save(f);
        return carteleraService.toFuncionDto(guardada);
    }

    @Transactional
    public FuncionDto actualizarFuncion(Long id, FuncionRequest req) {
        Funcion f = funcionRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Función no encontrada con ID " + id));
        Pelicula pelicula = peliculaRepository.findById(req.peliculaId())
            .orElseThrow(() -> new ResourceNotFoundException("Película no encontrada con ID " + req.peliculaId()));
        Sala sala = salaRepository.findById(req.salaId())
            .orElseThrow(() -> new ResourceNotFoundException("Sala no encontrada con ID " + req.salaId()));

        f.setPelicula(pelicula);
        f.setSala(sala);
        f.setFechaHora(req.fechaHora());
        f.setPrecio(req.precio());
        f.setIdioma(req.idioma().trim());
        f.setFormato(req.formato().trim());
        if (req.activa() != null) {
            f.setActiva(req.activa());
        }
        return carteleraService.toFuncionDto(funcionRepository.save(f));
    }

    @Transactional
    public void desactivarFuncion(Long id) {
        Funcion f = funcionRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Función no encontrada con ID " + id));
        f.setActiva(Boolean.FALSE);
        funcionRepository.save(f);
    }

    // --- Usuarios ---
    @Transactional(readOnly = true)
    public List<UsuarioDto> listarUsuarios() {
        return usuarioRepository.findAll().stream()
            .map(AuthService::toDto)
            .toList();
    }

    @Transactional
    public UsuarioDto actualizarUsuario(Long id, ActualizarUsuarioRequest req) {
        Usuario u = usuarioRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado con ID " + id));
        u.setNombreCompleto(req.nombreCompleto().trim());
        u.setRol(req.rol());
        u.setActivo(req.activo());
        return AuthService.toDto(usuarioRepository.save(u));
    }

    // --- Reportes y Dashboard ---
    @Transactional(readOnly = true)
    public List<ReporteFuncionDto> obtenerReportesOcupacion() {
        List<Funcion> funciones = funcionRepository.findAllConDetalle();
        List<ReporteFuncionDto> reportes = new ArrayList<>();

        for (Funcion f : funciones) {
            long capacidad = asientoRepository.countBySalaId(f.getSala().getId());
            long vendidos = reservaAsientoRepository.countByFuncionIdAndEstado(f.getId(), EstadoReserva.CONFIRMADA);
            double porcentaje = capacidad > 0
                ? Math.round((vendidos * 10000.0) / capacidad) / 100.0
                : 0.0;
            BigDecimal ingresos = reservaAsientoRepository.sumIngresosConfirmadosByFuncionId(f.getId());
            if (ingresos == null) {
                ingresos = BigDecimal.ZERO;
            }
            Double promCalif = calificacionRepository.findPromedioByFuncionId(f.getId());
            long totalCalif = calificacionRepository.countByFuncionId(f.getId());
            Double promRedondeado = (totalCalif > 0 && promCalif != null)
                ? Math.round(promCalif * 100.0) / 100.0
                : 0.0;

            reportes.add(new ReporteFuncionDto(
                f.getId(),
                f.getPelicula().getTitulo(),
                f.getSala().getNombre(),
                f.getFechaHora(),
                capacidad,
                vendidos,
                porcentaje,
                ingresos,
                promRedondeado,
                totalCalif
            ));
        }
        return reportes;
    }

    @Transactional(readOnly = true)
    public DashboardAdminDto obtenerDashboard() {
        List<ReporteFuncionDto> reportes = obtenerReportesOcupacion();
        double ocupacionPromedio = reportes.isEmpty()
            ? 0.0
            : Math.round(reportes.stream()
                .mapToDouble(ReporteFuncionDto::porcentajeOcupacion)
                .average()
                .orElse(0.0) * 100.0) / 100.0;

        long entradasVendidas = reservaAsientoRepository.countByEstado(EstadoReserva.CONFIRMADA);
        BigDecimal ingresosTotales = reportes.stream()
            .map(r -> r.ingresosSimulados() != null ? r.ingresosSimulados() : BigDecimal.ZERO)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        long funcionesActivas = funcionRepository.findAllActivasConDetalle().size();
        long peliculasActivas = peliculaRepository.findByActivaTrueOrderByDestacadaDescFechaEstrenoDesc().size();
        long usuariosRegistrados = usuarioRepository.count();

        return new DashboardAdminDto(
            ocupacionPromedio,
            entradasVendidas,
            ingresosTotales,
            funcionesActivas,
            peliculasActivas,
            usuariosRegistrados,
            reportes
        );
    }

    private static void aplicarDatosPelicula(Pelicula p, PeliculaRequest req) {
        p.setTitulo(req.titulo().trim());
        p.setSinopsis(req.sinopsis().trim());
        p.setGenero(req.genero().trim());
        p.setDuracionMin(req.duracionMin());
        p.setClasificacion(req.clasificacion().trim());
        p.setDirector(req.director().trim());
        p.setPosterUrl(req.posterUrl().trim());
        p.setFechaEstreno(req.fechaEstreno());
        p.setDestacada(req.destacada() != null ? req.destacada() : Boolean.FALSE);
        p.setActiva(req.activa() != null ? req.activa() : Boolean.TRUE);
    }
}
