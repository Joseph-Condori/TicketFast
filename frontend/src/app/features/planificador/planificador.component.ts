import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { FuncionDto, PeliculaDto } from '../../core/models/ticketfast.models';
import { CarteleraService } from '../../core/services/cartelera.service';
import {
  CATALOGO_DULCERIA,
  CATEGORIAS_DULCERIA,
  CategoriaDulceria,
  ComboCarrito,
  ExperienciaService,
  ProductoDulceria,
} from '../../core/services/experiencia.service';
import { PosterCanvasComponent } from '../../shared/components/poster-canvas.component';

type OcasionId = 'PAREJA' | 'AMIGOS' | 'FAMILIA' | 'CINEFILO';

interface PlanRecomendado {
  funcion: FuncionDto;
  pelicula: PeliculaDto;
  costoEntradas: number;
  costoDulceriaBruto: number;
  costoDulceriaNeto: number;
  totalEstimado: number;
  costoPorPersona: number;
  dentroPresupuesto: boolean;
}

@Component({
  selector: 'app-planificador',
  standalone: true,
  imports: [FormsModule, RouterLink, CurrencyPipe, DatePipe, PosterCanvasComponent],
  template: `
    <div class="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <div class="mb-8">
        <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-gold">
          Asistente de Salida TicketFast
        </span>
        <h1 class="mt-1 font-display text-3xl font-black tracking-tight text-white sm:text-4xl">
          Planificador de Cine y Presupuesto
        </h1>
        <p class="mt-1.5 max-w-2xl text-sm text-zinc-300">
          Ajusta tu ocasión, cantidad de entradas y presupuesto máximo para encontrar al instante las mejores funciones reales de nuestra cartelera.
        </p>
      </div>

      @if (cargando()) {
        <div class="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
          <div class="glass-card space-y-4 rounded-3xl p-6">
            <div class="skeleton-shimmer h-6 w-44 rounded"></div>
            <div class="grid grid-cols-2 gap-3">
              <div class="skeleton-shimmer h-20 rounded-2xl"></div>
              <div class="skeleton-shimmer h-20 rounded-2xl"></div>
              <div class="skeleton-shimmer h-20 rounded-2xl"></div>
              <div class="skeleton-shimmer h-20 rounded-2xl"></div>
            </div>
            <div class="skeleton-shimmer h-14 rounded-2xl"></div>
          </div>
          <div class="glass-card space-y-4 rounded-3xl p-6">
            <div class="skeleton-shimmer h-12 rounded-2xl"></div>
            <div class="skeleton-shimmer h-36 rounded-2xl"></div>
            <div class="skeleton-shimmer h-36 rounded-2xl"></div>
          </div>
        </div>
      } @else if (errorCarga()) {
        <div class="glass-card rounded-2xl border border-crimson/40 p-10 text-center">
          <p class="text-base font-semibold text-red-300">{{ errorCarga() }}</p>
          <button type="button" (click)="cargarDatos()" class="btn-crimson mt-4">
            Reintentar
          </button>
        </div>
      } @else {
        <section class="grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:items-start">
          <div class="glass-card rounded-3xl p-6 sm:p-7">
            <h2 class="font-display text-lg font-bold text-white">1. Configura tu salida</h2>
            <p class="mt-1 text-xs text-zinc-300">Elige una ocasión o personaliza cada parámetro.</p>

            <div class="mt-4 grid grid-cols-2 gap-3">
              @for (oc of ocasiones; track oc.id) {
                <button
                  type="button"
                  (click)="seleccionarOcasion(oc.id)"
                  class="flex flex-col items-start rounded-2xl border p-3.5 text-left transition"
                  [class]="
                    ocasionActiva() === oc.id
                      ? 'border-crimson bg-crimson/20 shadow-crimson-glow'
                      : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                  "
                >
                  <span class="font-display text-sm font-bold text-white">{{ oc.titulo }}</span>
                  <span class="mt-0.5 text-[11px] text-zinc-300">{{ oc.subtitulo }}</span>
                </button>
              }
            </div>

            <div class="mt-6 space-y-5 border-t border-white/10 pt-5">
              <div class="flex items-center justify-between gap-4">
                <div>
                  <p class="text-xs font-bold uppercase tracking-wider text-zinc-200">Entradas</p>
                  <p class="text-[11px] text-zinc-400">Máximo 6 por reserva</p>
                </div>
                <div class="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-charcoal p-1">
                  <button
                    type="button"
                    (click)="cambiarEntradas(-1)"
                    [disabled]="cantidadEntradas() <= 1"
                    class="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.06] font-mono text-base font-bold text-white hover:bg-crimson disabled:opacity-40"
                  >
                    −
                  </button>
                  <span class="w-8 text-center font-mono text-base font-black text-amber-gold">
                    {{ cantidadEntradas() }}
                  </span>
                  <button
                    type="button"
                    (click)="cambiarEntradas(1)"
                    [disabled]="cantidadEntradas() >= 6"
                    class="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.06] font-mono text-base font-bold text-white hover:bg-crimson disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <div class="mb-2 flex items-baseline justify-between">
                  <label for="presupuestoSlider" class="text-xs font-bold uppercase tracking-wider text-zinc-200">
                    Presupuesto máximo
                  </label>
                  <span class="font-mono text-2xl font-black tabular-nums text-amber-gold">
                    S/ {{ presupuestoMax() }}
                  </span>
                </div>
                <input
                  id="presupuestoSlider"
                  type="range"
                  min="40"
                  max="400"
                  step="5"
                  [ngModel]="presupuestoMax()"
                  (ngModelChange)="presupuestoMax.set(+$event)"
                  class="w-full accent-crimson"
                />
                <div class="mt-1 flex justify-between font-mono text-[10px] text-zinc-400">
                  <span>S/ 40</span>
                  <span>S/ 220</span>
                  <span>S/ 400</span>
                </div>
              </div>

              <div>
                <p class="mb-2 text-xs font-bold uppercase tracking-wider text-zinc-200">
                  Formato preferido
                </p>
                <div class="flex flex-wrap gap-1.5">
                  @for (fmt of ['Cualquiera', 'IMAX', '3D', '2D', 'VIP']; track fmt) {
                    <button
                      type="button"
                      (click)="formatoPreferido.set(fmt)"
                      class="rounded-lg px-3 py-1.5 font-mono text-xs font-bold transition"
                      [class]="
                        formatoPreferido() === fmt
                          ? 'bg-amber-gold text-obsidian shadow-gold-glow'
                          : 'border border-white/10 bg-white/[0.04] text-zinc-300 hover:text-white'
                      "
                    >
                      {{ fmt }}
                    </button>
                  }
                </div>
              </div>

              <div class="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <label class="flex cursor-pointer items-center justify-between gap-3">
                  <div>
                    <p class="text-xs font-bold text-white">Incluir dulcería</p>
                    <p class="text-[11px] text-zinc-300">
                      @if (incluirDulceria()) {
                        {{ cantidadDulceriaPlan() }} ítem{{ cantidadDulceriaPlan() === 1 ? '' : 's' }} ·
                        {{ costoDulceriaNetoPlan() | currency: 'PEN' : 'S/ ' : '1.2-2' }}
                      } @else {
                        Solo entradas, sin snacks
                      }
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    [ngModel]="incluirDulceria()"
                    (ngModelChange)="incluirDulceria.set($event)"
                    class="h-4 w-4 accent-amber-gold"
                  />
                </label>

                @if (incluirDulceria()) {
                  <div class="mt-4 border-t border-white/10 pt-4">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        (click)="aplicarSugerenciaOcasion()"
                        class="rounded-lg border border-amber-gold/40 bg-amber-gold/10 px-2.5 py-1 text-[11px] font-bold text-amber-gold transition hover:bg-amber-gold hover:text-obsidian"
                      >
                        Aplicar sugerencia para esta ocasión
                      </button>
                      @if (cantidadDulceriaPlan() > 0) {
                        <button
                          type="button"
                          (click)="limpiarDulceriaPlan()"
                          class="text-[11px] font-semibold text-zinc-400 hover:text-crimson-glow"
                        >
                          Limpiar ({{ cantidadDulceriaPlan() }})
                        </button>
                      }
                    </div>

                    <div class="mt-3 flex flex-wrap gap-1.5">
                      @for (cat of categoriasDulceria; track cat) {
                        <button
                          type="button"
                          (click)="categoriaDulceriaPlan.set(cat)"
                          class="rounded-lg px-2.5 py-1 text-[11px] font-semibold transition"
                          [class]="
                            categoriaDulceriaPlan() === cat
                              ? 'bg-crimson text-white'
                              : 'border border-white/10 bg-white/[0.03] text-zinc-300 hover:text-white'
                          "
                        >
                          {{ cat }}
                        </button>
                      }
                    </div>

                    <div class="mt-3 max-h-60 space-y-2 overflow-y-auto pr-1">
                      @for (prod of productosCategoriaPlan(); track prod.id) {
                        <div class="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-obsidian/70 px-3 py-2.5">
                          <div class="min-w-0 flex-1">
                            <div class="flex items-center gap-1.5">
                              <p class="truncate text-xs font-bold text-white">{{ prod.nombre }}</p>
                              @if (prod.badge) {
                                <span class="shrink-0 rounded bg-crimson/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-red-200">
                                  {{ prod.badge }}
                                </span>
                              }
                            </div>
                            <p class="mt-0.5 truncate text-[10px] text-zinc-400">
                              {{ prod.incluye.join(' + ') }}
                            </p>
                          </div>

                          <div class="flex shrink-0 items-center gap-2.5">
                            <span class="font-mono text-xs font-black tabular-nums text-amber-gold">
                              {{ prod.precio | currency: 'PEN' : 'S/ ' : '1.2-2' }}
                            </span>

                            @if (cantidadProductoPlan(prod.id) === 0) {
                              <button
                                type="button"
                                (click)="ajustarProductoPlan(prod.id, 1)"
                                class="rounded-lg border border-crimson/50 bg-crimson/20 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-crimson"
                              >
                                + Agregar
                              </button>
                            } @else {
                              <div class="inline-flex items-center gap-1.5 rounded-lg border border-amber-gold/45 bg-amber-gold/15 px-1.5 py-0.5">
                                <button
                                  type="button"
                                  (click)="ajustarProductoPlan(prod.id, -1)"
                                  class="flex h-5 w-5 items-center justify-center rounded bg-charcoal font-mono text-xs font-bold text-white hover:bg-crimson"
                                >
                                  −
                                </button>
                                <span class="w-4 text-center font-mono text-[11px] font-black text-amber-gold">
                                  {{ cantidadProductoPlan(prod.id) }}
                                </span>
                                <button
                                  type="button"
                                  (click)="ajustarProductoPlan(prod.id, 1)"
                                  class="flex h-5 w-5 items-center justify-center rounded bg-charcoal font-mono text-xs font-bold text-white hover:bg-crimson"
                                >
                                  +
                                </button>
                              </div>
                            }
                          </div>
                        </div>
                      }
                    </div>
                  </div>
                }
              </div>
            </div>
          </div>

          <div class="space-y-5">
            @if (planesRecomendados().length > 0) {
              @if (planesRecomendados()[0]; as topPlan) {
                <div class="glass-card rounded-3xl p-6">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <h2 class="font-display text-base font-bold text-white">
                      Medidor de Presupuesto (Mejor opción)
                    </h2>
                    @if (topPlan.dentroPresupuesto) {
                      <span class="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-3 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
                        Dentro del presupuesto · Ahorras {{ (presupuestoMax() - topPlan.totalEstimado) | currency: 'PEN' : 'S/ ' : '1.2-2' }}
                      </span>
                    } @else {
                      <span class="rounded-full border border-amber-gold/40 bg-amber-gold/15 px-3 py-0.5 font-mono text-[11px] font-bold text-amber-gold">
                        Excede por {{ (topPlan.totalEstimado - presupuestoMax()) | currency: 'PEN' : 'S/ ' : '1.2-2' }}
                      </span>
                    }
                  </div>

                  <div class="mt-4 h-3.5 w-full overflow-hidden rounded-full bg-obsidian flex">
                    <div
                      class="h-full bg-crimson transition-all duration-500"
                      [style.width.%]="porcentajeBarraEntradas()"
                    ></div>
                    @if (incluirDulceria()) {
                      <div
                        class="h-full bg-amber-gold transition-all duration-500"
                        [style.width.%]="porcentajeBarraDulceria()"
                      ></div>
                    }
                  </div>

                  <div class="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-300">
                    <div class="flex items-center gap-4">
                      <span class="inline-flex items-center gap-1.5">
                        <span class="h-2.5 w-2.5 rounded-sm bg-crimson"></span>
                        Entradas ({{ topPlan.costoEntradas | currency: 'PEN' : 'S/ ' : '1.2-2' }})
                      </span>
                      @if (incluirDulceria()) {
                        <span class="inline-flex items-center gap-1.5">
                          <span class="h-2.5 w-2.5 rounded-sm bg-amber-gold"></span>
                          Dulcería ({{ topPlan.costoDulceriaNeto | currency: 'PEN' : 'S/ ' : '1.2-2' }})
                        </span>
                      }
                    </div>
                    <span class="font-mono font-bold text-white">
                      Meta: {{ presupuestoMax() | currency: 'PEN' : 'S/ ' : '1.2-2' }}
                    </span>
                  </div>
                </div>
              }

              <div class="space-y-4">
                @for (plan of planesRecomendados(); track plan.funcion.id) {
                  <article class="glass-card overflow-hidden rounded-2xl border border-white/[0.08] p-4 transition hover:border-amber-gold/35 sm:p-5">
                    <div class="grid gap-4 sm:grid-cols-[100px_1fr]">
                      <div class="mx-auto aspect-[2/3] w-24 overflow-hidden rounded-xl border border-white/15 bg-charcoal sm:w-full">
                        <app-poster-canvas [pelicula]="plan.pelicula" />
                      </div>

                      <div class="flex flex-col justify-between">
                        <div>
                          <div class="flex flex-wrap items-center justify-between gap-2">
                            <span class="text-[11px] font-bold uppercase tracking-wider text-amber-gold">
                              {{ plan.funcion.formato }} · {{ plan.funcion.salaNombre }}
                            </span>
                            <span class="font-mono text-xs font-bold text-zinc-200">
                              {{ plan.funcion.fechaHora | date: 'EEE d MMM, HH:mm' }}
                            </span>
                          </div>

                          <h3 class="mt-1 font-display text-lg font-bold text-white">
                            {{ plan.pelicula.titulo }}
                          </h3>
                          <p class="text-xs text-zinc-300">
                            {{ plan.pelicula.genero }} · {{ plan.funcion.asientosDisponibles }} butacas disponibles
                          </p>

                          @if (incluirDulceria() && cantidadDulceriaPlan() > 0) {
                            <p class="mt-2 text-[11px] text-zinc-300">
                              Incluye: <strong class="text-white">{{ resumenDulceriaPlan() }}</strong>
                              @if (experienciaService.descuentoDulceria() > 0) {
                                <span class="ml-1 text-emerald-400">
                                  (Club {{ experienciaService.membresiaActiva().plan }} -{{ experienciaService.descuentoDulceria() * 100 }}%)
                                </span>
                              }
                            </p>
                          }
                        </div>

                        <div class="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                          <div>
                            <p class="font-mono text-lg font-black text-amber-gold">
                              {{ plan.totalEstimado | currency: 'PEN' : 'S/ ' : '1.2-2' }}
                            </p>
                            <p class="font-mono text-[11px] text-zinc-300">
                              {{ plan.costoPorPersona | currency: 'PEN' : 'S/ ' : '1.2-2' }} c/u · Comisión S/ 0.00
                            </p>
                          </div>

                          <button
                            type="button"
                            (click)="llevarPlanAReserva(plan)"
                            class="btn-crimson px-4 py-2.5 text-xs"
                          >
                            Llevar este plan a reserva →
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                }
              </div>
            } @else {
              <div class="glass-card rounded-2xl p-8 text-center">
                <p class="text-sm text-zinc-300">
                  No hay funciones con {{ cantidadEntradas() }} butacas disponibles en el formato {{ formatoPreferido() }}.
                </p>
                <button
                  type="button"
                  (click)="formatoPreferido.set('Cualquiera')"
                  class="btn-gold mt-4 py-2 text-xs"
                >
                  Probar con cualquier formato
                </button>
              </div>
            }
          </div>
        </section>

        <section class="glass-card relative mt-14 overflow-hidden rounded-3xl border border-amber-gold/30 p-7 sm:p-10">
          <div class="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-crimson/15 blur-3xl"></div>

          <div class="relative grid gap-8 lg:grid-cols-[1fr_340px] lg:items-center">
            <div>
              <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-gold">
                Modo Sorpresa
              </span>
              <h2 class="mt-1 font-display text-2xl font-extrabold text-white sm:text-3xl">
                ¿Indeciso? Deja que el azar elija tu película
              </h2>
              <p class="mt-2 max-w-xl text-sm text-zinc-300">
                Gira nuestra ruleta de cartelera y descubre al instante una película recomendada con su próxima función disponible.
              </p>

              <div class="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  (click)="girarSorpresa()"
                  [disabled]="girandoSorpresa() || peliculas().length === 0"
                  class="btn-crimson px-6 py-3 text-sm"
                >
                  {{
                    girandoSorpresa()
                      ? 'Eligiendo película...'
                      : peliculaSorpresa()
                        ? 'Girar otra vez'
                        : 'Sorpréndeme con una película'
                  }}
                </button>

                @if (funcionSorpresa(); as func) {
                  @if (!girandoSorpresa()) {
                    <a [routerLink]="['/reservar', func.id]" class="btn-gold px-6 py-3 text-sm">
                      Reservar esta función · {{ func.fechaHora | date: 'HH:mm' }}
                    </a>
                  }
                }
              </div>
            </div>

            @if (peliculaSorpresa(); as sorp) {
              <div class="flex items-center gap-4 rounded-2xl border border-white/15 bg-[#07080c]/75 p-4">
                <div class="aspect-[2/3] w-24 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-charcoal">
                  <app-poster-canvas [pelicula]="sorp" />
                </div>
                <div class="min-w-0">
                  <span class="text-[10px] font-bold uppercase tracking-wider text-amber-gold">
                    {{ sorp.genero }}
                  </span>
                  <h3 class="mt-1 font-display text-lg font-bold text-white">{{ sorp.titulo }}</h3>
                  <p class="mt-1 text-xs text-zinc-300">
                    {{ sorp.clasificacion }} · {{ sorp.duracionMin }} min
                  </p>
                  @if (funcionSorpresa(); as f) {
                    <p class="mt-2 font-mono text-xs font-bold text-emerald-400">
                      Desde {{ f.precio | currency: 'PEN' : 'S/ ' : '1.2-2' }} ({{ f.formato }})
                    </p>
                  }
                </div>
              </div>
            }
          </div>
        </section>

        <section class="mt-14">
          <div class="mb-6">
            <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-gold">
              Decisión Rápida
            </span>
            <h2 class="mt-1 font-display text-2xl font-extrabold text-white sm:text-3xl">
              Comparador Lado a Lado
            </h2>
          </div>

          <div class="grid gap-6 md:grid-cols-2">
            @for (lado of ['A', 'B']; track lado) {
              @if ((lado === 'A' ? detalleComparadorA() : detalleComparadorB()); as comp) {
                <article class="glass-card rounded-3xl p-6">
                  <div class="mb-4">
                    <label class="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                      Película {{ lado }}
                    </label>
                    <select
                      [ngModel]="lado === 'A' ? peliculaAId() : peliculaBId()"
                      (ngModelChange)="lado === 'A' ? peliculaAId.set(+$event) : peliculaBId.set(+$event)"
                      class="input-cinema"
                    >
                      @for (p of peliculas(); track p.id) {
                        <option [ngValue]="p.id">{{ p.titulo }}</option>
                      }
                    </select>
                  </div>

                  <div class="grid gap-5 sm:grid-cols-[120px_1fr]">
                    <div class="mx-auto aspect-[2/3] w-28 overflow-hidden rounded-xl border border-white/15 bg-charcoal sm:w-full">
                      <app-poster-canvas [pelicula]="comp.pelicula" />
                    </div>

                    <div class="space-y-2 text-xs">
                      <h3 class="font-display text-xl font-bold text-white">{{ comp.pelicula.titulo }}</h3>
                      <p class="text-zinc-300"><strong class="text-white">Género:</strong> {{ comp.pelicula.genero }}</p>
                      <p class="text-zinc-300">
                        <strong class="text-white">Clasificación:</strong> {{ comp.pelicula.clasificacion }} ·
                        <strong class="text-white">Duración:</strong> {{ comp.pelicula.duracionMin }} min
                      </p>
                      <p class="text-zinc-300"><strong class="text-white">Director:</strong> {{ comp.pelicula.director }}</p>
                      <p class="text-zinc-300">
                        <strong class="text-white">Formatos:</strong>
                        {{ comp.formatos.length > 0 ? comp.formatos.join(', ') : 'Sin funciones' }}
                      </p>
                      @if (comp.proximaFuncion; as prox) {
                        <div class="pt-2">
                          <p class="font-mono text-sm font-black text-amber-gold">
                            Desde {{ comp.precioMinimo | currency: 'PEN' : 'S/ ' : '1.2-2' }}
                          </p>
                          <a
                            [routerLink]="['/reservar', prox.id]"
                            class="btn-crimson mt-2 px-4 py-2 text-xs"
                          >
                            Reservar {{ prox.fechaHora | date: 'HH:mm' }} ({{ prox.formato }})
                          </a>
                        </div>
                      }
                    </div>
                  </div>
                </article>
              }
            }
          </div>
        </section>
      }
    </div>
  `,
})
export class PlanificadorComponent implements OnInit, OnDestroy {
  private readonly carteleraService = inject(CarteleraService);
  readonly experienciaService = inject(ExperienciaService);
  private readonly router = inject(Router);

