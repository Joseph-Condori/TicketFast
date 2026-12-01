import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  computed,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  signal,
  viewChildren,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  ApiErrorResponse,
  AsientoMapaDto,
  MapaAsientosFuncionDto,
  ReservaResponse,
} from '../../core/models/ticketfast.models';
import { CarteleraService } from '../../core/services/cartelera.service';
import {
  CATALOGO_DULCERIA,
  CATEGORIAS_DULCERIA,
  CategoriaDulceria,
  ExperienciaService,
  ProductoDulceria,
  ValeDulceria,
} from '../../core/services/experiencia.service';
import { ReservaService } from '../../core/services/reserva.service';

interface FilaAsientos {
  fila: string;
  asientos: AsientoMapaDto[];
}

type MetodoPagoSimulado = 'TARJETA' | 'YAPE_PLIN';
type BilleteraMovil = 'YAPE' | 'PLIN';
type PasoCheckout = 'BUTACAS' | 'DULCERIA' | 'PAGO' | 'TICKET';
type FiltroDulceriaCheckout = 'Todos' | CategoriaDulceria;

const TIEMPO_RETENCION_SEG = 300;

@Component({
  selector: 'app-mapa-butacas',
  standalone: true,
  imports: [FormsModule, RouterLink, CurrencyPipe, DatePipe],
  template: `
    <div class="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
      <div class="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <a
          routerLink="/cartelera"
          class="inline-flex items-center gap-2 text-sm font-medium text-zinc-300 transition hover:text-white"
        >
          <span>←</span>
          <span>Volver a cartelera</span>
        </a>

        @if (!reservaConfirmada() && mapaData()) {
          <div class="flex flex-wrap items-center gap-3">
            @if (seleccionados().length > 0) {
              <div
                class="flex items-center gap-2 rounded-xl border px-3.5 py-1.5 font-mono text-xs font-bold tabular-nums"
                [class]="
                  segundosRestantes() <= 60
                    ? 'border-amber-gold/50 bg-amber-gold/15 text-amber-gold'
                    : 'border-white/15 bg-white/[0.04] text-zinc-200'
                "
              >
                <span
                  class="h-2 w-2 rounded-full"
                  [class]="segundosRestantes() <= 60 ? 'animate-pulse bg-amber-gold' : 'bg-emerald-400'"
                ></span>
                <span>Butacas reservadas temporalmente: {{ tiempoFormateado() }}</span>
              </div>
            }

            <button
              type="button"
              (click)="cargarMapa(true)"
              [disabled]="refrescando()"
              class="rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-zinc-200 transition hover:border-amber-gold/50 hover:text-amber-gold disabled:opacity-50"
            >
              {{ refrescando() ? 'Actualizando...' : 'Actualizar disponibilidad' }}
            </button>
          </div>
        }
      </div>

      @if (!cargando() && !errorCarga() && (mapaData() || reservaConfirmada())) {
        <nav aria-label="Progreso de reserva" class="no-print glass-panel mb-8 rounded-2xl px-4 py-3.5 sm:px-6">
          <ol class="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
            <li>
              <button
                type="button"
                (click)="irAPaso('BUTACAS')"
                [disabled]="!!reservaConfirmada() || pasoActual() === 'BUTACAS'"
                class="flex w-full items-center gap-2.5 text-left transition disabled:cursor-default"
                [class]="!reservaConfirmada() && indicePasoActual() > 1 ? 'hover:opacity-85 cursor-pointer' : ''"
              >
                <span
                  class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold"
                  [class]="
                    indicePasoActual() > 1
                      ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                      : 'bg-crimson text-white shadow-crimson-glow'
                  "
                >
                  {{ indicePasoActual() > 1 ? '✓' : '1' }}
                </span>
                <span class="font-semibold" [class]="indicePasoActual() >= 1 ? 'text-white' : 'text-zinc-400'">
                  1. Butacas
                </span>
              </button>
            </li>

            <li>
              <button
                type="button"
                (click)="irAPaso('DULCERIA')"
                [disabled]="!!reservaConfirmada() || indicePasoActual() <= 2"
                class="flex w-full items-center gap-2.5 text-left transition disabled:cursor-default sm:justify-center"
                [class]="!reservaConfirmada() && indicePasoActual() > 2 ? 'hover:opacity-85 cursor-pointer' : ''"
              >
                <span
                  class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold"
                  [class]="
                    indicePasoActual() > 2
                      ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                      : pasoActual() === 'DULCERIA'
                        ? 'bg-crimson text-white shadow-crimson-glow'
                        : 'border border-white/15 bg-charcoal text-zinc-400'
                  "
                >
                  {{ indicePasoActual() > 2 ? '✓' : '2' }}
                </span>
                <span class="font-semibold" [class]="indicePasoActual() >= 2 ? 'text-white' : 'text-zinc-400'">
                  2. Dulcería
                </span>
              </button>
            </li>

            <li>
              <button
                type="button"
                (click)="irAPaso('PAGO')"
                [disabled]="!!reservaConfirmada() || indicePasoActual() <= 3"
                class="flex w-full items-center gap-2.5 text-left transition disabled:cursor-default sm:justify-center"
                [class]="!reservaConfirmada() && indicePasoActual() > 3 ? 'hover:opacity-85 cursor-pointer' : ''"
              >
                <span
                  class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold"
                  [class]="
                    indicePasoActual() > 3
                      ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                      : pasoActual() === 'PAGO'
                        ? 'bg-crimson text-white shadow-crimson-glow'
                        : 'border border-white/15 bg-charcoal text-zinc-400'
                  "
                >
                  {{ indicePasoActual() > 3 ? '✓' : '3' }}
                </span>
                <span class="font-semibold" [class]="indicePasoActual() >= 3 ? 'text-white' : 'text-zinc-400'">
                  3. Pago
                </span>
              </button>
            </li>

            <li class="flex items-center gap-2.5 sm:justify-end">
              <span
                class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold"
                [class]="
                  pasoActual() === 'TICKET'
                    ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                    : 'border border-white/15 bg-charcoal text-zinc-400'
                "
              >
                {{ pasoActual() === 'TICKET' ? '✓' : '4' }}
              </span>
              <span class="font-semibold" [class]="pasoActual() === 'TICKET' ? 'text-amber-gold' : 'text-zinc-400'">
                4. e-Ticket QR
              </span>
            </li>
          </ol>
        </nav>
      }

      @if (cargando()) {
        <div class="glass-card flex min-h-[380px] items-center justify-center rounded-3xl">
          <div class="flex flex-col items-center gap-3 text-zinc-300">
            <div class="h-9 w-9 animate-spin rounded-full border-2 border-crimson border-t-transparent"></div>
            <p class="text-sm">Cargando sala y disponibilidad...</p>
          </div>
        </div>
      } @else if (errorCarga()) {
        <div class="glass-card rounded-2xl border border-crimson/40 p-8 text-center">
          <p class="text-base font-semibold text-red-300">{{ errorCarga() }}</p>
          <button type="button" (click)="cargarMapa(false)" class="btn-crimson mt-4">
            Reintentar
          </button>
        </div>
      } @else if (reservaConfirmada(); as ticket) {
        <section class="animate-fade-up mx-auto max-w-2xl">
          <div class="eticket-print glass-card overflow-hidden rounded-3xl border border-amber-gold/35">
            <div class="border-b border-white/10 bg-gradient-to-r from-zinc-900 via-crimson/20 to-amber-gold/15 px-6 py-6 sm:px-8">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span class="inline-block rounded-full border border-emerald-500/35 bg-emerald-500/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-300">
                    TicketFast · Reserva Confirmada
                  </span>
                  <h1 class="mt-2 font-display text-2xl font-extrabold text-white">
                    TicketFast · e-Ticket Digital
                  </h1>
                  <p class="mt-1 font-mono text-[11px] text-zinc-300">
                    N° Op. {{ numeroOperacion() }} · Emitido {{ ticket.fechaReserva | date: 'dd/MM/yyyy HH:mm' }}
                  </p>
                </div>
                <div class="text-right">
                  <p class="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-300">
                    Código de reserva
                  </p>
                  <div class="mt-1 flex items-center justify-end gap-2">
                    <p class="font-mono text-xl font-black tracking-wider text-amber-gold">
                      {{ ticket.codigoReserva }}
                    </p>
                    <button
                      type="button"
                      (click)="copiarCodigo(ticket.codigoReserva)"
                      class="no-print rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[11px] font-semibold text-zinc-200 transition hover:bg-white/15"
                    >
                      {{ codigoCopiado() ? '¡Copiado!' : 'Copiar código' }}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div class="grid gap-6 p-6 sm:grid-cols-[1fr_186px] sm:items-center sm:p-8">
              <div class="space-y-4">
                <div>
                  <p class="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-400">Película</p>
                  <p class="mt-0.5 font-display text-2xl font-bold text-white">{{ ticket.peliculaTitulo }}</p>
                </div>

                <div class="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p class="text-[11px] text-zinc-400">Sala</p>
                    <p class="font-semibold text-zinc-100">{{ ticket.salaNombre }}</p>
                  </div>
                  <div>
                    <p class="text-[11px] text-zinc-400">Formato / Idioma</p>
                    <p class="font-semibold text-zinc-100">{{ ticket.formato }} · {{ ticket.idioma }}</p>
                  </div>
                  <div>
                    <p class="text-[11px] text-zinc-400">Fecha y hora</p>
                    <p class="font-mono text-xs font-semibold tabular-nums text-zinc-100">
                      {{ ticket.fechaHoraFuncion | date: 'EEE d MMM, HH:mm' }}
                    </p>
                  </div>
                  <div>
                    <p class="text-[11px] text-zinc-400">{{ detallePagoEnmascarado() }}</p>
                    <p class="font-mono text-base font-extrabold tabular-nums text-amber-gold">
                      {{ (ticket.total + (valeConfirmado()?.total ?? 0)) | currency: 'PEN' : 'S/ ' : '1.2-2' }}
                    </p>
                  </div>
                </div>

                <div>
                  <p class="mb-2 text-[11px] text-zinc-400">Butacas asignadas</p>
                  <div class="flex flex-wrap gap-2">
                    @for (a of ticket.asientos; track a.asientoId) {
                      <span class="rounded-lg border border-crimson/45 bg-crimson/15 px-3 py-1 font-mono text-xs font-bold text-white">
                        {{ a.codigo }}
                      </span>
                    }
                  </div>
                </div>

                @if (valeConfirmado(); as vale) {
                  <div class="rounded-xl border border-amber-gold/30 bg-amber-gold/10 p-3 text-xs">
                    <div class="flex items-center justify-between font-bold text-amber-gold">
                      <span>Vale de Dulcería incluido</span>
                      <span class="font-mono">{{ vale.total | currency: 'PEN' : 'S/ ' : '1.2-2' }}</span>
                    </div>
                    <ul class="mt-1.5 space-y-0.5 text-[11px] text-zinc-200">
                      @for (c of vale.combos; track c.id) {
                        <li>{{ c.cantidad }}× {{ c.nombre }}</li>
                      }
                    </ul>
                  </div>
                }
              </div>

              <div class="relative flex flex-col items-center justify-center rounded-2xl border border-white/20 bg-white p-3.5 shadow-lg">
                <span class="absolute left-2 top-2 h-2.5 w-2.5 rounded-tl border-l-2 border-t-2 border-zinc-400"></span>
                <span class="absolute right-2 top-2 h-2.5 w-2.5 rounded-tr border-r-2 border-t-2 border-zinc-400"></span>
                <span class="absolute bottom-2 left-2 h-2.5 w-2.5 rounded-bl border-b-2 border-l-2 border-zinc-400"></span>
                <span class="absolute bottom-2 right-2 h-2.5 w-2.5 rounded-br border-b-2 border-r-2 border-zinc-400"></span>

                <svg
                  viewBox="0 0 21 21"
                  class="h-36 w-36"
                  shape-rendering="crispEdges"
                  aria-label="Código QR de reserva"
                >
                  <rect width="21" height="21" fill="#ffffff" />
                  @for (cell of qrCells(); track cell.key) {
                    <rect [attr.x]="cell.x" [attr.y]="cell.y" width="1" height="1" fill="#09090b" />
                  }
                </svg>
                <span class="mt-2 font-mono text-[10px] font-bold tracking-widest text-zinc-800">
                  {{ ticket.codigoReserva }}
                </span>
              </div>
            </div>

            <div class="no-print relative border-t border-dashed border-white/20 bg-[#07080c]/60 px-6 py-4 sm:px-8">
              <span class="absolute -left-3 -top-3 h-6 w-6 rounded-full border border-amber-gold/30 bg-[#07080c]"></span>
              <span class="absolute -right-3 -top-3 h-6 w-6 rounded-full border border-amber-gold/30 bg-[#07080c]"></span>
              <div class="flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  (click)="imprimirTicket()"
                  class="rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-medium text-zinc-200 transition hover:bg-white/10"
                >
                  Imprimir / Guardar PDF
                </button>
                <a
                  routerLink="/cartelera"
                  class="rounded-xl border border-white/15 px-4 py-2 text-sm font-medium text-zinc-200 transition hover:bg-white/5"
                >
                  Seguir explorando
                </a>
                <a routerLink="/mis-reservas" class="btn-gold">
                  Ir a Mis Reservas
                </a>
              </div>
            </div>
          </div>
        </section>
      } @else if (mapaData(); as data) {
        <div class="grid gap-8 lg:grid-cols-[1fr_415px] lg:items-start">
          <!-- COLUMNA PRINCIPAL SEGÚN EL PASO -->
          @if (pasoActual() === 'BUTACAS') {
            <section class="glass-card rounded-3xl p-5 sm:p-8">
              <div class="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <span class="text-xs font-bold uppercase tracking-[0.2em] text-amber-gold">
                    {{ data.sala.nombre }} · {{ data.funcion.formato }}
                  </span>
                  <h1 class="mt-1 font-display text-2xl font-bold text-white">
                    {{ data.funcion.peliculaTitulo }}
                  </h1>
                  <p class="mt-1 font-mono text-xs tabular-nums text-zinc-300">
                    {{ data.funcion.fechaHora | date: 'EEEE d MMM, HH:mm' }} · {{ data.funcion.idioma }}
                  </p>
                </div>
                <div class="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-right">
                  <p class="text-[10px] font-semibold uppercase tracking-wider text-zinc-300">Disponibles</p>
                  <p class="font-mono text-lg font-bold tabular-nums text-white">
                    {{ data.funcion.asientosDisponibles }} / {{ data.funcion.asientosTotales }}
                  </p>
                </div>
              </div>

              <div class="mb-10 flex flex-col items-center">
                <div class="relative w-full max-w-xl">
                  <div class="h-3 w-full rounded-t-[100%] border-t-4 border-amber-gold/90 bg-gradient-to-b from-amber-gold/30 to-transparent shadow-[0_-12px_32px_rgba(245,158,11,0.35)]"></div>
                  <div class="mx-auto -mt-1 h-16 w-11/12 bg-gradient-to-b from-amber-gold/15 via-amber-gold/5 to-transparent blur-xl"></div>
                  <p class="-mt-11 text-center text-[11px] font-bold uppercase tracking-[0.38em] text-zinc-200">
                    Pantalla {{ data.funcion.formato }}
                  </p>
                </div>
              </div>

              @if (avisoMapa()) {
                <div class="mb-5 rounded-xl border border-amber-gold/40 bg-amber-gold/10 px-4 py-3 text-xs font-medium text-amber-gold-soft">
                  {{ avisoMapa() }}
                </div>
              }

              <div class="overflow-x-auto pb-2 pt-2">
                <div class="mx-auto flex min-w-max flex-col gap-3">
                  @for (grupo of filasAgrupadas(); track grupo.fila) {
                    <div class="flex items-center justify-center gap-2.5">
                      <span class="w-6 text-center font-mono text-xs font-bold text-zinc-300">
                        {{ grupo.fila }}
                      </span>

                      <div class="flex gap-1.5 sm:gap-2">
                        @for (asiento of grupo.asientos; track asiento.id) {
                          <button
                            type="button"
                            [disabled]="asiento.estado === 'OCUPADO'"
                            (click)="toggleAsiento(asiento)"
                            [title]="asiento.codigo + ' (' + asiento.tipoAsiento + ') - ' + asiento.estado"
                            [class]="obtenerClaseAsiento(asiento, data.sala.columnas)"
                          >
                            <span
                              class="pointer-events-none absolute -top-1 left-1.5 right-1.5 h-1 rounded-t-sm"
                              [class]="obtenerClaseRespaldo(asiento)"
                            ></span>
                            @if (asiento.estado === 'OCUPADO') {
                              <span class="relative flex items-center justify-center">
                                <span class="line-through decoration-zinc-300/80">{{ asiento.numero }}</span>
                                <span class="absolute -right-1.5 -top-1.5 text-[9px] font-black text-zinc-300">×</span>
                              </span>
                            } @else {
                              {{ asiento.numero }}
                            }
                          </button>
                        }
                      </div>

                      <span class="w-6 text-center font-mono text-xs font-bold text-zinc-300">
                        {{ grupo.fila }}
                      </span>
                    </div>
                  }
                </div>
              </div>

              <div class="mt-8 flex flex-wrap items-center justify-center gap-6 border-t border-white/10 pt-5 text-xs text-zinc-200">
                <div class="flex items-center gap-2">
                  <span class="relative flex h-4 w-4 items-center justify-center rounded-b rounded-t-sm border border-white/20 bg-charcoal">
                    <span class="absolute -top-0.5 left-0.5 right-0.5 h-0.5 rounded-t-sm bg-white/20"></span>
                  </span>
                  <span>Disponible</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="relative flex h-4 w-4 items-center justify-center rounded-b rounded-t-sm border border-amber-gold/50 bg-amber-gold/15">
                    <span class="absolute -top-0.5 left-0.5 right-0.5 h-0.5 rounded-t-sm bg-amber-gold/60"></span>
                  </span>
                  <span>VIP / Preferente</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="relative flex h-4 w-4 items-center justify-center rounded-b rounded-t-sm bg-crimson shadow-crimson-glow">
                    <span class="absolute -top-0.5 left-0.5 right-0.5 h-0.5 rounded-t-sm bg-red-300/80"></span>
                  </span>
                  <span>Seleccionado</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="relative flex h-4 w-4 items-center justify-center rounded-b rounded-t-sm border border-zinc-500/45 bg-zinc-700/80 text-[9px] font-bold text-zinc-300">
                    <span class="absolute -top-0.5 left-0.5 right-0.5 h-0.5 rounded-t-sm bg-zinc-500/50"></span>
                    ×
                  </span>
                  <span>Ocupado</span>
                </div>
              </div>
            </section>
          } @else if (pasoActual() === 'DULCERIA') {
            <section class="glass-card rounded-3xl p-5 sm:p-8">
              <div class="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <span class="text-xs font-bold uppercase tracking-[0.2em] text-amber-gold">
                    Paso 2 · Confitería Online
                  </span>
                  <h1 class="mt-1 font-display text-2xl font-bold text-white">
                    ¿Acompañas tu función con dulcería?
                  </h1>
                  <p class="mt-1 text-xs text-zinc-300">
                    Agrega combos, popcorn, bebidas o snacks calientes y recógelos sin fila con tu e-Ticket QR.
                  </p>
                </div>

                @if (experienciaService.membresiaActiva().plan !== 'FREE') {
                  <span class="rounded-full border border-amber-gold/45 bg-amber-gold/15 px-3 py-1 font-mono text-[11px] font-bold text-amber-gold">
                    Club {{ experienciaService.membresiaActiva().plan }} (-{{ experienciaService.descuentoDulceria() * 100 }}%)
                  </span>
                }
              </div>

              <div class="mt-5 flex flex-wrap gap-1.5 rounded-2xl border border-white/10 bg-white/[0.03] p-1.5">
                @for (cat of categoriasDulceriaTabs; track cat) {
                  <button
                    type="button"
                    (click)="categoriaDulceriaCheckout.set(cat)"
                    class="rounded-xl px-3 py-1.5 text-xs font-bold transition"
                    [class]="
                      categoriaDulceriaCheckout() === cat
                        ? 'bg-crimson text-white shadow-crimson-glow'
                        : 'text-zinc-300 hover:bg-white/5 hover:text-white'
                    "
                  >
                    {{ cat }}
                  </button>
                }
              </div>

              <div class="mt-6 grid gap-4 sm:grid-cols-2">
                @for (item of productosDulceriaFiltrados(); track item.id) {
                  <article class="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-obsidian/65 p-4 transition hover:border-amber-gold/35">
                    <div>
                      <div class="flex items-start justify-between gap-2">
                        <span class="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-zinc-300">
                          {{ item.categoria }}
                        </span>
                        <div class="flex flex-wrap gap-1">
                          @if (item.badge) {
                            <span class="rounded-full border border-crimson/40 bg-crimson/20 px-2 py-0.5 font-mono text-[10px] font-bold text-red-200">
                              {{ item.badge }}
                            </span>
                          }
                          @if (item.ahorro) {
                            <span class="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                              Ahorra S/ {{ item.ahorro.toFixed(2) }}
                            </span>
                          }
                        </div>
                      </div>

                      <h3 class="mt-3 font-display text-base font-bold text-white">{{ item.nombre }}</h3>
                      <p class="mt-1 text-xs leading-relaxed text-zinc-400">{{ item.descripcion }}</p>
                      <p class="mt-2 text-[11px] text-zinc-300">{{ item.incluye.join(' · ') }}</p>
                    </div>

                    <div class="mt-4 flex items-center justify-between gap-3 border-t border-white/10 pt-3">
                      <span class="font-mono text-lg font-black tabular-nums text-amber-gold">
                        {{ item.precio | currency: 'PEN' : 'S/ ' : '1.2-2' }}
                      </span>

                      @if (experienciaService.cantidadDeCombo(item.id) === 0) {
                        <button
                          type="button"
                          (click)="experienciaService.agregarProducto(item)"
                          class="rounded-xl border border-crimson/50 bg-crimson/20 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-crimson"
                        >
                          + Agregar
                        </button>
                      } @else {
                        <div class="inline-flex items-center gap-2 rounded-xl border border-amber-gold/45 bg-amber-gold/15 px-2 py-1">
                          <button
                            type="button"
                            (click)="experienciaService.decrementar(item.id)"
                            class="flex h-6 w-6 items-center justify-center rounded-lg bg-charcoal font-mono text-xs font-bold text-white hover:bg-crimson"
                          >
                            −
                          </button>
                          <span class="w-4 text-center font-mono text-xs font-black text-amber-gold">
                            {{ experienciaService.cantidadDeCombo(item.id) }}
                          </span>
                          <button
                            type="button"
                            (click)="experienciaService.incrementar(item.id)"
                            class="flex h-6 w-6 items-center justify-center rounded-lg bg-charcoal font-mono text-xs font-bold text-white hover:bg-crimson"
                          >
                            +
                          </button>
                        </div>
                      }
                    </div>
                  </article>
                }
              </div>
            </section>
          } @else if (pasoActual() === 'PAGO') {
            <section class="glass-card rounded-3xl p-5 sm:p-8">
              <div class="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
                <div>
                  <span class="text-xs font-bold uppercase tracking-[0.2em] text-amber-gold">
                    Paso 3 · Pasarela Segura
                  </span>
                  <h1 class="mt-1 font-display text-2xl font-bold text-white">
                    Completa tu pago
                  </h1>
                  <p class="mt-1 text-xs text-zinc-300">
                    Elige tarjeta bancaria o billetera digital Yape / Plin para emitir tu e-Ticket QR.
                  </p>
                </div>
                <button
                  type="button"
                  (click)="metodoPago() === 'TARJETA' ? usarTarjetaPrueba() : completarYapeDemo()"
                  class="rounded-xl border border-amber-gold/40 bg-amber-gold/10 px-3.5 py-2 text-xs font-bold text-amber-gold transition hover:bg-amber-gold hover:text-obsidian"
                >
                  {{ metodoPago() === 'TARJETA' ? 'Usar tarjeta de prueba' : 'Completar datos demo' }}
                </button>
              </div>

              <div class="mt-6 space-y-5">
                <div class="grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-obsidian/70 p-1.5">
                  <button
                    type="button"
                    (click)="cambiarMetodoPago('TARJETA')"
                    [class]="
                      metodoPago() === 'TARJETA'
                        ? 'rounded-xl bg-crimson px-4 py-2.5 text-xs font-bold text-white shadow-crimson-glow transition'
                        : 'rounded-xl px-4 py-2.5 text-xs font-medium text-zinc-300 transition hover:text-white'
                    "
                  >
                    Tarjeta de Crédito / Débito
                  </button>
                  <button
                    type="button"
                    (click)="cambiarMetodoPago('YAPE_PLIN')"
                    [class]="
                      metodoPago() === 'YAPE_PLIN'
                        ? 'rounded-xl bg-amber-gold px-4 py-2.5 text-xs font-bold text-obsidian shadow-gold-glow transition'
                        : 'rounded-xl px-4 py-2.5 text-xs font-medium text-zinc-300 transition hover:text-white'
                    "
                  >
                    Yape / Plin
                  </button>
                </div>

                @if (metodoPago() === 'TARJETA') {
                  <div class="mx-auto h-48 w-full max-w-sm" [style.perspective]="'1000px'">
                    <div
                      class="relative h-full w-full transition-transform duration-500"
                      [style.transform-style]="'preserve-3d'"
                      [style.transform]="cvvEnfocado() ? 'rotateY(180deg)' : 'rotateY(0deg)'"
                    >
                      <div
                        class="absolute inset-0 flex flex-col justify-between rounded-2xl border border-white/15 bg-gradient-to-br p-5 shadow-xl"
                        [class]="claseGradienteTarjeta()"
                        [style.backface-visibility]="'hidden'"
                      >
                        <div class="flex items-center justify-between">
                          <div class="flex items-center gap-2">
                            <svg class="h-6 w-8" viewBox="0 0 36 26" fill="none">
                              <rect width="36" height="26" rx="4" fill="#f59e0b" fill-opacity="0.85" />
                              <path d="M12 0v26M24 0v26M0 13h36" stroke="#78350f" stroke-width="1.2" />
                            </svg>
                            <svg class="h-4 w-4 text-zinc-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                              <path stroke-linecap="round" stroke-linejoin="round" d="M8.5 16.5a5 5 0 010-9m3.5 11.5a8.5 8.5 0 010-14m3.5 16.5a12 12 0 010-19" />
                            </svg>
                          </div>
                          <span class="font-mono text-xs font-black tracking-widest text-amber-gold">
                            {{ marcaTarjeta() }}
                          </span>
                        </div>

                        <p class="font-mono text-lg font-bold tracking-[0.18em] text-white">
                          {{ numeroTarjetaVisual() }}
                        </p>

                        <div class="flex items-end justify-between gap-2 text-xs text-zinc-200">
                          <div class="min-w-0">
                            <p class="text-[9px] uppercase tracking-wider text-zinc-400">Titular</p>
                            <p class="truncate font-semibold uppercase">
                              {{ tarjetaTitular().trim() || 'NOMBRE DEL TITULAR' }}
                            </p>
                          </div>
                          <div class="text-right">
                            <p class="text-[9px] uppercase tracking-wider text-zinc-400">Vence</p>
                            <p class="font-mono font-bold">{{ tarjetaExp() || 'MM/AA' }}</p>
                          </div>
                        </div>
                      </div>

                      <div
                        class="absolute inset-0 flex flex-col justify-between rounded-2xl border border-white/15 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black py-5 shadow-xl"
                        [style.backface-visibility]="'hidden'"
                        [style.transform]="'rotateY(180deg)'"
                      >
                        <div class="h-9 w-full bg-black/90"></div>
                        <div class="px-5">
                          <p class="mb-1 text-right text-[9px] font-semibold uppercase tracking-wider text-zinc-400">
                            Código CVV
                          </p>
                          <div class="flex items-center justify-end rounded bg-zinc-200 px-3 py-1.5">
                            <span class="font-mono text-sm font-black tracking-widest text-zinc-900">
                              {{ tarjetaCvv() || '•••' }}
                            </span>
                          </div>
                        </div>
                        <p class="px-5 text-[10px] text-zinc-400">
                          Validación segura en entorno TicketFast Pay.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div class="grid gap-4 text-xs sm:grid-cols-2">
                    <div class="sm:col-span-2">
                      <div class="mb-1 flex items-center justify-between">
                        <label for="cardNumber" class="font-medium text-zinc-200">Número de tarjeta</label>
                        @if (!errorTarjetaNumero()) {
                          <span class="font-bold text-emerald-400">✓</span>
                        }
                      </div>
                      <input
                        id="cardNumber"
                        type="text"
                        inputmode="numeric"
                        maxlength="19"
                        [ngModel]="tarjetaNumero()"
                        (ngModelChange)="onTarjetaNumeroChange($event)"
                        (blur)="tarjetaTocado.set(true)"
                        placeholder="4532 8810 4421 8841"
                        class="input-cinema py-2.5 font-mono text-xs"
                      />
                      @if (tarjetaTocado() && errorTarjetaNumero()) {
                        <p class="mt-1 text-[11px] text-crimson-glow">{{ errorTarjetaNumero() }}</p>
                      }
                    </div>

                    <div class="sm:col-span-2">
                      <div class="mb-1 flex items-center justify-between">
                        <label for="cardHolder" class="font-medium text-zinc-200">Nombre del titular</label>
                        @if (!errorTitular()) {
                          <span class="font-bold text-emerald-400">✓</span>
                        }
                      </div>
                      <input
                        id="cardHolder"
                        type="text"
                        [ngModel]="tarjetaTitular()"
                        (ngModelChange)="tarjetaTitular.set($event)"
                        (blur)="titularTocado.set(true)"
                        placeholder="CARLOS MENDOZA"
                        class="input-cinema py-2.5 text-xs uppercase"
                      />
                      @if (titularTocado() && errorTitular()) {
                        <p class="mt-1 text-[11px] text-crimson-glow">{{ errorTitular() }}</p>
                      }
                    </div>

                    <div>
                      <div class="mb-1 flex items-center justify-between">
                        <label for="cardExp" class="font-medium text-zinc-200">Vencimiento</label>
                        @if (!errorExp()) {
                          <span class="font-bold text-emerald-400">✓</span>
                        }
                      </div>
                      <input
                        id="cardExp"
                        type="text"
                        inputmode="numeric"
                        maxlength="5"
                        [ngModel]="tarjetaExp()"
                        (ngModelChange)="onTarjetaExpChange($event)"
                        (blur)="expTocado.set(true)"
                        placeholder="08/28"
                        class="input-cinema py-2.5 font-mono text-xs"
                      />
                      @if (expTocado() && errorExp()) {
                        <p class="mt-1 text-[11px] text-crimson-glow">{{ errorExp() }}</p>
                      }
                    </div>

                    <div>
                      <div class="mb-1 flex items-center justify-between">
                        <label for="cardCvv" class="font-medium text-zinc-200">CVV</label>
                        @if (!errorCvv()) {
                          <span class="font-bold text-emerald-400">✓</span>
                        }
                      </div>
                      <div class="relative">
                        <input
                          id="cardCvv"
                          [type]="mostrarCvv() ? 'text' : 'password'"
                          inputmode="numeric"
                          maxlength="4"
                          [ngModel]="tarjetaCvv()"
                          (ngModelChange)="onTarjetaCvvChange($event)"
                          (focus)="cvvEnfocado.set(true)"
                          (blur)="cvvEnfocado.set(false); cvvTocado.set(true)"
                          placeholder="•••"
                          class="input-cinema py-2.5 pr-12 font-mono text-xs"
                        />
                        <button
                          type="button"
                          (click)="mostrarCvv.set(!mostrarCvv())"
                          class="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-zinc-400 hover:text-white"
                        >
                          {{ mostrarCvv() ? 'Ocultar' : 'Ver' }}
                        </button>
                      </div>
                      @if (cvvTocado() && errorCvv()) {
                        <p class="mt-1 text-[11px] text-crimson-glow">{{ errorCvv() }}</p>
                      }
                    </div>
                  </div>
                } @else {
                  <div class="grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-charcoal/80 p-1 text-xs">
                    <button
                      type="button"
                      (click)="billeteraMovil.set('YAPE')"
                      [class]="
                        billeteraMovil() === 'YAPE'
                          ? 'rounded-lg bg-purple-600/35 py-2 font-bold text-purple-200 ring-1 ring-purple-400/50'
                          : 'rounded-lg py-2 font-medium text-zinc-300 hover:text-white'
                      "
                    >
                      Yape
                    </button>
                    <button
                      type="button"
                      (click)="billeteraMovil.set('PLIN')"
                      [class]="
                        billeteraMovil() === 'PLIN'
                          ? 'rounded-lg bg-teal-500/25 py-2 font-bold text-teal-200 ring-1 ring-teal-400/50'
                          : 'rounded-lg py-2 font-medium text-zinc-300 hover:text-white'
                      "
                    >
                      Plin
                    </button>
                  </div>

                  <div
                    class="rounded-2xl border p-4"
                    [class]="
                      billeteraMovil() === 'YAPE'
                        ? 'border-purple-500/35 bg-gradient-to-br from-purple-950/45 via-charcoal to-obsidian'
                        : 'border-teal-500/35 bg-gradient-to-br from-teal-950/40 via-charcoal to-obsidian'
                    "
                  >
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-[10px] font-bold uppercase tracking-wider text-zinc-200">
                        TICKETFAST PERÚ S.A.C.
                      </span>
                      <span class="font-mono text-base font-extrabold text-amber-gold">
                        {{ totalCombinado() | currency: 'PEN' : 'S/ ' : '1.2-2' }}
                      </span>
                    </div>

                    <div class="mt-3 flex items-center gap-4">
                      <div class="shrink-0 rounded-xl border border-white/20 bg-white p-1.5">
                        <svg viewBox="0 0 21 21" class="h-16 w-16" shape-rendering="crispEdges" aria-hidden="true">
                          <rect width="21" height="21" fill="#ffffff" />
                          @for (cell of yapeQrDemo(); track cell.key) {
                            <rect
                              [attr.x]="cell.x"
                              [attr.y]="cell.y"
                              width="1"
                              height="1"
                              [attr.fill]="billeteraMovil() === 'YAPE' ? '#4c1d95' : '#0f766e'"
                            />
                          }
                        </svg>
                      </div>
                      <div class="space-y-1 text-xs leading-snug text-zinc-200">
                        <p class="font-semibold text-white">Escanea o aprueba desde tu app</p>
                        <p class="text-zinc-300">
                          Ingresa tu celular y el código de aprobación de {{ billeteraMovil() === 'YAPE' ? 'Yape' : 'Plin' }}.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div class="grid gap-4 text-xs sm:grid-cols-2">
                    <div>
                      <div class="mb-1 flex items-center justify-between">
                        <label for="yapeCel" class="font-medium text-zinc-200">Número de celular</label>
                        @if (!errorYapeCelular()) {
                          <span class="font-bold text-emerald-400">✓</span>
                        }
                      </div>
                      <input
                        id="yapeCel"
                        type="text"
                        inputmode="numeric"
                        maxlength="11"
                        [ngModel]="yapeCelular()"
                        (ngModelChange)="onYapeCelularChange($event)"
                        (blur)="yapeCelTocado.set(true)"
                        placeholder="987 654 321"
                        class="input-cinema py-2.5 font-mono text-xs"
                      />
                      @if (yapeCelTocado() && errorYapeCelular()) {
                        <p class="mt-1 text-[11px] text-crimson-glow">{{ errorYapeCelular() }}</p>
                      }
                    </div>

                    <div>
                      <div class="mb-1.5 flex items-center justify-between">
                        <span class="font-medium text-zinc-200">Código de aprobación (6 dígitos)</span>
                        @if (!errorYapeCodigo()) {
                          <span class="font-bold text-emerald-400">✓</span>
                        }
                      </div>
                      <div class="grid grid-cols-6 gap-1.5" (paste)="onOtpPaste($event)">
                        @for (idx of [0, 1, 2, 3, 4, 5]; track idx) {
                          <input
                            #otpInput
                            type="text"
                            inputmode="numeric"
                            maxlength="1"
                            [value]="otpDigitos()[idx]"
                            (input)="onOtpInput(idx, $event)"
                            (keydown)="onOtpKeydown(idx, $event)"
                            (blur)="yapeCodTocado.set(true)"
                            [attr.aria-label]="'Dígito ' + (idx + 1) + ' del código de aprobación'"
                            class="input-cinema h-10 px-0 text-center font-mono text-sm font-bold text-white"
                          />
                        }
                      </div>
                      <p class="mt-1.5 text-[10px] text-zinc-400">
                        Encuéntralo en tu app {{ billeteraMovil() === 'YAPE' ? 'Yape' : 'Plin' }} &gt; Aprobar compras
                      </p>
                      @if (yapeCodTocado() && errorYapeCodigo()) {
                        <p class="mt-1 text-[11px] text-crimson-glow">{{ errorYapeCodigo() }}</p>
                      }
                    </div>
                  </div>
                }
              </div>
            </section>
          }

          <!-- PANEL LATERAL STICKY -->
          <aside class="glass-card relative flex flex-col rounded-3xl p-6 lg:sticky lg:top-24">
            @if (procesando()) {
              <div class="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-3xl bg-[#07080c]/92 p-6 text-center backdrop-blur-md">
                <div class="h-11 w-11 animate-spin rounded-full border-2 border-amber-gold border-t-transparent"></div>
                <p class="mt-4 font-display text-base font-bold text-white">
                  {{ mensajePasoProceso() }}
                </p>
                <div class="mt-4 flex items-center gap-2">
                  @for (step of [1, 2, 3]; track step) {
                    <span
                      class="h-1.5 w-8 rounded-full transition-all duration-300"
                      [class]="pasoProceso() >= step ? 'bg-amber-gold' : 'bg-white/15'"
                    ></span>
                  }
                </div>
                <p class="mt-2 text-xs text-zinc-400">No cierres esta ventana</p>
              </div>
            }

            <h2 class="font-display text-lg font-bold text-white">Resumen de tu visita</h2>
            <p class="mt-0.5 text-xs text-zinc-300">
              {{ data.funcion.peliculaTitulo }} · {{ data.funcion.fechaHora | date: 'EEE d MMM, HH:mm' }}
            </p>

            <div class="mt-4 space-y-3 border-y border-white/10 py-4 text-sm">
              <div>
                <div class="mb-2 flex items-center justify-between">
                  <span class="text-xs font-semibold text-zinc-300">Asientos ({{ seleccionados().length }})</span>
                  @if (seleccionados().length > 0 && pasoActual() === 'BUTACAS') {
                    <button
                      type="button"
                      (click)="limpiarSeleccion()"
                      class="text-xs text-zinc-300 transition hover:text-white"
                    >
                      Limpiar
                    </button>
                  }
                </div>

                @if (seleccionados().length === 0) {
                  <p class="rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-3 py-3 text-center text-xs leading-relaxed text-zinc-300">
                    Haz clic en los asientos disponibles del mapa para añadirlos a tu reserva.
                  </p>
                } @else {
                  <div class="flex flex-wrap gap-1.5">
                    @for (asiento of seleccionados(); track asiento.id) {
                      @if (pasoActual() === 'BUTACAS') {
                        <button
                          type="button"
                          (click)="toggleAsiento(asiento)"
                          class="inline-flex items-center gap-1.5 rounded-lg border border-crimson/45 bg-crimson/20 px-2.5 py-1 font-mono text-xs font-bold text-white transition hover:bg-crimson/35"
                        >
                          <span>{{ asiento.codigo }}</span>
                          <span class="text-[10px] text-zinc-200">×</span>
                        </button>
                      } @else {
                        <span class="inline-flex items-center rounded-lg border border-crimson/45 bg-crimson/20 px-2.5 py-1 font-mono text-xs font-bold text-white">
                          {{ asiento.codigo }}
                        </span>
                      }
                    }
                  </div>
                }
              </div>

              @if (experienciaService.combosSeleccionados().length > 0) {
                <div class="space-y-2 border-t border-white/[0.07] pt-3 text-xs">
                  <div class="flex items-center justify-between">
                    <span class="font-semibold text-zinc-200">
                      Dulcería ({{ experienciaService.cantidadTotalDulceria() }})
                    </span>
                    @if (pasoActual() === 'BUTACAS') {
                      <span class="rounded bg-amber-gold/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-gold">
                        Precargada
                      </span>
                    }
                  </div>
                  <div class="max-h-40 space-y-1.5 overflow-y-auto rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
                    @for (combo of experienciaService.combosSeleccionados(); track combo.id) {
                      <div class="flex items-center justify-between gap-2 text-[11px]">
                        <span class="truncate font-medium text-zinc-200">
                          {{ combo.cantidad }}× {{ combo.nombre }}
                        </span>
                        <div class="flex shrink-0 items-center gap-2">
                          <span class="font-mono font-semibold text-amber-gold">
                            {{ (combo.precio * combo.cantidad) | currency: 'PEN' : 'S/ ' : '1.2-2' }}
                          </span>
                          @if (pasoActual() !== 'TICKET') {
                            <button
                              type="button"
                              (click)="experienciaService.quitar(combo.id)"
                              aria-label="Quitar producto de dulcería"
                              class="text-zinc-400 transition hover:text-crimson-glow"
                            >
                              ✕
                            </button>
                          }
                        </div>
                      </div>
                    }
                  </div>
                </div>
              }

              <div class="space-y-1.5 border-t border-white/[0.07] pt-3 text-xs">
                <div class="flex items-center justify-between text-zinc-300">
                  <span>
                    Entradas ({{ seleccionados().length }} × {{ data.funcion.precio | currency: 'PEN' : 'S/ ' : '1.2-2' }})
                  </span>
                  <span class="font-mono font-semibold tabular-nums text-white">
                    {{ totalPagar() | currency: 'PEN' : 'S/ ' : '1.2-2' }}
                  </span>
                </div>
                @if (experienciaService.subtotalDulceria() > 0) {
                  <div class="flex items-center justify-between text-zinc-300">
                    <span>Dulcería ({{ experienciaService.cantidadTotalDulceria() }})</span>
                    <span class="font-mono font-semibold tabular-nums text-white">
                      {{ experienciaService.subtotalDulceria() | currency: 'PEN' : 'S/ ' : '1.2-2' }}
                    </span>
                  </div>
                }
                @if (experienciaService.montoDescuentoDulceria() > 0) {
                  <div class="flex items-center justify-between text-emerald-400">
                    <span>
                      Descuento Club {{ experienciaService.membresiaActiva().plan }} (-{{ experienciaService.descuentoDulceria() * 100 }}%)
                    </span>
                    <span class="font-mono font-semibold tabular-nums">
                      −{{ experienciaService.montoDescuentoDulceria() | currency: 'PEN' : 'S/ ' : '1.2-2' }}
                    </span>
                  </div>
                }
                <div class="flex items-center justify-between text-zinc-300">
                  <span>Cargo por servicio</span>
                  <span class="font-mono font-semibold text-emerald-400">
                    S/ 0.00 (Sin comisión)
                  </span>
                </div>
              </div>

              <div class="flex items-center justify-between pt-1">
                <span class="font-semibold text-zinc-100">Total combinado</span>
                <span class="font-mono text-xl font-extrabold tabular-nums text-amber-gold">
                  {{ totalCombinado() | currency: 'PEN' : 'S/ ' : '1.2-2' }}
                </span>
              </div>
            </div>

            @if (errorReserva()) {
              <div class="mt-4 rounded-xl border border-crimson/50 bg-crimson/15 px-3.5 py-2.5 text-xs text-red-200">
                {{ errorReserva() }}
              </div>
            }

            <!-- ACCIONES SEGÚN EL PASO -->
            <div class="mt-5 space-y-2.5">
              @if (pasoActual() === 'BUTACAS') {
                <button
                  type="button"
                  (click)="continuarADulceria()"
                  [disabled]="seleccionados().length === 0"
                  class="btn-crimson w-full py-3 text-sm"
                >
                  Continuar a Dulcería →
                </button>
                <button
                  type="button"
                  (click)="saltarAPago()"
                  [disabled]="seleccionados().length === 0"
                  class="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-xs font-semibold text-zinc-300 transition hover:border-amber-gold/40 hover:text-amber-gold disabled:opacity-40"
                >
                  Saltar e ir directo al pago
                </button>
              } @else if (pasoActual() === 'DULCERIA') {
                <button
                  type="button"
                  (click)="continuarAPago()"
                  class="btn-crimson w-full py-3 text-sm"
                >
                  Continuar al pago →
                </button>
                <button
                  type="button"
                  (click)="omitirDulceriaYIrAPago()"
                  class="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-xs font-semibold text-zinc-300 transition hover:border-white/25 hover:text-white"
                >
                  Omitir dulcería
                </button>
                <button
                  type="button"
                  (click)="irAPaso('BUTACAS')"
                  class="w-full py-1.5 text-xs font-semibold text-zinc-400 transition hover:text-white"
                >
                  ← Cambiar butacas
                </button>
              } @else if (pasoActual() === 'PAGO') {
                <button
                  type="button"
                  (click)="confirmarReserva()"
                  [disabled]="seleccionados().length === 0 || !pagoValido() || procesando()"
                  class="btn-crimson w-full py-3 text-sm"
                >
                  {{ procesando() ? 'Procesando pago...' : 'Confirmar y Pagar ' + formatearSoles(totalCombinado()) }}
                </button>
                <button
                  type="button"
                  (click)="irAPaso('DULCERIA')"
                  [disabled]="procesando()"
                  class="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-xs font-semibold text-zinc-300 transition hover:border-amber-gold/40 hover:text-amber-gold disabled:opacity-40"
                >
                  ← Volver a dulcería
                </button>
              }
            </div>

            <div class="mt-4 flex items-center justify-center gap-1.5 text-center text-[10px] text-zinc-400">
              <svg class="h-3.5 w-3.5 shrink-0 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span>Conexión cifrada TLS 1.3 · Entorno de pago simulado TicketFast Pay</span>
            </div>
          </aside>
        </div>
      }
    </div>
  `,
})
export class MapaButacasComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly carteleraService = inject(CarteleraService);
  private readonly reservaService = inject(ReservaService);
  readonly experienciaService = inject(ExperienciaService);

  readonly otpInputs = viewChildren<ElementRef<HTMLInputElement>>('otpInput');

  private funcionId = 0;
  private retencionTimer: ReturnType<typeof setInterval> | null = null;
  private procesoTimers: ReturnType<typeof setTimeout>[] = [];

  readonly mapaData = signal<MapaAsientosFuncionDto | null>(null);
  readonly seleccionados = signal<AsientoMapaDto[]>([]);
  readonly cargando = signal(true);
  readonly refrescando = signal(false);
  readonly procesando = signal(false);
  readonly pasoProceso = signal<1 | 2 | 3>(1);
  readonly errorCarga = signal<string | null>(null);
  readonly errorReserva = signal<string | null>(null);
  readonly avisoMapa = signal<string | null>(null);
  readonly metodoPago = signal<MetodoPagoSimulado>('TARJETA');
  readonly billeteraMovil = signal<BilleteraMovil>('YAPE');
  readonly reservaConfirmada = signal<ReservaResponse | null>(null);
  readonly valeConfirmado = signal<ValeDulceria | null>(null);
  readonly numeroOperacion = signal('');
  readonly codigoCopiado = signal(false);

  readonly pasoActual = signal<PasoCheckout>('BUTACAS');
  readonly categoriasDulceriaTabs: readonly FiltroDulceriaCheckout[] = ['Todos', ...CATEGORIAS_DULCERIA];
  readonly categoriaDulceriaCheckout = signal<FiltroDulceriaCheckout>('Todos');

  readonly segundosRestantes = signal(TIEMPO_RETENCION_SEG);

  readonly tarjetaNumero = signal('');
  readonly tarjetaTitular = signal('');
  readonly tarjetaExp = signal('');
  readonly tarjetaCvv = signal('');
  readonly mostrarCvv = signal(false);
  readonly cvvEnfocado = signal(false);
  readonly tarjetaTocado = signal(false);
  readonly titularTocado = signal(false);
  readonly expTocado = signal(false);
  readonly cvvTocado = signal(false);

  readonly yapeCelular = signal('');
  readonly otpDigitos = signal<string[]>(['', '', '', '', '', '']);
  readonly yapeCelTocado = signal(false);
  readonly yapeCodTocado = signal(false);

  readonly yapeCodigo = computed(() => this.otpDigitos().join(''));
  readonly yapeQrDemo = computed(() => generarMatrizQr('TICKETFAST-YAPE-COBRO'));

  readonly indicePasoActual = computed<1 | 2 | 3 | 4>(() => {
    const paso = this.pasoActual();
    if (paso === 'TICKET') return 4;
    if (paso === 'PAGO') return 3;
    if (paso === 'DULCERIA') return 2;
    return 1;
  });

  readonly productosDulceriaFiltrados = computed<ProductoDulceria[]>(() => {
    const cat = this.categoriaDulceriaCheckout();
    if (cat === 'Todos') return [...CATALOGO_DULCERIA];
    return CATALOGO_DULCERIA.filter((p) => p.categoria === cat);
  });

  readonly mensajePasoProceso = computed(() => {
    const paso = this.pasoProceso();
    if (paso === 1) return 'Asegurando tus butacas en sala...';
    if (paso === 2) {
      const entidad =
        this.metodoPago() === 'TARJETA'
          ? 'Banco emisor'
          : this.billeteraMovil() === 'YAPE'
            ? 'Yape'
            : 'Plin';
      return `Validando autorización con ${entidad}...`;
    }
    return 'Generando tu e-Ticket QR...';
  });

  readonly tiempoFormateado = computed(() => {
    const s = this.segundosRestantes();
    const min = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  });

  readonly marcaTarjeta = computed(() => {
    const digits = this.tarjetaNumero().replace(/\D/g, '');
    if (digits.startsWith('4')) return 'VISA';
    if (digits.startsWith('5')) return 'MASTERCARD';
    if (digits.startsWith('3')) return 'AMEX';
    return 'TARJETA';
  });

  readonly claseGradienteTarjeta = computed(() => {
    const marca = this.marcaTarjeta();
    if (marca === 'VISA') return 'from-slate-900 via-blue-950 to-slate-950';
    if (marca === 'MASTERCARD') return 'from-zinc-900 via-red-950 to-amber-950/70';
    if (marca === 'AMEX') return 'from-zinc-900 via-emerald-950 to-slate-950';
    return 'from-zinc-900 via-[#1b1422] to-obsidian';
  });

  readonly numeroTarjetaVisual = computed(() => {
    const digits = this.tarjetaNumero().replace(/\D/g, '').padEnd(16, '•');
    return digits.replace(/(.{4})/g, '$1 ').trim();
  });

  readonly errorTarjetaNumero = computed(() => {
    const digits = this.tarjetaNumero().replace(/\D/g, '');
    return digits.length === 16 ? null : 'Ingresa los 16 dígitos de la tarjeta.';
  });

  readonly errorTitular = computed(() => {
    const val = this.tarjetaTitular().trim();
    if (val.length < 3) return 'Ingresa al menos 3 caracteres.';
    if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(val)) return 'Solo se permiten letras y espacios.';
    return null;
  });

  readonly errorExp = computed(() => {
    const val = this.tarjetaExp();
    const match = /^(\d{2})\/(\d{2})$/.exec(val);
    if (!match) return 'Usa formato MM/AA.';
    const mes = Number(match[1]);
    const anio = 2000 + Number(match[2]);
    if (mes < 1 || mes > 12) return 'Mes inválido (01-12).';

    const hoy = new Date();
    const anioActual = hoy.getFullYear();
    const mesActual = hoy.getMonth() + 1;
    if (anio < anioActual || (anio === anioActual && mes < mesActual)) {
      return 'La tarjeta está vencida.';
    }
    return null;
  });

  readonly errorCvv = computed(() => {
    const digits = this.tarjetaCvv().replace(/\D/g, '');
    return digits.length >= 3 && digits.length <= 4 ? null : 'CVV de 3 o 4 dígitos.';
  });

  readonly errorYapeCelular = computed(() => {
    const digits = this.yapeCelular().replace(/\D/g, '');
    if (digits.length !== 9 || !digits.startsWith('9')) {
      return 'Ingresa un celular de 9 dígitos que inicie con 9.';
    }
    return null;
  });

  readonly errorYapeCodigo = computed(() => {
    const digits = this.yapeCodigo().replace(/\D/g, '');
    return digits.length === 6 ? null : 'Ingresa el código de aprobación de 6 dígitos.';
  });

  readonly pagoValido = computed(() => {
    if (this.metodoPago() === 'TARJETA') {
      return (
        !this.errorTarjetaNumero() &&
        !this.errorTitular() &&
        !this.errorExp() &&
        !this.errorCvv()
      );
    }
    return !this.errorYapeCelular() && !this.errorYapeCodigo();
  });

  readonly detallePagoEnmascarado = computed(() => {
    if (this.metodoPago() === 'TARJETA') {
      const digits = this.tarjetaNumero().replace(/\D/g, '');
      const ult4 = digits.slice(-4) || '0000';
      return `${this.marcaTarjeta()} •••• ${ult4}`;
    }
    const cel = this.yapeCelular().replace(/\D/g, '');
    const ult3 = cel.slice(-3) || '000';
    const nombre = this.billeteraMovil() === 'YAPE' ? 'Yape' : 'Plin';
    return `${nombre} · *** *** ${ult3}`;
  });

  readonly filasAgrupadas = computed<FilaAsientos[]>(() => {
    const asientos = this.mapaData()?.asientos ?? [];
    const mapa = new Map<string, AsientoMapaDto[]>();

    for (const asiento of asientos) {
      const lista = mapa.get(asiento.fila) ?? [];
      lista.push(asiento);
      mapa.set(asiento.fila, lista);
    }

    return Array.from(mapa.entries()).map(([fila, lista]) => ({
      fila,
      asientos: [...lista].sort((a, b) => a.numero - b.numero),
    }));
  });

  readonly totalPagar = computed(() => {
    const precio = this.mapaData()?.funcion.precio ?? 0;
    return this.seleccionados().length * precio;
  });

  readonly totalCombinado = computed(
    () => Math.round((this.totalPagar() + this.experienciaService.totalDulceria()) * 100) / 100
  );

  readonly qrCells = computed(() => {
    const ticket = this.reservaConfirmada();
    if (!ticket) return [];
    return generarMatrizQr(`${ticket.codigoReserva}|F${ticket.funcionId}`);
  });

  ngOnInit(): void {
    const idParam = Number(this.route.snapshot.paramMap.get('funcionId'));
    if (!idParam || Number.isNaN(idParam)) {
      this.errorCarga.set('Identificador de función inválido.');
      this.cargando.set(false);
      return;
    }
    this.funcionId = idParam;
    this.cargarMapa(false);
  }

  ngOnDestroy(): void {
    this.detenerTemporizador();
    this.limpiarProcesoTimers();
  }

  cargarMapa(esRefresco: boolean): void {
    if (esRefresco) {
      this.refrescando.set(true);
    } else {
      this.cargando.set(true);
    }
    this.errorCarga.set(null);

    this.carteleraService.obtenerMapaAsientos(this.funcionId).subscribe({
      next: (data) => {
        this.mapaData.set(data);
        if (esRefresco) {
          const ocupadosIds = new Set(
            data.asientos.filter((a) => a.estado === 'OCUPADO').map((a) => a.id)
          );
          const vigentes = this.seleccionados().filter((s) => !ocupadosIds.has(s.id));
          if (vigentes.length < this.seleccionados().length) {
            this.avisoMapa.set(
              'Uno o más asientos que habías seleccionado acaban de ser ocupados y se retiraron de tu selección.'
            );
          }
          this.seleccionados.set(vigentes);
          if (vigentes.length === 0) this.detenerTemporizador();
        }
        this.cargando.set(false);
        this.refrescando.set(false);
      },
      error: () => {
        this.errorCarga.set('No se pudo cargar el mapa de butacas de esta función.');
        this.cargando.set(false);
        this.refrescando.set(false);
      },
    });
  }

  toggleAsiento(asiento: AsientoMapaDto): void {
    if (asiento.estado === 'OCUPADO') return;

    this.avisoMapa.set(null);
    this.errorReserva.set(null);

    const actuales = this.seleccionados();
    const existe = actuales.some((a) => a.id === asiento.id);
    if (existe) {
      const restantes = actuales.filter((a) => a.id !== asiento.id);
      this.seleccionados.set(restantes);
      if (restantes.length === 0) {
        this.detenerTemporizador();
      }
      return;
    }

    const limite = this.mapaData()?.maxAsientosPorReserva ?? 6;
    if (actuales.length >= limite) {
      this.avisoMapa.set(`Solo puedes seleccionar un máximo de ${limite} asientos por reserva.`);
      return;
    }

    this.seleccionados.set([...actuales, asiento]);
    if (actuales.length === 0) {
      this.iniciarTemporizador();
    }
  }

  limpiarSeleccion(): void {
    this.seleccionados.set([]);
    this.avisoMapa.set(null);
    this.pasoActual.set('BUTACAS');
    this.detenerTemporizador();
  }

  irAPaso(paso: PasoCheckout): void {
    if (this.reservaConfirmada() || paso === 'TICKET') return;
    if ((paso === 'DULCERIA' || paso === 'PAGO') && this.seleccionados().length === 0) return;
    this.errorReserva.set(null);
    this.pasoActual.set(paso);
  }

  continuarADulceria(): void {
    if (this.seleccionados().length === 0) return;
    this.errorReserva.set(null);
    this.pasoActual.set('DULCERIA');
  }

  saltarAPago(): void {
    if (this.seleccionados().length === 0) return;
    this.errorReserva.set(null);
    this.pasoActual.set('PAGO');
  }

  continuarAPago(): void {
    if (this.seleccionados().length === 0) return;
    this.errorReserva.set(null);
    this.pasoActual.set('PAGO');
  }

  omitirDulceriaYIrAPago(): void {
    if (this.seleccionados().length === 0) return;
    this.experienciaService.limpiarDulceria();
    this.errorReserva.set(null);
    this.pasoActual.set('PAGO');
  }

  formatearSoles(monto: number): string {
    return `S/ ${monto.toFixed(2)}`;
  }

  cambiarMetodoPago(metodo: MetodoPagoSimulado): void {
    this.metodoPago.set(metodo);
    this.cvvEnfocado.set(false);
    this.errorReserva.set(null);
  }

  onTarjetaNumeroChange(val: string): void {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    const formatted = digits.replace(/(.{4})/g, '$1 ').trim();
    this.tarjetaNumero.set(formatted);
  }

  onTarjetaExpChange(val: string): void {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    const formatted = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    this.tarjetaExp.set(formatted);
  }

  onTarjetaCvvChange(val: string): void {
    this.tarjetaCvv.set(val.replace(/\D/g, '').slice(0, 4));
  }

  onYapeCelularChange(val: string): void {
    const digits = val.replace(/\D/g, '').slice(0, 9);
    const formatted = digits.replace(/(\d{3})(?=\d)/g, '$1 ').trim();
    this.yapeCelular.set(formatted);
  }

  onOtpInput(index: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '');
    const digit = digits.slice(-1);

    input.value = digit;
    this.otpDigitos.update((arr) => {
      const next = [...arr];
      next[index] = digit;
      return next;
    });

    if (digit && index < 5) {
      this.otpInputs()[index + 1]?.nativeElement.focus();
    }
  }

  onOtpKeydown(index: number, event: KeyboardEvent): void {
    if (event.key === 'Backspace') {
      const actual = this.otpDigitos()[index];
      if (!actual && index > 0) {
        this.otpDigitos.update((arr) => {
          const next = [...arr];
          next[index - 1] = '';
          return next;
        });
        this.otpInputs()[index - 1]?.nativeElement.focus();
      }
    }
  }

  onOtpPaste(event: ClipboardEvent): void {
    event.preventDefault();
    const raw = event.clipboardData?.getData('text') ?? '';
    const digits = raw.replace(/\D/g, '').slice(0, 6).split('');
    if (digits.length === 0) return;

    this.otpDigitos.set([
      digits[0] ?? '',
      digits[1] ?? '',
      digits[2] ?? '',
      digits[3] ?? '',
      digits[4] ?? '',
      digits[5] ?? '',
    ]);
    this.yapeCodTocado.set(true);
    const focusIdx = Math.min(digits.length - 1, 5);
    this.otpInputs()[focusIdx]?.nativeElement.focus();
  }

  usarTarjetaPrueba(): void {
    this.tarjetaNumero.set('4532 8810 4421 8841');
    this.tarjetaTitular.set('CARLOS MENDOZA');
    this.tarjetaExp.set('08/28');
    this.tarjetaCvv.set('419');
    this.tarjetaTocado.set(true);
    this.titularTocado.set(true);
    this.expTocado.set(true);
    this.cvvTocado.set(true);
  }

  completarYapeDemo(): void {
    this.yapeCelular.set('987 654 321');
    this.otpDigitos.set(['4', '8', '2', '9', '1', '5']);
    this.yapeCelTocado.set(true);
    this.yapeCodTocado.set(true);
  }

  obtenerClaseAsiento(asiento: AsientoMapaDto, totalColumnas: number): string {
    const pasillo = totalColumnas >= 8 && asiento.numero === 5 ? 'mr-3 sm:mr-5 ' : '';
    const base =
      `relative flex h-8 w-8 items-center justify-center rounded-b-lg rounded-t-md font-mono text-[11px] font-bold shadow-[inset_0_-2px_4px_rgba(0,0,0,0.65)] transition duration-200 sm:h-9 sm:w-9 ${pasillo}`;

    if (asiento.estado === 'OCUPADO') {
      return `${base}cursor-not-allowed border border-zinc-500/45 bg-zinc-700/80 text-zinc-300`;
    }

    const seleccionado = this.seleccionados().some((a) => a.id === asiento.id);
    if (seleccionado) {
      return `${base}scale-105 bg-crimson text-white shadow-crimson-glow`;
    }

    if (asiento.tipoAsiento === 'VIP' || asiento.tipoAsiento === 'PREFERENTE') {
      return `${base}border border-amber-gold/45 bg-amber-gold/10 text-amber-gold hover:border-amber-gold hover:bg-amber-gold/20`;
    }

    return `${base}border border-white/15 bg-charcoal text-zinc-200 hover:border-crimson/70 hover:bg-white/10`;
  }

  obtenerClaseRespaldo(asiento: AsientoMapaDto): string {
    if (asiento.estado === 'OCUPADO') return 'bg-zinc-500/50';
    if (this.seleccionados().some((a) => a.id === asiento.id)) return 'bg-red-300/80';
    if (asiento.tipoAsiento === 'VIP' || asiento.tipoAsiento === 'PREFERENTE') {
      return 'bg-amber-gold/60';
    }
    return 'bg-white/20';
  }

  copiarCodigo(codigo: string): void {
    void navigator.clipboard?.writeText(codigo);
    this.codigoCopiado.set(true);
    setTimeout(() => this.codigoCopiado.set(false), 2000);
  }

  imprimirTicket(): void {
    window.print();
  }

  confirmarReserva(): void {
    const elegidos = this.seleccionados();
    if (elegidos.length === 0 || this.procesando()) return;

    this.tarjetaTocado.set(true);
    this.titularTocado.set(true);
    this.expTocado.set(true);
    this.cvvTocado.set(true);
    this.yapeCelTocado.set(true);
    this.yapeCodTocado.set(true);

    if (!this.pagoValido()) return;

    this.procesando.set(true);
    this.pasoProceso.set(1);
    this.errorReserva.set(null);
    this.limpiarProcesoTimers();

    this.procesoTimers.push(
      setTimeout(() => this.pasoProceso.set(2), 500),
      setTimeout(() => this.pasoProceso.set(3), 1000),
      setTimeout(() => {
        this.reservaService
          .crearReserva({
            funcionId: this.funcionId,
            asientoIds: elegidos.map((a) => a.id),
            metodoPago: this.metodoPago(),
          })
          .subscribe({
            next: (reserva) => {
              this.procesando.set(false);
              this.detenerTemporizador();
              this.numeroOperacion.set(this.generarNumeroOperacion());
              this.valeConfirmado.set(
                this.experienciaService.registrarValeDulceria(reserva.codigoReserva)
              );
              this.reservaConfirmada.set(reserva);
              this.pasoActual.set('TICKET');
            },
            error: (err: HttpErrorResponse) => {
              this.procesando.set(false);
              const apiError = err.error as ApiErrorResponse | undefined;
              this.errorReserva.set(
                apiError?.message ?? 'No se pudo completar la reserva. Intenta nuevamente.'
              );
              if (err.status === 409) {
                this.pasoActual.set('BUTACAS');
                this.cargarMapa(true);
              }
            },
          });
      }, 1500)
    );
  }

  private generarNumeroOperacion(): string {
    const sufijo = String(Math.floor(100000 + Math.random() * 900000));
    if (this.metodoPago() === 'TARJETA') return `AUTH-${sufijo}`;
    return this.billeteraMovil() === 'YAPE' ? `YP-${sufijo}` : `PL-${sufijo}`;
  }

  private iniciarTemporizador(): void {
    this.detenerTemporizador();
    this.segundosRestantes.set(TIEMPO_RETENCION_SEG);
    this.retencionTimer = setInterval(() => {
      const actual = this.segundosRestantes();
      if (actual <= 1) {
        this.detenerTemporizador();
        this.seleccionados.set([]);
        this.pasoActual.set('BUTACAS');
        this.avisoMapa.set(
          'El tiempo de retención temporal expiró. Selecciona tus butacas nuevamente.'
        );
        this.cargarMapa(true);
        return;
      }
      this.segundosRestantes.set(actual - 1);
    }, 1000);
  }

  private detenerTemporizador(): void {
    if (this.retencionTimer) {
      clearInterval(this.retencionTimer);
      this.retencionTimer = null;
    }
    this.segundosRestantes.set(TIEMPO_RETENCION_SEG);
  }

  private limpiarProcesoTimers(): void {
    for (const timer of this.procesoTimers) {
      clearTimeout(timer);
    }
    this.procesoTimers = [];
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
