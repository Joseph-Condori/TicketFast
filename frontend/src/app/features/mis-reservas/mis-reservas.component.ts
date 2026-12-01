import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiErrorResponse, ReservaResponse } from '../../core/models/ticketfast.models';
import { CarteleraService } from '../../core/services/cartelera.service';
import {
  ExperienciaService,
  PlanMembresia,
} from '../../core/services/experiencia.service';
import { ReservaService } from '../../core/services/reserva.service';

type SeccionMisReservas = 'ENTRADAS' | 'CLUB' | 'ALERTAS';

@Component({
  selector: 'app-mis-reservas',
  standalone: true,
  imports: [FormsModule, RouterLink, CurrencyPipe, DatePipe, DecimalPipe],
  template: `
    <div class="no-print mx-auto max-w-5xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-gold">
            Centro de Cuenta TicketFast
          </span>
          <h1 class="mt-1 font-display text-3xl font-extrabold tracking-tight text-white">
            Mis Reservas
          </h1>
          <p class="mt-1 text-sm text-zinc-300">
            Gestiona tus entradas, membresía Club TicketFast, alertas de preventa y eventos.
          </p>
        </div>

        <div class="flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-1">
          <button
            type="button"
            (click)="seccionActiva.set('ENTRADAS')"
            class="rounded-lg px-4 py-2 text-xs font-bold transition"
            [class]="
              seccionActiva() === 'ENTRADAS'
                ? 'bg-crimson text-white shadow-crimson-glow'
                : 'text-zinc-300 hover:text-white'
            "
          >
            Mis Entradas ({{ conteoTodas() }})
          </button>
          <button
            type="button"
            (click)="seccionActiva.set('CLUB')"
            class="rounded-lg px-4 py-2 text-xs font-bold transition"
            [class]="
              seccionActiva() === 'CLUB'
                ? 'bg-crimson text-white shadow-crimson-glow'
                : 'text-zinc-300 hover:text-white'
            "
          >
            Club TicketFast
          </button>
          <button
            type="button"
            (click)="seccionActiva.set('ALERTAS')"
            class="rounded-lg px-4 py-2 text-xs font-bold transition"
            [class]="
              seccionActiva() === 'ALERTAS'
                ? 'bg-crimson text-white shadow-crimson-glow'
                : 'text-zinc-300 hover:text-white'
            "
          >
            Alertas y Eventos ({{
              experienciaService.alertasPreventa().length +
                experienciaService.solicitudesEventos().length
            }})
          </button>
        </div>
      </div>

      @if (mensajeExito()) {
        <div class="mb-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          {{ mensajeExito() }}
        </div>
      }

      @if (errorAccion()) {
        <div class="mb-6 rounded-xl border border-crimson/40 bg-crimson/10 px-4 py-3 text-sm text-red-200">
          {{ errorAccion() }}
        </div>
      }

      @if (seccionActiva() === 'ENTRADAS') {
        <div class="mb-6 flex flex-wrap justify-end">
          <div class="flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-1">
            <button
              type="button"
              (click)="filtroEstado.set('TODAS')"
              [class]="
                filtroEstado() === 'TODAS'
                  ? 'rounded-lg bg-crimson px-3.5 py-1.5 text-xs font-bold text-white shadow-crimson-glow transition'
                  : 'rounded-lg px-3.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:text-white'
              "
            >
              Todas ({{ conteoTodas() }})
            </button>
            <button
              type="button"
              (click)="filtroEstado.set('CONFIRMADA')"
              [class]="
                filtroEstado() === 'CONFIRMADA'
                  ? 'rounded-lg bg-crimson px-3.5 py-1.5 text-xs font-bold text-white shadow-crimson-glow transition'
                  : 'rounded-lg px-3.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:text-white'
              "
            >
              Confirmadas ({{ conteoConfirmadas() }})
            </button>
            <button
              type="button"
              (click)="filtroEstado.set('CANCELADA')"
              [class]="
                filtroEstado() === 'CANCELADA'
                  ? 'rounded-lg bg-crimson px-3.5 py-1.5 text-xs font-bold text-white shadow-crimson-glow transition'
                  : 'rounded-lg px-3.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:text-white'
              "
            >
              Canceladas ({{ conteoCanceladas() }})
            </button>
          </div>
        </div>

        @if (cargando()) {
          <div class="space-y-4">
            @for (item of [1, 2, 3]; track item) {
              <div class="glass-card rounded-2xl p-6">
                <div class="skeleton-shimmer h-5 w-32 rounded"></div>
                <div class="skeleton-shimmer mt-3 h-7 w-2/3 rounded"></div>
                <div class="skeleton-shimmer mt-4 h-10 w-full rounded"></div>
              </div>
            }
          </div>
        } @else if (reservasFiltradas().length === 0) {
          <div class="glass-card rounded-2xl p-10 text-center">
            <p class="text-base font-medium text-zinc-300">
              No tienes reservas registradas en esta categoría.
            </p>
            <a routerLink="/cartelera" class="btn-crimson mt-4">Explorar cartelera</a>
          </div>
        } @else {
          <div class="space-y-4">
            @for (reserva of reservasFiltradas(); track reserva.id) {
              <article class="animate-fade-up glass-card overflow-hidden rounded-2xl transition hover:border-white/15">
                <div class="p-5 sm:p-6">
                  <div class="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div class="flex flex-wrap items-center gap-2.5">
                        <span class="font-mono text-sm font-extrabold tracking-wider text-amber-gold">
                          {{ reserva.codigoReserva }}
                        </span>
                        <span
                          class="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                          [class]="
                            reserva.estado === 'CONFIRMADA'
                              ? 'border border-emerald-500/35 bg-emerald-500/15 text-emerald-300'
                              : 'border border-white/10 bg-zinc-800 text-zinc-300'
                          "
                        >
                          {{ reserva.estado }}
                        </span>
                      </div>

                      <h2 class="mt-2 font-display text-xl font-bold text-white">
                        {{ reserva.peliculaTitulo }}
                      </h2>
                      <p class="mt-1 font-mono text-xs tabular-nums text-zinc-300">
                        {{ reserva.salaNombre }} · {{ reserva.formato }} · {{ reserva.idioma }} ·
                        {{ reserva.fechaHoraFuncion | date: 'EEE d MMM, HH:mm' }}
                      </p>

                      @if (experienciaService.obtenerVale(reserva.codigoReserva); as vale) {
                        <div class="mt-3 inline-flex flex-wrap items-center gap-2 rounded-lg border border-amber-gold/30 bg-amber-gold/10 px-3 py-1 text-[11px] text-amber-gold">
                          <span class="font-bold">Vale de Dulcería:</span>
                          @for (c of vale.combos; track c.id) {
                            <span>{{ c.cantidad }}× {{ c.nombre }}</span>
                          }
                          <span class="font-mono font-bold">
                            ({{ vale.total | currency: 'PEN' : 'S/ ' : '1.2-2' }})
                          </span>
                        </div>
                      }
                    </div>

                    <div class="text-right">
                      <p class="text-xs text-zinc-300">
                        Total ({{ formatearMetodoPago(reserva.metodoPago) }})
                      </p>
                      @if (experienciaService.obtenerVale(reserva.codigoReserva); as valeTotal) {
                        <p class="font-mono text-xl font-extrabold tabular-nums text-amber-gold">
                          {{ (reserva.total + valeTotal.total) | currency: 'PEN' : 'S/ ' : '1.2-2' }}
                        </p>
                        <p class="mt-0.5 font-mono text-[10px] tabular-nums text-zinc-400">
                          Entradas {{ reserva.total | currency: 'PEN' : 'S/ ' : '1.2-2' }} + Dulcería {{ valeTotal.total | currency: 'PEN' : 'S/ ' : '1.2-2' }}
                        </p>
                      } @else {
                        <p class="font-mono text-xl font-extrabold tabular-nums text-white">
                          {{ reserva.total | currency: 'PEN' : 'S/ ' : '1.2-2' }}
                        </p>
                      }
                    </div>
                  </div>
                </div>

                <div class="relative flex flex-wrap items-center justify-between gap-4 border-t border-dashed border-white/15 bg-[#07080c]/40 px-5 py-4 sm:px-6">
                  <span class="absolute -left-2.5 -top-2.5 h-5 w-5 rounded-full border border-white/10 bg-[#07080c]"></span>
                  <span class="absolute -right-2.5 -top-2.5 h-5 w-5 rounded-full border border-white/10 bg-[#07080c]"></span>

                  <div class="flex flex-wrap gap-1.5">
                    @for (asiento of reserva.asientos; track asiento.asientoId) {
                      <span class="rounded-md border border-white/15 bg-charcoal px-2.5 py-1 font-mono text-xs font-semibold text-zinc-100">
                        {{ asiento.codigo }}
                      </span>
                    }
                  </div>

                  <div class="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      (click)="abrirModalTicket(reserva)"
                      class="rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-white/20"
                    >
                      Ver / Imprimir e-Ticket
                    </button>

                    @if (reserva.estado === 'CONFIRMADA') {
                      <button
                        type="button"
                        (click)="abrirModalCalificacion(reserva)"
                        class="rounded-xl border border-amber-gold/40 bg-amber-gold/10 px-3.5 py-2 text-xs font-semibold text-amber-gold transition hover:bg-amber-gold/20"
                      >
                        Calificar función
                      </button>

                      @if (confirmandoCancelacionId() === reserva.id) {
                        <button
                          type="button"
                          (click)="cancelarReserva(reserva.id)"
                          [disabled]="procesandoCancelacion()"
                          class="btn-crimson py-2 text-xs"
                        >
                          {{ procesandoCancelacion() ? 'Cancelando...' : 'Confirmar cancelación' }}
                        </button>
                        <button
                          type="button"
                          (click)="confirmandoCancelacionId.set(null)"
                          class="rounded-xl border border-white/15 px-3 py-2 text-xs text-zinc-200 hover:bg-white/5"
                        >
                          No
                        </button>
                      } @else {
                        <button
                          type="button"
                          (click)="confirmandoCancelacionId.set(reserva.id)"
                          class="rounded-xl border border-crimson/35 px-3 py-2 text-xs font-medium text-red-300 transition hover:bg-crimson/15 hover:text-white"
                        >
                          Cancelar reserva
                        </button>
                      }
                    }
                  </div>
                </div>
              </article>
            }
          </div>
        }
      }

      @if (seccionActiva() === 'CLUB') {
        <section class="space-y-6">
          <div class="glass-card rounded-3xl border border-amber-gold/30 p-7">
            <div class="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span class="text-xs font-bold uppercase tracking-widest text-amber-gold">
                  Tu membresía actual
                </span>
                <h2 class="mt-1 font-display text-2xl font-extrabold text-white">
                  TicketFast {{ experienciaService.membresiaActiva().plan }}
                </h2>
                <p class="mt-1 text-xs text-zinc-300">
                  Ciclo {{ experienciaService.membresiaActiva().ciclo }} · Descuento en dulcería:
                  <strong class="text-emerald-400">
                    {{ experienciaService.descuentoDulceria() * 100 }}%
                  </strong>
                </p>
              </div>
              <span class="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-1 text-xs font-bold text-emerald-300">
                Activa
              </span>
            </div>
          </div>

          <div class="grid gap-5 md:grid-cols-3">
            @for (plan of planesClub; track plan.id) {
              <article
                class="glass-card flex flex-col justify-between rounded-2xl p-6"
                [class]="
                  experienciaService.membresiaActiva().plan === plan.id
                    ? 'border border-amber-gold/50'
                    : 'border border-white/[0.08]'
                "
              >
                <div>
                  <h3 class="font-display text-lg font-bold text-white">{{ plan.nombre }}</h3>
                  <p class="mt-1 font-mono text-2xl font-black text-amber-gold">{{ plan.precio }}</p>
                  <ul class="mt-4 space-y-1.5 text-xs text-zinc-300">
                    @for (b of plan.beneficios; track b) {
                      <li>✓ {{ b }}</li>
                    }
                  </ul>
                </div>

                <button
                  type="button"
                  (click)="cambiarPlan(plan.id)"
                  [disabled]="experienciaService.membresiaActiva().plan === plan.id"
                  class="mt-6 w-full rounded-xl py-2.5 text-xs font-bold transition"
                  [class]="
                    experienciaService.membresiaActiva().plan === plan.id
                      ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 cursor-default'
                      : 'btn-crimson'
                  "
                >
                  {{
                    experienciaService.membresiaActiva().plan === plan.id
                      ? 'Plan activo'
                      : 'Cambiar a ' + plan.id
                  }}
                </button>
              </article>
            }
          </div>
        </section>
      }

      @if (seccionActiva() === 'ALERTAS') {
        <section class="grid gap-8 lg:grid-cols-2">
          <div class="glass-card rounded-2xl p-6">
            <h2 class="font-display text-xl font-bold text-white">Alertas de Preventa</h2>
            <p class="mt-1 text-xs text-zinc-300">
              Estrenos próximos marcados para avisarte cuando se habilite la venta.
            </p>

            @if (experienciaService.alertasPreventa().length === 0) {
              <p class="mt-6 rounded-xl border border-dashed border-white/10 p-6 text-center text-xs text-zinc-400">
                Aún no tienes alertas activadas. Actívalas desde la sección Próximos Estrenos en Inicio.
              </p>
            } @else {
              <div class="mt-5 space-y-3">
                @for (a of experienciaService.alertasPreventa(); track a.id) {
                  <div class="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#07080c]/60 p-4">
                    <div>
                      <p class="font-display text-sm font-bold text-white">{{ a.titulo }}</p>
                      <p class="font-mono text-[11px] text-amber-gold">
                        {{ a.fecha }} · {{ a.formatos.join(', ') }}
                      </p>
                    </div>
                    <button
                      type="button"
                      (click)="experienciaService.quitarAlerta(a.id)"
                      class="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-zinc-300 hover:border-crimson/50 hover:text-white"
                    >
                      Quitar
                    </button>
                  </div>
                }
              </div>
            }
          </div>

          <div class="glass-card rounded-2xl p-6">
            <h2 class="font-display text-xl font-bold text-white">Eventos Corporativos</h2>
            <p class="mt-1 text-xs text-zinc-300">
              Solicitudes enviadas para funciones privadas y salas corporativas.
            </p>

            @if (experienciaService.solicitudesEventos().length === 0) {
              <p class="mt-6 rounded-xl border border-dashed border-white/10 p-6 text-center text-xs text-zinc-400">
                No has enviado cotizaciones de eventos todavía.
              </p>
            } @else {
              <div class="mt-5 space-y-3">
                @for (ev of experienciaService.solicitudesEventos(); track ev.codigo) {
                  <div class="rounded-xl border border-white/10 bg-[#07080c]/60 p-4">
                    <div class="flex items-center justify-between">
                      <span class="font-mono text-xs font-extrabold text-amber-gold">{{ ev.codigo }}</span>
                      <span class="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                        En revisión
                      </span>
                    </div>
                    <p class="mt-1 text-sm font-bold text-white">{{ ev.empresa }}</p>
                    <p class="mt-0.5 text-xs text-zinc-300">
                      {{ ev.tipoEvento }} · Sede {{ ev.sede }}
                    </p>
                  </div>
                }
              </div>
            }
          </div>
        </section>
      }
    </div>

    @if (reservaTicket(); as ticket) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
        <div class="eticket-print glass-card w-full max-w-xl overflow-hidden rounded-3xl border border-amber-gold/35">
          <div class="border-b border-white/10 bg-gradient-to-r from-zinc-900 via-crimson/20 to-amber-gold/15 px-6 py-5">
            <div class="flex items-center justify-between gap-3">
              <div>
                <span class="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-gold">
                  TicketFast · e-Ticket Digital
                </span>
                <h3 class="mt-1 font-display text-xl font-extrabold text-white">
                  {{ ticket.peliculaTitulo }}
                </h3>
              </div>
              <div class="text-right">
                <p class="text-[10px] uppercase tracking-wider text-zinc-300">Código</p>
                <div class="mt-0.5 flex items-center justify-end gap-2">
                  <p class="font-mono text-lg font-black text-amber-gold">{{ ticket.codigoReserva }}</p>
                  <button
                    type="button"
                    (click)="copiarCodigo(ticket.codigoReserva)"
                    class="no-print rounded-md border border-white/15 bg-white/[0.06] px-2 py-0.5 text-[10px] font-semibold text-zinc-200 transition hover:bg-white/15"
                  >
                    {{ codigoCopiado() ? '¡Copiado!' : 'Copiar código' }}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="grid gap-5 p-6 sm:grid-cols-[1fr_165px] sm:items-center">
            <div class="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p class="text-[11px] text-zinc-400">Sala</p>
                <p class="font-semibold text-zinc-100">{{ ticket.salaNombre }}</p>
              </div>
              <div>
                <p class="text-[11px] text-zinc-400">Formato</p>
                <p class="font-semibold text-zinc-100">{{ ticket.formato }} · {{ ticket.idioma }}</p>
              </div>
              <div>
                <p class="text-[11px] text-zinc-400">Fecha y hora</p>
                <p class="font-mono text-xs font-semibold tabular-nums text-zinc-100">
                  {{ ticket.fechaHoraFuncion | date: 'EEE d MMM, HH:mm' }}
                </p>
              </div>
              <div>
                <p class="text-[11px] text-zinc-400">Pago ({{ formatearMetodoPago(ticket.metodoPago) }})</p>
                <p class="font-mono text-sm font-extrabold tabular-nums text-amber-gold">
                  {{ ticket.total | currency: 'PEN' : 'S/ ' : '1.2-2' }}
                </p>
              </div>
              <div class="col-span-2">
                <p class="mb-1 text-[11px] text-zinc-400">Butacas</p>
                <div class="flex flex-wrap gap-1.5">
                  @for (a of ticket.asientos; track a.asientoId) {
                    <span class="rounded-md border border-crimson/45 bg-crimson/15 px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                      {{ a.codigo }}
                    </span>
                  }
                </div>
              </div>

              @if (experienciaService.obtenerVale(ticket.codigoReserva); as vale) {
                <div class="col-span-2 rounded-xl border border-amber-gold/30 bg-amber-gold/10 p-2.5 text-xs">
                  <div class="flex justify-between font-bold text-amber-gold">
                    <span>Vale de Dulcería incluido</span>
                    <span class="font-mono">{{ vale.total | currency: 'PEN' : 'S/ ' : '1.2-2' }}</span>
                  </div>
                  <p class="mt-1 text-[11px] text-zinc-200">
                    @for (c of vale.combos; track c.id; let last = $last) {
                      {{ c.cantidad }}× {{ c.nombre }}{{ last ? '' : ' · ' }}
                    }
                  </p>
                </div>
              }
            </div>

            <div class="flex flex-col items-center justify-center rounded-2xl bg-white p-3">
              <svg viewBox="0 0 21 21" class="h-32 w-32" shape-rendering="crispEdges" aria-label="Código QR">
                <rect width="21" height="21" fill="#ffffff" />
                @for (cell of qrCells(); track cell.key) {
                  <rect [attr.x]="cell.x" [attr.y]="cell.y" width="1" height="1" fill="#09090b" />
                }
              </svg>
              <span class="mt-1.5 font-mono text-[10px] font-bold tracking-widest text-zinc-800">
                {{ ticket.codigoReserva }}
              </span>
            </div>
          </div>

          <div class="no-print flex justify-end gap-2 border-t border-dashed border-white/20 bg-[#07080c]/70 px-6 py-4">
            <button
              type="button"
              (click)="reservaTicket.set(null)"
              class="rounded-xl border border-white/15 px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-white/5"
            >
              Cerrar
            </button>
            <button type="button" (click)="imprimirTicket()" class="btn-gold py-2 text-xs">
              Imprimir / Guardar PDF
            </button>
          </div>
        </div>
      </div>
    }

    @if (reservaACalificar(); as target) {
      <div class="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
        <div class="animate-fade-up glass-card w-full max-w-md rounded-3xl border border-white/15 p-6">
          <div class="flex items-start justify-between gap-3">
            <div>
              <span class="text-[11px] font-bold uppercase tracking-widest text-amber-gold">
                Calificar Experiencia (0 - 20)
              </span>
              <h3 class="mt-1 font-display text-lg font-bold text-white">{{ target.peliculaTitulo }}</h3>
              <p class="text-xs text-zinc-300">{{ target.salaNombre }} · {{ target.formato }}</p>
            </div>
            <button
              type="button"
              (click)="cerrarModalCalificacion()"
              class="rounded-lg p-1.5 text-zinc-300 transition hover:bg-white/10 hover:text-white"
            >
              ✕
            </button>
          </div>

          <div class="mt-5 space-y-4">
            <div>
              <div class="mb-1 flex justify-between text-xs">
                <label for="notaAudio" class="font-medium text-zinc-200">Audio en sala</label>
                <span class="font-mono font-bold tabular-nums text-amber-gold">
                  {{ notaAudio() | number: '1.1-1' }} / 20
                </span>
              </div>
              <input
                id="notaAudio"
                type="range"
                min="0"
                max="20"
                step="0.5"
                [ngModel]="notaAudio()"
                (ngModelChange)="notaAudio.set(+$event)"
                class="w-full accent-crimson"
              />
            </div>

            <div>
              <div class="mb-1 flex justify-between text-xs">
                <label for="notaProyeccion" class="font-medium text-zinc-200">Proyección e imagen</label>
                <span class="font-mono font-bold tabular-nums text-amber-gold">
                  {{ notaProyeccion() | number: '1.1-1' }} / 20
                </span>
              </div>
              <input
                id="notaProyeccion"
                type="range"
                min="0"
                max="20"
                step="0.5"
                [ngModel]="notaProyeccion()"
                (ngModelChange)="notaProyeccion.set(+$event)"
                class="w-full accent-crimson"
              />
            </div>

            <div>
              <div class="mb-1 flex justify-between text-xs">
                <label for="notaAtencion" class="font-medium text-zinc-200">Atención y comodidad</label>
                <span class="font-mono font-bold tabular-nums text-amber-gold">
                  {{ notaAtencion() | number: '1.1-1' }} / 20
                </span>
              </div>
              <input
                id="notaAtencion"
                type="range"
                min="0"
                max="20"
                step="0.5"
                [ngModel]="notaAtencion()"
                (ngModelChange)="notaAtencion.set(+$event)"
                class="w-full accent-crimson"
              />
            </div>

            <div class="rounded-2xl border border-amber-gold/30 bg-amber-gold/10 p-3.5">
              <div class="flex items-center justify-between">
                <span class="text-xs font-semibold uppercase tracking-wider text-zinc-200">
                  Promedio calculado
                </span>
                <span class="font-mono text-lg font-black tabular-nums text-amber-gold">
                  {{ promedioCalculado() | number: '1.2-2' }} / 20
                </span>
              </div>
              <div class="mt-2 h-2 w-full overflow-hidden rounded-full bg-obsidian/70">
                <div
                  class="h-full rounded-full bg-gradient-to-r from-crimson to-amber-gold transition-all duration-300"
                  [style.width.%]="(promedioCalculado() / 20) * 100"
                ></div>
              </div>
            </div>

            <div>
              <label for="comentario" class="mb-1.5 block text-xs font-medium text-zinc-200">
                Comentario (opcional)
              </label>
              <textarea
                id="comentario"
                rows="3"
                maxlength="500"
                [ngModel]="comentario()"
                (ngModelChange)="comentario.set($event)"
                placeholder="Cuéntanos qué te pareció la sala y la función..."
                class="input-cinema resize-none"
              ></textarea>
            </div>
          </div>

          @if (errorCalificacion()) {
            <div class="mt-4 rounded-lg border border-crimson/40 bg-crimson/10 px-3 py-2 text-xs text-red-200">
              {{ errorCalificacion() }}
            </div>
          }

          <div class="mt-6 flex justify-end gap-2">
            <button
              type="button"
              (click)="cerrarModalCalificacion()"
              class="rounded-xl border border-white/15 px-4 py-2 text-xs font-medium text-zinc-200 hover:bg-white/5"
            >
              Cancelar
            </button>
            <button
              type="button"
              (click)="guardarCalificacion()"
              [disabled]="guardandoCalificacion()"
              class="btn-gold py-2 text-xs"
            >
              {{ guardandoCalificacion() ? 'Guardando...' : 'Guardar calificación' }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class MisReservasComponent implements OnInit {
  private readonly reservaService = inject(ReservaService);
  private readonly carteleraService = inject(CarteleraService);
  readonly experienciaService = inject(ExperienciaService);

  readonly seccionActiva = signal<SeccionMisReservas>('ENTRADAS');
  readonly reservas = signal<ReservaResponse[]>([]);
  readonly cargando = signal(true);
  readonly filtroEstado = signal<string>('TODAS');
  readonly confirmandoCancelacionId = signal<number | null>(null);
  readonly procesandoCancelacion = signal(false);
  readonly mensajeExito = signal<string | null>(null);
  readonly errorAccion = signal<string | null>(null);

  readonly reservaTicket = signal<ReservaResponse | null>(null);
  readonly codigoCopiado = signal(false);

  readonly reservaACalificar = signal<ReservaResponse | null>(null);
  readonly notaAudio = signal(18);
  readonly notaProyeccion = signal(18);
  readonly notaAtencion = signal(18);
  readonly comentario = signal('');
  readonly guardandoCalificacion = signal(false);
  readonly errorCalificacion = signal<string | null>(null);

  readonly planesClub: {
    id: PlanMembresia;
    nombre: string;
    precio: string;
    beneficios: string[];
  }[] = [
    {
      id: 'FREE',
      nombre: 'TicketFast Free',
      precio: 'S/ 0.00',
      beneficios: ['Compras sin comisión', 'e-Ticket QR inmediato'],
    },
    {
      id: 'PLUS',
      nombre: 'TicketFast Plus',
      precio: 'S/ 49.90 / mes',
      beneficios: ['2 entradas mensuales', '15% descuento en dulcería', 'Preventas 24h antes'],
    },
    {
      id: 'BLACK',
      nombre: 'TicketFast Black',
      precio: 'S/ 99.90 / mes',
      beneficios: ['4 entradas en cualquier formato', '25% descuento en dulcería', 'Avant-premières'],
    },
  ];

  readonly conteoTodas = computed(() => this.reservas().length);
  readonly conteoConfirmadas = computed(
    () => this.reservas().filter((r) => r.estado === 'CONFIRMADA').length
  );
  readonly conteoCanceladas = computed(
    () => this.reservas().filter((r) => r.estado === 'CANCELADA').length
  );

  readonly reservasFiltradas = computed(() => {
    const filtro = this.filtroEstado();
    if (filtro === 'TODAS') return this.reservas();
    return this.reservas().filter((r) => r.estado === filtro);
  });

  readonly promedioCalculado = computed(() => {
    const prom = (this.notaAudio() + this.notaProyeccion() + this.notaAtencion()) / 3;
    return Math.round(prom * 100) / 100;
  });

  readonly qrCells = computed(() => {
    const ticket = this.reservaTicket();
    if (!ticket) return [];
    return generarMatrizQr(`${ticket.codigoReserva}|F${ticket.funcionId}`);
  });

  ngOnInit(): void {
    this.cargarReservas();
  }

  cargarReservas(): void {
    this.cargando.set(true);
    this.reservaService.listarMisReservas().subscribe({
      next: (lista) => {
        this.reservas.set(lista);
        this.cargando.set(false);
      },
      error: () => {
        this.errorAccion.set('No se pudieron cargar tus reservas.');
        this.cargando.set(false);
      },
    });
  }

  cambiarPlan(plan: PlanMembresia): void {
    this.experienciaService.activarMembresia(plan, this.experienciaService.membresiaActiva().ciclo);
    this.mensajeExito.set(`Membresía actualizada a TicketFast ${plan}.`);
  }

  abrirModalTicket(reserva: ReservaResponse): void {
    this.reservaTicket.set(reserva);
  }

  copiarCodigo(codigo: string): void {
    void navigator.clipboard?.writeText(codigo);
    this.codigoCopiado.set(true);
    setTimeout(() => this.codigoCopiado.set(false), 2000);
  }

  imprimirTicket(): void {
    window.print();
  }

  cancelarReserva(id: number): void {
    this.procesandoCancelacion.set(true);
    this.errorAccion.set(null);
    this.mensajeExito.set(null);

    this.reservaService.cancelarReserva(id).subscribe({
      next: (actualizada) => {
        this.procesandoCancelacion.set(false);
        this.confirmandoCancelacionId.set(null);
        this.reservas.update((lista) =>
          lista.map((r) => (r.id === actualizada.id ? actualizada : r))
        );
        this.mensajeExito.set(
          `Reserva ${actualizada.codigoReserva} cancelada. Sus asientos fueron liberados.`
        );
      },
      error: (err: HttpErrorResponse) => {
        this.procesandoCancelacion.set(false);
        const apiError = err.error as ApiErrorResponse | undefined;
        this.errorAccion.set(apiError?.message ?? 'No se pudo cancelar la reserva.');
      },
    });
  }

  abrirModalCalificacion(reserva: ReservaResponse): void {
    this.reservaACalificar.set(reserva);
    this.notaAudio.set(18);
    this.notaProyeccion.set(18);
    this.notaAtencion.set(18);
    this.comentario.set('');
    this.errorCalificacion.set(null);
  }

  cerrarModalCalificacion(): void {
    this.reservaACalificar.set(null);
  }

  formatearMetodoPago(metodo: string): string {
    if (metodo === 'YAPE_PLIN') return 'Yape / Plin';
    if (metodo === 'TARJETA') return 'Tarjeta';
    return metodo;
  }

  guardarCalificacion(): void {
    const target = this.reservaACalificar();
    if (!target || this.guardandoCalificacion()) return;

    this.guardandoCalificacion.set(true);
    this.errorCalificacion.set(null);

    this.carteleraService
      .registrarCalificacion({
        funcionId: target.funcionId,
        notaAudio: this.notaAudio(),
        notaProyeccion: this.notaProyeccion(),
        notaAtencion: this.notaAtencion(),
        comentario: this.comentario().trim() || undefined,
      })
      .subscribe({
        next: (res) => {
          this.guardandoCalificacion.set(false);
          this.reservaACalificar.set(null);
          this.mensajeExito.set(
            `Calificación guardada para ${target.peliculaTitulo} (promedio: ${res.promedio.toFixed(2)} / 20).`
          );
        },
        error: (err: HttpErrorResponse) => {
          this.guardandoCalificacion.set(false);
          const apiError = err.error as ApiErrorResponse | undefined;
          this.errorCalificacion.set(
            apiError?.message ?? 'No se pudo registrar la calificación.'
          );
        },
      });
  }
}

function generarMatrizQr(seedText: string): { key: string; x: number; y: number }[] {
  const size = 21;
  const grid: boolean[][] = Array.from({ length: size }, () => Array<boolean>(size).fill(false));

  const drawFinder = (ox: number, oy: number): void => {
    for (let y = 0; y < 7; y++) {
      for (let x = 0; x < 7; x++) {
        const isBorder = x === 0 || x === 6 || y === 0 || y === 6;
        const isCenter = x >= 2 && x <= 4 && y >= 2 && y <= 4;
        grid[oy + y][ox + x] = isBorder || isCenter;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(size - 7, 0);
  drawFinder(0, size - 7);

  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const inTopLeft = x < 8 && y < 8;
      const inTopRight = x >= size - 8 && y < 8;
      const inBottomLeft = x < 8 && y >= size - 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      hash ^= (x + 1) * 31 + (y + 1) * 17;
      hash = Math.imul(hash, 16777619);
      grid[y][x] = (hash & 1) === 1;
    }
  }

  const cells: { key: string; x: number; y: number }[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (grid[y][x]) {
        cells.push({ key: `${x}-${y}`, x, y });
      }
    }
  }
  return cells;
}