  private sorpresaTimer: ReturnType<typeof setInterval> | null = null;

  readonly peliculas = signal<PeliculaDto[]>([]);
  readonly funciones = signal<FuncionDto[]>([]);
  readonly cargando = signal(true);
  readonly errorCarga = signal<string | null>(null);

  readonly ocasionActiva = signal<OcasionId>('PAREJA');
  readonly cantidadEntradas = signal(2);
  readonly presupuestoMax = signal(160);
  readonly formatoPreferido = signal('Cualquiera');
  readonly incluirDulceria = signal(true);

  readonly categoriasDulceria = CATEGORIAS_DULCERIA;
  readonly categoriaDulceriaPlan = signal<CategoriaDulceria>('Combos');
  readonly seleccionDulceria = signal<Record<string, number>>({
    'combo-pareja-dulce': 1,
  });

  readonly peliculaSorpresa = signal<PeliculaDto | null>(null);
  readonly girandoSorpresa = signal(false);

  readonly peliculaAId = signal(0);
  readonly peliculaBId = signal(0);

  readonly ocasiones: { id: OcasionId; titulo: string; subtitulo: string }[] = [
    { id: 'PAREJA', titulo: 'Cita en Pareja', subtitulo: '2 entradas + combo pareja' },
    { id: 'AMIGOS', titulo: 'Con Amigos', subtitulo: '4 entradas + pack familiar' },
    { id: 'FAMILIA', titulo: 'En Familia', subtitulo: '4 entradas + pack familiar' },
    { id: 'CINEFILO', titulo: 'Modo Cinéfilo', subtitulo: '1 entrada IMAX/VIP' },
  ];

