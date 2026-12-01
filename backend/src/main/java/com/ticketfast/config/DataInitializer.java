package com.ticketfast.config;

import com.ticketfast.entity.Asiento;
import com.ticketfast.entity.CalificacionFuncion;
import com.ticketfast.entity.EstadoReserva;
import com.ticketfast.entity.Funcion;
import com.ticketfast.entity.Pelicula;
import com.ticketfast.entity.Reserva;
import com.ticketfast.entity.ReservaAsiento;
import com.ticketfast.entity.Rol;
import com.ticketfast.entity.Sala;
import com.ticketfast.entity.TipoSala;
import com.ticketfast.entity.Usuario;
import com.ticketfast.repository.AsientoRepository;
import com.ticketfast.repository.CalificacionFuncionRepository;
import com.ticketfast.repository.FuncionRepository;
import com.ticketfast.repository.PeliculaRepository;
import com.ticketfast.repository.ReservaRepository;
import com.ticketfast.repository.SalaRepository;
import com.ticketfast.repository.UsuarioRepository;
import com.ticketfast.service.AdminService;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Carga idempotente de datos demo equivalentes a database/seed.sql
 * para los perfiles dev y test (H2 modo PostgreSQL) o BD vacía.
 */
@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true")
public class DataInitializer implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final SalaRepository salaRepository;
    private final AsientoRepository asientoRepository;
    private final PeliculaRepository peliculaRepository;
    private final FuncionRepository funcionRepository;
    private final ReservaRepository reservaRepository;
    private final CalificacionFuncionRepository calificacionRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
        UsuarioRepository usuarioRepository,
        SalaRepository salaRepository,
        AsientoRepository asientoRepository,
        PeliculaRepository peliculaRepository,
        FuncionRepository funcionRepository,
        ReservaRepository reservaRepository,
        CalificacionFuncionRepository calificacionRepository,
        PasswordEncoder passwordEncoder
    ) {
        this.usuarioRepository = usuarioRepository;
        this.salaRepository = salaRepository;
        this.asientoRepository = asientoRepository;
        this.peliculaRepository = peliculaRepository;
        this.funcionRepository = funcionRepository;
        this.reservaRepository = reservaRepository;
        this.calificacionRepository = calificacionRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        Usuario admin = asegurarUsuarioDemo(
            "Administrador TicketFast",
            "admin@ticketfast.com",
            "Admin123!",
            Rol.ROLE_ADMIN
        );
        Usuario cliente = asegurarUsuarioDemo(
            "Carlos Mendoza",
            "cliente@ticketfast.com",
            "Cliente123!",
            Rol.ROLE_CLIENTE
        );
        Usuario lucia = asegurarUsuarioDemo(
            "Lucía Paredes",
            "lucia@ticketfast.com",
            "Cliente123!",
            Rol.ROLE_CLIENTE
        );

        if (salaRepository.count() > 0 || peliculaRepository.count() > 0) {
            return;
        }

        Sala sala1 = salaRepository.save(new Sala("Sala 1 — IMAX Laser", TipoSala.IMAX, 8, 10));
        Sala sala2 = salaRepository.save(new Sala("Sala 2 — Boutique VIP", TipoSala.VIP, 6, 8));
        Sala sala3 = salaRepository.save(new Sala("Sala 3 — Prime 2D/3D", TipoSala.ESTANDAR, 7, 10));

        List<Asiento> asientosSala1 = asientoRepository.saveAll(AdminService.generarMatrizAsientos(sala1));
        List<Asiento> asientosSala2 = asientoRepository.saveAll(AdminService.generarMatrizAsientos(sala2));
        asientoRepository.saveAll(AdminService.generarMatrizAsientos(sala3));

        LocalDate hoy = LocalDate.now();
        Pelicula p1 = crearPelicula(
            "Eclipse en Arrakis",
            "Tras una tormenta solar sin precedentes, un piloto y una cartógrafa desértica descubren una ciudad enterrada que reescribe la historia del cosmos.",
            "Ciencia Ficción", 158, "PG-13", "Denis Valdivia", "/posters/pelicula-1.svg", hoy.minusDays(5), true
        );
        Pelicula p2 = crearPelicula(
            "El Último Nocturno",
            "Un compositor retirado acepta dirigir una última sinfonía en el Teatro Colón de noche, sin saber que cada movimiento abre un recuerdo oculto.",
            "Drama / Thriller", 126, "+14", "Sofía Alarcón", "/posters/pelicula-2.svg", hoy.minusDays(10), false
        );
        Pelicula p3 = crearPelicula(
            "Horizonte Carmesí",
            "Una tripulación de rescate orbital tiene cuatro horas para reactivar el escudo magnético de una estación espacial antes de su reingreso.",
            "Acción / Aventura", 134, "PG-13", "Mateo Benavides", "/posters/pelicula-3.svg", hoy.minusDays(3), false
        );
        Pelicula p4 = crearPelicula(
            "Crónicas del Bosque de Niebla",
            "Dos hermanos siguen a un zorro luminiscente más allá del valle prohibido y despiertan a los guardianes ancestrales del bosque.",
            "Animación / Fantasía", 104, "APT", "Camila Quiroz", "/posters/pelicula-4.svg", hoy.minusDays(14), false
        );
        Pelicula p5 = crearPelicula(
            "Código Sombra 404",
            "Cuando la red financiera de toda una metrópoli se congela durante 60 segundos, una analista forense persigue la pista dentro de un centro de datos subterráneo.",
            "Suspenso / Tech", 119, "+14", "Andrés Salazar", "/posters/pelicula-5.svg", hoy.minusDays(7), false
        );
        Pelicula p6 = crearPelicula(
            "Verano en Valparaíso",
            "Tres amigos se reencuentran en los cerros del puerto para restaurar un antiguo cine de barrio antes del festival de invierno.",
            "Comedia / Romance", 112, "APT", "Valentina Ríos", "/posters/pelicula-6.svg", hoy.minusDays(2), false
        );
        Pelicula p7 = crearPelicula(
            "Bajo Cero en la Antártida",
            "Tras perder contacto satelital durante una tormenta solar, cinco científicos deben cruzar la meseta helada antes de que falle el reactor de la base.",
            "Thriller / Supervivencia", 128, "+14", "Sebastián Latorre", "/posters/pelicula-7.svg", hoy.minusDays(1), false
        );
        Pelicula p8 = crearPelicula(
            "Cartas desde Lisboa",
            "Una restauradora de libros antiguos encuentra cartas sin enviar de 1974 que la llevan a recorrer los tranvías y miradores de Lisboa.",
            "Drama / Romance", 116, "PG-13", "Marina Vasconcelos", "/posters/pelicula-8.svg", hoy.minusDays(4), false
        );
        Pelicula p9 = crearPelicula(
            "El Reino de los Relojes",
            "Una joven relojera descubre un mecanismo oculto que detiene el tiempo en la ciudad flotante y debe repararlo antes del eclipse.",
            "Animación / Fantasía", 108, "APT", "Gabriel Montes", "/posters/pelicula-9.svg", hoy.minusDays(6), false
        );
        Pelicula p10 = crearPelicula(
            "Protocolo Némesis",
            "Un exagente de contrainteligencia tiene una noche bajo la lluvia de Neo-Tokio para desactivar una red autónoma de satélites orbitales.",
            "Acción / Espionaje", 139, "+14", "Valeria Kurosawa", "/posters/pelicula-10.svg", hoy, false
        );

        Funcion f1 = crearFuncion(p1, sala1, LocalDateTime.of(hoy, LocalTime.of(14, 0)), new BigDecimal("38.00"), "Subtitulada", "IMAX");
        Funcion f2 = crearFuncion(p1, sala1, LocalDateTime.of(hoy, LocalTime.of(19, 30)), new BigDecimal("42.00"), "Subtitulada", "IMAX");
        Funcion f3 = crearFuncion(p2, sala2, LocalDateTime.of(hoy.plusDays(1), LocalTime.of(18, 0)), new BigDecimal("34.00"), "Subtitulada", "VIP");
        Funcion f4 = crearFuncion(p3, sala3, LocalDateTime.of(hoy, LocalTime.of(21, 0)), new BigDecimal("26.00"), "Doblada", "3D");
        crearFuncion(p4, sala3, LocalDateTime.of(hoy.plusDays(1), LocalTime.of(15, 0)), new BigDecimal("22.00"), "Doblada", "2D");
        crearFuncion(p5, sala2, LocalDateTime.of(hoy.plusDays(1), LocalTime.of(20, 30)), new BigDecimal("36.00"), "Subtitulada", "VIP");
        crearFuncion(p6, sala3, LocalDateTime.of(hoy.plusDays(2), LocalTime.of(17, 0)), new BigDecimal("24.00"), "Español", "2D");
        crearFuncion(p3, sala1, LocalDateTime.of(hoy.plusDays(2), LocalTime.of(20, 0)), new BigDecimal("42.00"), "Subtitulada", "IMAX");
        crearFuncion(p7, sala1, LocalDateTime.of(hoy, LocalTime.of(22, 15)), new BigDecimal("40.00"), "Subtitulada", "IMAX");
        crearFuncion(p7, sala2, LocalDateTime.of(hoy.plusDays(1), LocalTime.of(21, 30)), new BigDecimal("35.00"), "Subtitulada", "VIP");
        crearFuncion(p8, sala2, LocalDateTime.of(hoy, LocalTime.of(17, 45)), new BigDecimal("32.00"), "Subtitulada", "VIP");
        crearFuncion(p8, sala3, LocalDateTime.of(hoy.plusDays(2), LocalTime.of(19, 0)), new BigDecimal("24.00"), "Subtitulada", "2D");
        crearFuncion(p9, sala3, LocalDateTime.of(hoy, LocalTime.of(16, 0)), new BigDecimal("22.00"), "Doblada", "2D");
        crearFuncion(p9, sala3, LocalDateTime.of(hoy.plusDays(1), LocalTime.of(12, 30)), new BigDecimal("22.00"), "Doblada", "3D");
        crearFuncion(p10, sala1, LocalDateTime.of(hoy.plusDays(1), LocalTime.of(22, 0)), new BigDecimal("42.00"), "Subtitulada", "IMAX");
        crearFuncion(p10, sala3, LocalDateTime.of(hoy.plusDays(2), LocalTime.of(21, 15)), new BigDecimal("28.00"), "Doblada", "3D");

        // Reservas iniciales para mostrar ocupación real en cartelera y dashboard
        Reserva r1 = new Reserva();
        r1.setCodigoReserva("TF-DEMO1001");
        r1.setUsuario(cliente);
        r1.setFuncion(f1);
        r1.setMetodoPago("TARJETA");
        r1.setEstado(EstadoReserva.CONFIRMADA);
        r1.setTotal(new BigDecimal("76.00"));
        agregarAsientoDemo(r1, f1, asientosSala1.get(34)); // D5
        agregarAsientoDemo(r1, f1, asientosSala1.get(35)); // D6
        reservaRepository.save(r1);

        Reserva r2 = new Reserva();
        r2.setCodigoReserva("TF-DEMO1002");
        r2.setUsuario(lucia);
        r2.setFuncion(f3);
        r2.setMetodoPago("YAPE_PLIN");
        r2.setEstado(EstadoReserva.CONFIRMADA);
        r2.setTotal(new BigDecimal("68.00"));
        agregarAsientoDemo(r2, f3, asientosSala2.get(19)); // C4
        agregarAsientoDemo(r2, f3, asientosSala2.get(20)); // C5
        reservaRepository.save(r2);

        // Calificación inicial en escala 0-20
        CalificacionFuncion calif = new CalificacionFuncion();
        calif.setFuncion(f1);
        calif.setUsuario(lucia);
        calif.setNotaAudio(19.0);
        calif.setNotaProyeccion(19.5);
        calif.setNotaAtencion(18.5);
        calif.setPromedio(19.0);
        calif.setComentario("Sonido IMAX envolvente y atención impecable en sala.");
        calificacionRepository.save(calif);

        // Evita advertencia de variable no usada en compilación estricta
        if (admin.getId() == null || f2.getId() == null || f4.getId() == null) {
            throw new IllegalStateException("Error al inicializar datos demo.");
        }
    }

    private Usuario asegurarUsuarioDemo(String nombre, String email, String rawPassword, Rol rol) {
        return usuarioRepository.findByEmailIgnoreCase(email)
            .map(existente -> {
                boolean modificado = false;
                if (existente.getRol() != rol) {
                    existente.setRol(rol);
                    modificado = true;
                }
                if (!Boolean.TRUE.equals(existente.getActivo())) {
                    existente.setActivo(Boolean.TRUE);
                    modificado = true;
                }
                if (!passwordEncoder.matches(rawPassword, existente.getPasswordHash())) {
                    existente.setPasswordHash(passwordEncoder.encode(rawPassword));
                    modificado = true;
                }
                return modificado ? usuarioRepository.save(existente) : existente;
            })
            .orElseGet(() -> usuarioRepository.save(new Usuario(
                nombre,
                email.toLowerCase(),
                passwordEncoder.encode(rawPassword),
                rol
            )));
    }

    private Pelicula crearPelicula(
        String titulo,
        String sinopsis,
        String genero,
        int duracionMin,
        String clasificacion,
        String director,
        String posterUrl,
        LocalDate fechaEstreno,
        boolean destacada
    ) {
        Pelicula p = new Pelicula();
        p.setTitulo(titulo);
        p.setSinopsis(sinopsis);
        p.setGenero(genero);
        p.setDuracionMin(duracionMin);
        p.setClasificacion(clasificacion);
        p.setDirector(director);
        p.setPosterUrl(posterUrl);
        p.setFechaEstreno(fechaEstreno);
        p.setDestacada(destacada);
        p.setActiva(Boolean.TRUE);
        return peliculaRepository.save(p);
    }

    private Funcion crearFuncion(
        Pelicula pelicula,
        Sala sala,
        LocalDateTime fechaHora,
        BigDecimal precio,
        String idioma,
        String formato
    ) {
        Funcion f = new Funcion();
        f.setPelicula(pelicula);
        f.setSala(sala);
        f.setFechaHora(fechaHora);
        f.setPrecio(precio);
        f.setIdioma(idioma);
        f.setFormato(formato);
        f.setActiva(Boolean.TRUE);
        return funcionRepository.save(f);
    }

    private void agregarAsientoDemo(Reserva reserva, Funcion funcion, Asiento asiento) {
        ReservaAsiento ra = new ReservaAsiento();
        ra.setFuncion(funcion);
        ra.setAsiento(asiento);
        ra.setPrecioUnitario(funcion.getPrecio());
        ra.setEstado(EstadoReserva.CONFIRMADA);
        ra.setSlotActivo(ReservaAsiento.generarSlotActivo(funcion.getId(), asiento.getId()));
        reserva.agregarAsiento(ra);
    }
}
