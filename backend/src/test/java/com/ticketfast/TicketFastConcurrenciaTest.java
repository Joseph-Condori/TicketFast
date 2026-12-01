package com.ticketfast;

import static org.junit.jupiter.api.Assertions.assertEquals;

import com.ticketfast.dto.CrearReservaRequest;
import com.ticketfast.dto.ReservaResponse;
import com.ticketfast.entity.*;
import com.ticketfast.exception.ConflictException;
import com.ticketfast.repository.*;
import com.ticketfast.service.ReservaService;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
class TicketFastConcurrenciaTest {

    @Autowired private ReservaService reservaService;
    @Autowired private FuncionRepository funcionRepository;
    @Autowired private AsientoRepository asientoRepository;
    @Autowired private UsuarioRepository usuarioRepository;

    @Test
    void tfDebeEvitarDobleReservaConcurrente() throws Exception {
        Funcion funcion = funcionRepository.findAllActivasConDetalle().get(0);
        List<Asiento> asientos = asientoRepository.findBySalaIdOrderByFilaAscNumeroAsc(funcion.getSala().getId());
        Long asientoId = asientos.get(asientos.size() - 1).getId();
        Long usuarioId = usuarioRepository.findAll().get(0).getId();
        int hilos = 6;
        ExecutorService pool = Executors.newFixedThreadPool(hilos);
        CountDownLatch listo = new CountDownLatch(hilos);
        CountDownLatch inicio = new CountDownLatch(1);
        CountDownLatch fin = new CountDownLatch(hilos);
        AtomicInteger confirmadas = new AtomicInteger();
        AtomicInteger conflictos = new AtomicInteger();

        for (int i = 0; i < hilos; i++) {
            pool.submit(() -> {
                try {
                    listo.countDown();
                    inicio.await();
                    ReservaResponse r = reservaService.crearReserva(
                        usuarioId, new CrearReservaRequest(funcion.getId(), List.of(asientoId), "TARJETA"));
                    if (r.estado() == EstadoReserva.CONFIRMADA) confirmadas.incrementAndGet();
                } catch (ConflictException e) {
                    conflictos.incrementAndGet();
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                } finally {
                    fin.countDown();
                }
            });
        }
        listo.await();
        inicio.countDown();
        fin.await();
        pool.shutdown();
        assertEquals(1, confirmadas.get());
        assertEquals(5, conflictos.get());
    }

    @Test
    void tfDebeLiberarAsientoAlCancelar() {
        Funcion funcion = funcionRepository.findAllActivasConDetalle().get(0);
        List<Asiento> asientos = asientoRepository.findBySalaIdOrderByFilaAscNumeroAsc(funcion.getSala().getId());
        Long asientoId = asientos.get(asientos.size() - 2).getId();
        List<Usuario> usuarios = usuarioRepository.findAll();
        Long usuario1 = usuarios.get(0).getId();
        Long usuario2 = usuarios.get(usuarios.size() > 1 ? 1 : 0).getId();

        ReservaResponse primera = reservaService.crearReserva(
            usuario1, new CrearReservaRequest(funcion.getId(), List.of(asientoId), "TARJETA"));
        assertEquals(EstadoReserva.CONFIRMADA, primera.estado());
        ReservaResponse cancelada = reservaService.cancelarReserva(usuario1, primera.id(), false);
        assertEquals(EstadoReserva.CANCELADA, cancelada.estado());
        ReservaResponse segunda = reservaService.crearReserva(
            usuario2, new CrearReservaRequest(funcion.getId(), List.of(asientoId), "YAPE"));
        assertEquals(EstadoReserva.CONFIRMADA, segunda.estado());
    }
}