  readonly productosCategoriaPlan = computed<ProductoDulceria[]>(() => {
    const cat = this.categoriaDulceriaPlan();
    return CATALOGO_DULCERIA.filter((p) => p.categoria === cat);
  });

  readonly itemsDulceriaPlan = computed<ComboCarrito[]>(() => {
    const mapa = this.seleccionDulceria();
    return CATALOGO_DULCERIA.filter((p) => (mapa[p.id] ?? 0) > 0).map((p) => ({
      id: p.id,
      nombre: p.nombre,
      categoria: p.categoria,
      precio: p.precio,
      cantidad: mapa[p.id],
      detalle: p.incluye.join(' + '),
    }));
  });

  readonly cantidadDulceriaPlan = computed(() =>
    this.itemsDulceriaPlan().reduce((acc, item) => acc + item.cantidad, 0)
  );

  readonly resumenDulceriaPlan = computed(() => {
    const items = this.itemsDulceriaPlan();
    if (items.length === 0) return 'Sin productos de dulcería';
    return items.map((item) => `${item.cantidad}× ${item.nombre}`).join(', ');
  });

  readonly costoDulceriaBrutoPlan = computed(() => {
    if (!this.incluirDulceria()) return 0;
    return (
      Math.round(
        this.itemsDulceriaPlan().reduce((acc, item) => acc + item.precio * item.cantidad, 0) * 100
      ) / 100
    );
  });

  readonly costoDulceriaNetoPlan = computed(() => {
    const bruto = this.costoDulceriaBrutoPlan();
    const desc = this.experienciaService.descuentoDulceria();
    return Math.round(bruto * (1 - desc) * 100) / 100;
  });

  readonly planesRecomendados = computed<PlanRecomendado[]>(() => {
    const pelisMap = new Map(this.peliculas().map((p) => [p.id, p]));
    const cant = this.cantidadEntradas();
    const fmt = this.formatoPreferido();
    const pres = this.presupuestoMax();

    const costoDulceriaBruto = this.costoDulceriaBrutoPlan();
    const costoDulceriaNeto = this.costoDulceriaNetoPlan();

    return this.funciones()
      .filter(
        (f) =>
          f.activa &&
          f.asientosDisponibles >= cant &&
          (fmt === 'Cualquiera' || f.formato === fmt) &&
          (this.ocasionActiva() !== 'FAMILIA' ||
            pelisMap.get(f.peliculaId)?.clasificacion === 'APT' ||
            pelisMap.get(f.peliculaId)?.clasificacion === 'PG-13')
      )
      .map((funcion) => {
        const pelicula = pelisMap.get(funcion.peliculaId);
        if (!pelicula) return null;
        const costoEntradas = Math.round(funcion.precio * cant * 100) / 100;
        const totalEstimado = Math.round((costoEntradas + costoDulceriaNeto) * 100) / 100;
        return {
          funcion,
          pelicula,
          costoEntradas,
          costoDulceriaBruto,
          costoDulceriaNeto,
          totalEstimado,
          costoPorPersona: Math.round((totalEstimado / cant) * 100) / 100,
          dentroPresupuesto: totalEstimado <= pres,
        };
      })
      .filter((item): item is PlanRecomendado => item !== null)
      .sort((a, b) => {
        if (a.dentroPresupuesto !== b.dentroPresupuesto) {
          return a.dentroPresupuesto ? -1 : 1;
        }
        return Math.abs(pres - a.totalEstimado) - Math.abs(pres - b.totalEstimado);
      })
      .slice(0, 3);
  });

  readonly porcentajeBarraEntradas = computed(() => {
    const top = this.planesRecomendados()[0];
    if (!top) return 0;
    return Math.min(100, (top.costoEntradas / this.presupuestoMax()) * 100);
  });

  readonly porcentajeBarraDulceria = computed(() => {
    const top = this.planesRecomendados()[0];
    if (!top || !this.incluirDulceria()) return 0;
    const restante = Math.max(0, 100 - this.porcentajeBarraEntradas());
    const pct = (top.costoDulceriaNeto / this.presupuestoMax()) * 100;
    return Math.min(restante, pct);
  });

  readonly funcionSorpresa = computed(() => {
    const p = this.peliculaSorpresa();
    if (!p) return null;
    return (
      this.funciones()
        .filter((f) => f.peliculaId === p.id && f.activa && f.asientosDisponibles > 0)
        .sort((a, b) => a.fechaHora.localeCompare(b.fechaHora))[0] ?? null
    );
  });

  readonly detalleComparadorA = computed(() => this.construirComparador(this.peliculaAId()));
  readonly detalleComparadorB = computed(() => this.construirComparador(this.peliculaBId()));

  ngOnInit(): void {
    this.cargarDatos();
  }

  ngOnDestroy(): void {
    if (this.sorpresaTimer) {
      clearInterval(this.sorpresaTimer);
      this.sorpresaTimer = null;
    }
  }

  cargarDatos(): void {
    this.cargando.set(true);
    this.errorCarga.set(null);

    forkJoin({
      peliculas: this.carteleraService.listarPeliculasActivas(),
      funciones: this.carteleraService.listarFunciones(),
    }).subscribe({
      next: ({ peliculas, funciones }) => {
        this.peliculas.set(peliculas);
        this.funciones.set(funciones);
        if (peliculas.length > 0) {
          this.peliculaAId.set(peliculas[0].id);
          this.peliculaBId.set(peliculas[1]?.id ?? peliculas[0].id);
          this.peliculaSorpresa.set(peliculas[0]);
        }
        this.cargando.set(false);
      },
      error: () => {
        this.errorCarga.set('No se pudieron cargar los datos de cartelera.');
        this.cargando.set(false);
      },
    });
  }

  seleccionarOcasion(oc: OcasionId): void {
    this.ocasionActiva.set(oc);
    if (oc === 'PAREJA') {
      this.cantidadEntradas.set(2);
      this.presupuestoMax.set(160);
      this.formatoPreferido.set('Cualquiera');
    } else if (oc === 'AMIGOS') {
      this.cantidadEntradas.set(4);
      this.presupuestoMax.set(240);
      this.formatoPreferido.set('Cualquiera');
    } else if (oc === 'FAMILIA') {
      this.cantidadEntradas.set(4);
      this.presupuestoMax.set(220);
      this.formatoPreferido.set('Cualquiera');
    } else {
      this.cantidadEntradas.set(1);
      this.presupuestoMax.set(100);
      this.formatoPreferido.set('IMAX');
    }
    this.aplicarSugerenciaOcasion();
  }

  aplicarSugerenciaOcasion(): void {
    const oc = this.ocasionActiva();
    this.incluirDulceria.set(true);
    if (oc === 'PAREJA') {
      this.seleccionDulceria.set({ 'combo-pareja-dulce': 1 });
    } else if (oc === 'AMIGOS' || oc === 'FAMILIA') {
      this.seleccionDulceria.set({ 'pack-imax-familiar': 1 });
    } else {
      this.seleccionDulceria.set({ 'combo-individual-pro': 1 });
    }
  }

  cantidadProductoPlan(id: string): number {
    return this.seleccionDulceria()[id] ?? 0;
  }

  ajustarProductoPlan(id: string, delta: number): void {
    this.seleccionDulceria.update((mapa) => {
      const siguiente = Math.max(0, (mapa[id] ?? 0) + delta);
      if (siguiente === 0) {
        const copia = { ...mapa };
        delete copia[id];
        return copia;
      }
      return { ...mapa, [id]: siguiente };
    });
  }

  limpiarDulceriaPlan(): void {
    this.seleccionDulceria.set({});
  }

  cambiarEntradas(delta: number): void {
    this.cantidadEntradas.update((v) => Math.min(6, Math.max(1, v + delta)));
  }

  llevarPlanAReserva(plan: PlanRecomendado): void {
    if (this.incluirDulceria()) {
      this.experienciaService.reemplazarDulceria(this.itemsDulceriaPlan());
    } else {
      this.experienciaService.limpiarDulceria();
    }
    void this.router.navigate(['/reservar', plan.funcion.id]);
  }

  girarSorpresa(): void {
    const lista = this.peliculas();
    if (lista.length === 0 || this.girandoSorpresa()) return;

    this.girandoSorpresa.set(true);
    let pasos = 0;

    if (this.sorpresaTimer) clearInterval(this.sorpresaTimer);
    this.sorpresaTimer = setInterval(() => {
      const idx = Math.floor(Math.random() * lista.length);
      this.peliculaSorpresa.set(lista[idx]);
      pasos++;
      if (pasos >= 11) {
        if (this.sorpresaTimer) {
          clearInterval(this.sorpresaTimer);
          this.sorpresaTimer = null;
        }
        this.girandoSorpresa.set(false);
      }
    }, 90);
  }

  private construirComparador(peliculaId: number) {
    const pelicula = this.peliculas().find((p) => p.id === peliculaId);
    if (!pelicula) return null;
    const funcs = this.funciones()
      .filter((f) => f.peliculaId === peliculaId && f.activa)
      .sort((a, b) => a.fechaHora.localeCompare(b.fechaHora));
    const formatos = Array.from(new Set(funcs.map((f) => f.formato)));
    const precioMinimo = funcs.length > 0 ? Math.min(...funcs.map((f) => f.precio)) : 0;
    return {
      pelicula,
      formatos,
      precioMinimo,
      proximaFuncion: funcs[0] ?? null,
    };
  }
}
