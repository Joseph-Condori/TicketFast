import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { FuncionDto, PeliculaDto } from '../../core/models/ticketfast.models';
import { CarteleraService } from '../../core/services/cartelera.service';
import { PosterCanvasComponent } from '../../shared/components/poster-canvas.component';

interface PeliculaConFunciones {
  pelicula: PeliculaDto;
  funciones: FuncionDto[];
  formatos: string[];
  precioMinimo: number | null;
}

interface GrupoHorariosFecha {
  fecha: string;
  funciones: FuncionDto[];
}

@Component({
  selector: 'app-cartelera',
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe, CurrencyPipe, PosterCanvasComponent],
  template: `
    <div class="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
      @if (cargando()) {
        <div class="space-y-8">
          <div class="glass-card rounded-3xl p-6 sm:p-10">
            <div class="grid gap-8 lg:grid-cols-[1fr_260px] lg:items-center">
              <div class="space-y-4">
                <div class="skeleton-shimmer h-6 w-48 rounded-full"></div>
                <div class="skeleton-shimmer h-12 w-3/4 rounded-xl"></div>
                <div class="skeleton-shimmer h-16 w-full max-w-xl rounded-xl"></div>
                <div class="skeleton-shimmer h-11 w-56 rounded-xl"></div>
              </div>
              <div class="skeleton-shimmer hidden aspect-[2/3] w-64 rounded-2xl lg:block"></div>
            </div>
          </div>

          <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            @for (item of [1, 2, 3, 4]; track item) {
              <div class="glass-card overflow-hidden rounded-2xl">
                <div class="skeleton-shimmer aspect-[2/3] w-full"></div>
                <div class="space-y-3 p-5">
                  <div class="skeleton-shimmer h-3 w-24 rounded"></div>
                  <div class="skeleton-shimmer h-6 w-4/5 rounded"></div>
                  <div class="skeleton-shimmer h-9 w-full rounded"></div>
                </div>
              </div>
            }
          </div>
        </div>
      } @else if (error()) {
        <div class="glass-card rounded-2xl border border-crimson/40 p-10 text-center">
          <p class="text-base font-semibold text-red-300">{{ error() }}</p>
          <button type="button" (click)="cargarCartelera()" class="btn-crimson mt-4">
            Reintentar
          </button>
        </div>
      } @else {
        <div class="glass-panel mb-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 rounded-2xl px-4 py-2.5 text-xs text-zinc-200">
          <span class="inline-flex items-center gap-2">
            <svg class="h-4 w-4 text-amber-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Compra en 30 segundos</span>
          </span>
          <span class="inline-flex items-center gap-2">
            <svg class="h-4 w-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Cero comisiones de boletería</span>
          </span>
          <span class="inline-flex items-center gap-2">
            <svg class="h-4 w-4 text-crimson-glow" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4" />
            </svg>
            <span>Ingreso directo con e-Ticket QR</span>
          </span>
        </div>

        @if (heroActual(); as hero) {
          <section
            (mouseenter)="heroPausado.set(true)"
            (mouseleave)="heroPausado.set(false)"
            class="animate-fade-up glass-card relative mb-10 overflow-hidden rounded-3xl border border-white/[0.09]"
          >
            <div class="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#07080c] via-[#07080c]/88 to-crimson/20"></div>
            <div class="pointer-events-none absolute -right-12 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-amber-gold/15 blur-3xl"></div>
            <div class="pointer-events-none absolute right-24 top-12 h-64 w-64 rounded-full bg-crimson/20 blur-3xl"></div>

            <div class="relative grid gap-8 p-6 sm:p-10 lg:grid-cols-[1fr_270px] lg:items-center">
              <div>
                <div class="flex flex-wrap items-center gap-2.5">
                  <span class="rounded-full bg-gradient-to-r from-crimson to-red-700 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-white shadow-crimson-glow">
                    En cartelera hoy · Funciones activas
                  </span>
                  <span class="rounded-full border border-amber-gold/30 bg-amber-gold/10 px-3 py-1 text-xs font-semibold text-amber-gold">
                    ★ 4.9 · Elección del público
                  </span>
                  <span class="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 font-mono text-xs tabular-nums text-zinc-200">
                    {{ hero.pelicula.genero }} · {{ hero.pelicula.clasificacion }} · {{ hero.pelicula.duracionMin }} min
                  </span>
                  @for (fmt of hero.formatos; track fmt) {
                    <span class="rounded-md border border-white/15 bg-white/[0.06] px-2 py-0.5 font-mono text-[11px] font-bold text-zinc-100">
                      {{ fmt }}
                    </span>
                  }
                </div>

                <h1 class="mt-4 font-display text-3xl font-black tracking-tight text-white sm:text-5xl">
                  {{ hero.pelicula.titulo }}
                </h1>
                <p class="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-200 sm:text-base">
                  {{ hero.pelicula.sinopsis }}
                </p>
                <p class="mt-3 text-xs text-zinc-300">
                  Dirigida por <span class="font-semibold text-white">{{ hero.pelicula.director }}</span>
                </p>

                <div class="mt-7 flex flex-wrap items-center gap-3.5">
                  @if (hero.funciones.length > 0) {
                    <a
                      [routerLink]="['/reservar', hero.funciones[0].id]"
                      class="btn-crimson px-6 py-3 text-sm"
                    >
                      <span>Reservar ahora</span>
                      <span class="font-mono text-xs opacity-90">
                        {{ hero.funciones[0].fechaHora | date: 'HH:mm' }} · {{ hero.funciones[0].formato }}
                      </span>
                    </a>
                  }
                  <button
                    type="button"
                    (click)="abrirDetalle(hero)"
                    class="rounded-xl border border-white/15 bg-white/[0.05] px-5 py-3 text-sm font-semibold text-zinc-100 transition hover:bg-white/10"
                  >
                    Ver ficha y horarios
                  </button>
                  @if (hero.precioMinimo !== null) {
                    <span class="font-mono text-xs tabular-nums text-zinc-300">
                      Desde
                      <strong class="text-sm text-amber-gold">
                        {{ hero.precioMinimo | currency: 'PEN' : 'S/ ' : '1.2-2' }}
                      </strong>
                    </span>
                  }
                </div>
              </div>

              <div class="hidden justify-end lg:flex">
                <div class="relative aspect-[2/3] w-64 overflow-hidden rounded-2xl border border-white/20 bg-charcoal shadow-[0_25px_70px_-10px_rgba(0,0,0,0.95)] ring-1 ring-amber-gold/20">
                  @for (slide of destacadasHero(); track slide.pelicula.id; let i = $index) {
                    @if (heroIndice() === i) {
                      <app-poster-canvas [pelicula]="slide.pelicula" />
                    }
                  }
                </div>
              </div>
            </div>

            @if (destacadasHero().length > 1) {
              <div class="relative flex items-center justify-between border-t border-white/[0.07] bg-[#07080c]/45 px-6 py-3 sm:px-10">
                <div class="flex items-center gap-2">
                  @for (slide of destacadasHero(); track slide.pelicula.id; let i = $index) {
                    <button
                      type="button"
                      (click)="irAHero(i)"
                      [attr.aria-label]="'Ver estreno ' + slide.pelicula.titulo"
                      class="h-1.5 rounded-full transition-all duration-300"
                      [class]="
                        heroIndice() === i
                          ? 'w-8 bg-amber-gold'
                          : 'w-3 bg-white/20 hover:bg-white/40'
                      "
                    ></button>
                  }
                </div>

                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    (click)="anteriorHero()"
                    aria-label="Estreno anterior"
                    class="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-xs font-bold text-zinc-200 transition hover:bg-white/10"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    (click)="siguienteHero()"
                    aria-label="Siguiente estreno"
                    class="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-xs font-bold text-zinc-200 transition hover:bg-white/10"
                  >
                    →
                  </button>
                </div>
              </div>
            }
          </section>
        }

        <section id="cartelera-grid" class="glass-panel mb-7 rounded-2xl p-4">
          <div class="grid gap-3 md:grid-cols-[1fr_180px_190px]">
            <div class="relative">
              <label for="buscador" class="sr-only">Buscar película</label>
              <svg
                class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="2"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                id="buscador"
                type="search"
                [ngModel]="busqueda()"
                (ngModelChange)="busqueda.set($event)"
                placeholder="Buscar por título, director o género..."
                class="input-cinema pl-10"
              />
            </div>

            <div>
              <label for="filtro-formato" class="sr-only">Filtrar por formato</label>
              <select
                id="filtro-formato"
                [ngModel]="formatoSeleccionado()"
                (ngModelChange)="formatoSeleccionado.set($event)"
                class="input-cinema"
              >
                <option value="TODOS">Todos los formatos</option>
                @for (fmt of formatosDisponibles(); track fmt) {
                  <option [value]="fmt">{{ fmt }}</option>
                }
              </select>
            </div>

            <div>
              <label for="filtro-fecha" class="sr-only">Filtrar por fecha</label>
              <select
                id="filtro-fecha"
                [ngModel]="fechaSeleccionada()"
                (ngModelChange)="fechaSeleccionada.set($event)"
                class="input-cinema"
              >
                <option value="TODAS">Todas las fechas</option>
                @for (fecha of fechasDisponibles(); track fecha) {
                  <option [value]="fecha">{{ fecha | date: 'EEE d MMM' }}</option>
                }
              </select>
            </div>
          </div>

          <div class="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              (click)="generoSeleccionado.set('TODOS')"
              class="shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition"
              [class]="
                generoSeleccionado() === 'TODOS'
                  ? 'bg-crimson text-white shadow-crimson-glow'
                  : 'border border-white/10 bg-white/[0.04] text-zinc-300 hover:text-white'
              "
            >
              Todos
            </button>
            @for (genero of generosDisponibles(); track genero) {
              <button
                type="button"
                (click)="generoSeleccionado.set(genero)"
                class="shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition"
                [class]="
                  generoSeleccionado() === genero
                    ? 'bg-crimson text-white shadow-crimson-glow'
                    : 'border border-white/10 bg-white/[0.04] text-zinc-300 hover:text-white'
                "
              >
                {{ genero }}
              </button>
            }
          </div>

          <div class="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] px-1 pt-2.5 text-xs">
            <div class="flex flex-wrap items-center gap-2.5">
              <p class="font-medium text-zinc-300">
                <span class="font-mono font-bold text-white">{{ peliculasFiltradas().length }}</span>
                {{ peliculasFiltradas().length === 1 ? 'película disponible' : 'películas disponibles' }}
              </p>
              @if (sedeSeleccionada(); as sede) {
                <button
                  type="button"
                  (click)="sedeSeleccionada.set(null)"
                  class="inline-flex items-center gap-1.5 rounded-full border border-amber-gold/40 bg-amber-gold/15 px-3 py-0.5 text-[11px] font-semibold text-amber-gold transition hover:bg-amber-gold/25"
                >
                  <span>Sede seleccionada: TicketFast {{ sede }}</span>
                  <span>×</span>
                </button>
              }
            </div>
            @if (hayFiltrosActivos()) {
              <button
                type="button"
                (click)="limpiarFiltros()"
                class="font-semibold text-amber-gold transition hover:text-amber-gold-soft"
              >
                Limpiar filtros
              </button>
            }
          </div>
        </section>

        @if (sedeSeleccionada(); as sede) {
          <div class="mb-5 flex items-center justify-start">
            <span class="inline-flex items-center gap-2 rounded-full border border-amber-gold/40 bg-amber-gold/10 px-3.5 py-1.5 text-xs font-semibold text-amber-gold">
              <span>Sede seleccionada: TicketFast {{ sede }} · Todas las salas activas</span>
              <button
                type="button"
                (click)="limpiarSede()"
                aria-label="Quitar filtro de sede"
                class="ml-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-gold/20 text-[11px] font-bold text-amber-gold transition hover:bg-amber-gold hover:text-obsidian"
              >
                ×
              </button>
            </span>
          </div>
        }

        @if (peliculasFiltradas().length === 0) {
          <div class="glass-card rounded-2xl p-10 text-center">
            <p class="text-base font-medium text-zinc-200">
              No encontramos películas con los filtros seleccionados.
            </p>
            <button type="button" (click)="limpiarFiltros()" class="btn-gold mt-4">
              Limpiar filtros
            </button>
          </div>
        } @else {
          <section class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            @for (item of peliculasFiltradas(); track item.pelicula.id; let idx = $index) {
              <article class="glass-card group flex flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-gold/30 hover:shadow-[0_24px_55px_-12px_rgba(220,38,38,0.2)]">
                <div class="relative aspect-[2/3] overflow-hidden bg-charcoal">
                  <div class="h-full w-full transition-transform duration-500 ease-out group-hover:scale-105">
                    <app-poster-canvas [pelicula]="item.pelicula" />
                  </div>
                  <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-cinema-card via-transparent to-black/25"></div>
                  <div class="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
                    <div class="flex items-center gap-1.5">
                      @if (item.pelicula.destacada || idx === 0) {
                        <span class="rounded-md bg-crimson px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                          Estreno
                        </span>
                      } @else if (idx <= 2) {
                        <span class="rounded-md bg-amber-gold px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-obsidian">
                          Más vista
                        </span>
                      }
                      <span class="rounded-md border border-amber-gold/30 bg-[#07080c]/75 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-gold backdrop-blur-md">
                        {{ item.pelicula.clasificacion }}
                      </span>
                    </div>
                    <span class="rounded-md border border-white/10 bg-[#07080c]/75 px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-zinc-200 backdrop-blur-md">
                      {{ item.pelicula.duracionMin }} min
                    </span>
                  </div>

                  @if (item.formatos.length > 0) {
                    <div class="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
                      @for (fmt of item.formatos; track fmt) {
                        <span class="rounded bg-[#07080c]/80 px-2 py-0.5 font-mono text-[10px] font-bold text-zinc-100 backdrop-blur-md">
                          {{ fmt }}
                        </span>
                      }
                    </div>
                  }
                </div>

                <div class="flex flex-1 flex-col p-5">
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-crimson-glow">
                      {{ item.pelicula.genero }}
                    </span>
                    <button
                      type="button"
                      (click)="abrirDetalle(item)"
                      class="text-[11px] font-semibold text-amber-gold transition hover:text-amber-gold-soft"
                    >
                      Ver detalle
                    </button>
                  </div>

                  <h2 class="mt-1 font-display text-xl font-bold text-white transition group-hover:text-amber-gold-soft">
                    {{ item.pelicula.titulo }}
                  </h2>
                  <p class="mt-2 line-clamp-2 min-h-[2.25rem] text-xs leading-relaxed text-zinc-300">
                    {{ item.pelicula.sinopsis }}
                  </p>

                  <div class="mt-auto border-t border-white/[0.08] pt-4">
                    <p class="mb-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-zinc-300">
                      Horarios disponibles · elige uno para reservar
                    </p>
                    @if (item.funciones.length === 0) {
                      <p class="text-xs text-zinc-400">Sin funciones programadas para esta fecha.</p>
                    } @else {
                      <div class="flex flex-wrap gap-2">
                        @for (funcion of item.funciones.slice(0, 4); track funcion.id) {
                          <a
                            [routerLink]="['/reservar', funcion.id]"
                            class="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-crimson/70 hover:bg-crimson/20 hover:text-white"
                          >
                            <span
                              class="h-1.5 w-1.5 rounded-full"
                              [class]="disponibilidadColor(funcion.asientosDisponibles)"
                            ></span>
                            <span class="font-mono font-bold tabular-nums text-white">
                              {{ funcion.fechaHora | date: 'HH:mm' }}
                            </span>
                            <span class="text-[10px] font-semibold text-amber-gold">{{ funcion.formato }}</span>
                            <span class="font-mono text-[10px] text-zinc-300">
                              {{ funcion.precio | currency: 'PEN' : 'S/ ' : '1.0-0' }}
                            </span>
                          </a>
                        }
                      </div>
                    }
                  </div>
                </div>
              </article>
            }
          </section>
        }

        <section class="mt-16">
          <div class="mb-6">
            <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-gold">
              Curaduría TicketFast
            </span>
            <h2 class="mt-1 font-display text-2xl font-extrabold text-white sm:text-3xl">
              Recomendaciones y Funciones Más Buscadas
            </h2>
          </div>

          <div class="grid gap-5 md:grid-cols-3">
            <button
              type="button"
              (click)="aplicarFormatoRapido('IMAX')"
              class="glass-card rounded-2xl border border-white/[0.08] p-6 text-left transition hover:border-amber-gold/35"
            >
              <span class="font-mono text-[11px] font-bold text-amber-gold">FORMATO IMAX</span>
              <h3 class="mt-2 font-display text-lg font-bold text-white">Ideal para IMAX Laser</h3>
              <p class="mt-2 text-xs leading-relaxed text-zinc-300">
                Películas con fotografía épica y sonido envolvente 360° en pantalla gigante.
              </p>
              <span class="mt-4 inline-block text-xs font-bold text-amber-gold">Filtrar IMAX →</span>
            </button>

            <button
              type="button"
              (click)="aplicarFormatoRapido('VIP')"
              class="glass-card rounded-2xl border border-white/[0.08] p-6 text-left transition hover:border-amber-gold/35"
            >
              <span class="font-mono text-[11px] font-bold text-crimson-glow">SALA VIP</span>
              <h3 class="mt-2 font-display text-lg font-bold text-white">Plan Nocturno en Sala VIP</h3>
              <p class="mt-2 text-xs leading-relaxed text-zinc-300">
                Funciones nocturnas con menos butacas por fila y ambiente más íntimo.
              </p>
              <span class="mt-4 inline-block text-xs font-bold text-crimson-glow">Filtrar VIP →</span>
            </button>

            <button
              type="button"
              (click)="limpiarFiltros()"
              class="glass-card rounded-2xl border border-white/[0.08] p-6 text-left transition hover:border-amber-gold/35"
            >
              <span class="font-mono text-[11px] font-bold text-emerald-400">TOP AUDIENCIA</span>
              <h3 class="mt-2 font-display text-lg font-bold text-white">Favoritas del Público</h3>
              <p class="mt-2 text-xs leading-relaxed text-zinc-300">
                Explora todas las funciones activas de hoy, mañana y fin de semana sin filtros.
              </p>
              <span class="mt-4 inline-block text-xs font-bold text-emerald-400">Ver todas →</span>
            </button>
          </div>
        </section>

        <section class="glass-card mt-10 rounded-3xl border border-white/[0.08] p-6 sm:p-8">
          <div class="grid gap-8 lg:grid-cols-2">
            <div>
              <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-gold">
                Beneficios Online
              </span>
              <h3 class="mt-1 font-display text-xl font-bold text-white">
                Promociones de Boletería Activas
              </h3>
              <ul class="mt-4 space-y-2 text-xs text-zinc-200">
                <li>✓ <strong class="text-white">S/ 0.00 de comisión</strong> en todas las compras digitales.</li>
                <li>✓ <strong class="text-white">Descuento Club Plus (15%) / Black (25%)</strong> aplicado en combos de dulcería.</li>
                <li>✓ <strong class="text-white">Cancelación directa</strong> desde Mis Reservas con liberación inmediata de asientos.</li>
              </ul>
            </div>

            <div class="border-t border-white/10 pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-gold">
                Guía Rápida
              </span>
              <h3 class="mt-1 font-display text-xl font-bold text-white">
                Clasificaciones y Formatos
              </h3>
              <div class="mt-4 grid grid-cols-2 gap-3 text-xs text-zinc-300">
                <div>
                  <p class="font-mono font-bold text-white">APT</p>
                  <p>Apta para todo público.</p>
                </div>
                <div>
                  <p class="font-mono font-bold text-white">PG-13 / +14</p>
                  <p>Recomendada para mayores de 13/14 años.</p>
                </div>
                <div>
                  <p class="font-mono font-bold text-amber-gold">IMAX / 3D</p>
                  <p>Gran formato láser y profundidad 3D.</p>
                </div>
                <div>
                  <p class="font-mono font-bold text-amber-gold">2D / VIP</p>
                  <p>Proyección clásica o sala reclinable.</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      }
    </div>

    @if (peliculaDetalle(); as det) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        (click)="peliculaDetalle.set(null)"
      >
        <div
          class="animate-fade-up glass-card max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/15 p-6 sm:p-8"
          (click)="$event.stopPropagation()"
        >
          <div class="grid gap-6 md:grid-cols-[220px_1fr]">
            <div class="mx-auto aspect-[2/3] w-48 overflow-hidden rounded-2xl border border-white/15 bg-charcoal md:w-full">
              <app-poster-canvas [pelicula]="det.pelicula" />
            </div>

            <div>
              <div class="flex items-start justify-between gap-3">
                <div>
                  <span class="text-xs font-bold uppercase tracking-wider text-amber-gold">
                    {{ det.pelicula.genero }}
                  </span>
                  <h3 class="mt-1 font-display text-2xl font-extrabold text-white sm:text-3xl">
                    {{ det.pelicula.titulo }}
                  </h3>
                </div>
                <button
                  type="button"
                  (click)="peliculaDetalle.set(null)"
                  aria-label="Cerrar ficha"
                  class="rounded-lg p-1.5 text-zinc-300 transition hover:bg-white/10 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <div class="mt-3 flex flex-wrap gap-2 text-xs text-zinc-200">
                <span class="rounded-md border border-amber-gold/30 bg-amber-gold/10 px-2.5 py-0.5 font-mono font-bold text-amber-gold">
                  {{ det.pelicula.clasificacion }}
                </span>
                <span class="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono">
                  {{ det.pelicula.duracionMin }} min
                </span>
                <span class="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-0.5">
                  Dir. {{ det.pelicula.director }}
                </span>
              </div>

              <p class="mt-4 text-sm leading-relaxed text-zinc-200">
                {{ det.pelicula.sinopsis }}
              </p>

              <div class="mt-6 border-t border-white/10 pt-4">
                <h4 class="text-xs font-bold uppercase tracking-wider text-zinc-300">
                  Funciones programadas
                </h4>

                @if (gruposDetalle().length === 0) {
                  <p class="mt-3 text-xs text-zinc-400">No hay funciones activas disponibles.</p>
                } @else {
                  <div class="mt-3 space-y-3">
                    @for (grupo of gruposDetalle(); track grupo.fecha) {
                      <div>
                        <p class="mb-2 text-xs font-semibold capitalize text-amber-gold">
                          {{ grupo.fecha | date: 'EEEE d MMM' }}
                        </p>
                        <div class="flex flex-wrap gap-2">
                          @for (f of grupo.funciones; track f.id) {
                            <a
                              [routerLink]="['/reservar', f.id]"
                              (click)="peliculaDetalle.set(null)"
                              class="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2 text-xs font-medium text-zinc-100 transition hover:border-crimson hover:bg-crimson/20"
                            >
                              <span
                                class="h-1.5 w-1.5 rounded-full"
                                [class]="disponibilidadColor(f.asientosDisponibles)"
                              ></span>
                              <span class="font-mono font-bold">{{ f.fechaHora | date: 'HH:mm' }}</span>
                              <span class="text-amber-gold">{{ f.formato }}</span>
                              <span class="text-zinc-300">{{ f.salaNombre }}</span>
                              <span class="font-mono font-semibold text-white">
                                {{ f.precio | currency: 'PEN' : 'S/ ' : '1.2-2' }}
                              </span>
                            </a>
                          }
                        </div>
                      </div>
                    }
                  </div>
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class CarteleraComponent implements OnInit {
  private readonly carteleraService = inject(CarteleraService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly peliculas = signal<PeliculaDto[]>([]);
  readonly funciones = signal<FuncionDto[]>([]);
  readonly cargando = signal(true);
  readonly error = signal<string | null>(null);

  readonly busqueda = signal('');
  readonly generoSeleccionado = signal('TODOS');
  readonly formatoSeleccionado = signal('TODOS');
  readonly fechaSeleccionada = signal('TODAS');
  readonly sedeSeleccionada = signal<string | null>(null);

  readonly heroIndice = signal(0);
  readonly heroPausado = signal(false);
  readonly peliculaDetalle = signal<PeliculaConFunciones | null>(null);

  readonly hayFiltrosActivos = computed(
    () =>
      this.busqueda().trim().length > 0 ||
      this.generoSeleccionado() !== 'TODOS' ||
      this.formatoSeleccionado() !== 'TODOS' ||
      this.fechaSeleccionada() !== 'TODAS' ||
      this.sedeSeleccionada() !== null
  );

  readonly generosDisponibles = computed(() =>
    Array.from(new Set(this.peliculas().map((p) => p.genero))).sort()
  );

  readonly formatosDisponibles = computed(() =>
    Array.from(new Set(this.funciones().map((f) => f.formato))).sort()
  );

  readonly fechasDisponibles = computed(() =>
    Array.from(new Set(this.funciones().map((f) => f.fechaHora.slice(0, 10)))).sort()
  );

  readonly destacadasHero = computed<PeliculaConFunciones[]>(() => {
    const lista = this.peliculas();
    if (lista.length === 0) return [];
    const ordenadas = [...lista].sort((a, b) => Number(b.destacada) - Number(a.destacada));
    return ordenadas.slice(0, 3).map((pelicula) => this.enriquecerPelicula(pelicula, 'TODOS', 'TODAS'));
  });

  readonly heroActual = computed<PeliculaConFunciones | null>(() => {
    const slides = this.destacadasHero();
    if (slides.length === 0) return null;
    const idx = this.heroIndice() % slides.length;
    return slides[idx];
  });

  readonly peliculasFiltradas = computed<PeliculaConFunciones[]>(() => {
    const termino = this.busqueda().trim().toLowerCase();
    const genero = this.generoSeleccionado();
    const formato = this.formatoSeleccionado();
    const fecha = this.fechaSeleccionada();

    return this.peliculas()
      .filter((p) => {
        const coincideTexto =
          !termino ||
          p.titulo.toLowerCase().includes(termino) ||
          p.director.toLowerCase().includes(termino) ||
          p.genero.toLowerCase().includes(termino);
        const coincideGenero = genero === 'TODOS' || p.genero === genero;
        return coincideTexto && coincideGenero;
      })
      .map((pelicula) => this.enriquecerPelicula(pelicula, formato, fecha))
      .filter((item) => (fecha === 'TODAS' && formato === 'TODOS') || item.funciones.length > 0);
  });

  readonly gruposDetalle = computed<GrupoHorariosFecha[]>(() => {
    const detalle = this.peliculaDetalle();
    if (!detalle) return [];
    const mapa = new Map<string, FuncionDto[]>();
    for (const f of detalle.funciones) {
      const fecha = f.fechaHora.slice(0, 10);
      const lista = mapa.get(fecha) ?? [];
      lista.push(f);
      mapa.set(fecha, lista);
    }
    return Array.from(mapa.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([fecha, funcs]) => ({
        fecha,
        funciones: [...funcs].sort((a, b) => a.fechaHora.localeCompare(b.fechaHora)),
      }));
  });

  ngOnInit(): void {
    const qp = this.route.snapshot.queryParams;
    const fmt = qp['formato'] as string | undefined;
    const sede = qp['sede'] as string | undefined;
    if (fmt) this.formatoSeleccionado.set(fmt);
    if (sede) this.sedeSeleccionada.set(sede);

    this.cargarCartelera();
    const timer = setInterval(() => {
      if (!this.heroPausado() && this.destacadasHero().length > 1) {
        this.siguienteHero();
      }
    }, 8000);
    this.destroyRef.onDestroy(() => clearInterval(timer));
  }

  cargarCartelera(): void {
    this.cargando.set(true);
    this.error.set(null);

    forkJoin({
      peliculas: this.carteleraService.listarPeliculasActivas(),
      funciones: this.carteleraService.listarFunciones(),
    }).subscribe({
      next: ({ peliculas, funciones }) => {
        this.peliculas.set(peliculas);
        this.funciones.set(funciones);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudo cargar la cartelera. Verifica que el backend esté activo.');
        this.cargando.set(false);
      },
    });
  }

  irAHero(index: number): void {
    this.heroIndice.set(index);
  }

  siguienteHero(): void {
    const total = this.destacadasHero().length;
    if (total <= 1) return;
    this.heroIndice.update((i) => (i + 1) % total);
  }

  anteriorHero(): void {
    const total = this.destacadasHero().length;
    if (total <= 1) return;
    this.heroIndice.update((i) => (i - 1 + total) % total);
  }

  abrirDetalle(item: PeliculaConFunciones): void {
    const todas = this.enriquecerPelicula(item.pelicula, 'TODOS', 'TODAS');
    this.peliculaDetalle.set(todas);
  }

  limpiarSede(): void {
    this.sedeSeleccionada.set(null);
    void this.router.navigate([], {
      queryParams: { sede: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  limpiarFiltros(): void {
    this.busqueda.set('');
    this.generoSeleccionado.set('TODOS');
    this.formatoSeleccionado.set('TODOS');
    this.fechaSeleccionada.set('TODAS');
    this.limpiarSede();
  }

  aplicarFormatoRapido(formato: string): void {
    this.formatoSeleccionado.set(formato);
    document.getElementById('cartelera-grid')?.scrollIntoView({ behavior: 'smooth' });
  }

  disponibilidadColor(disponibles: number): string {
    if (disponibles >= 15) return 'bg-emerald-400';
    if (disponibles >= 5) return 'bg-amber-gold';
    return 'bg-crimson-glow';
  }

  private enriquecerPelicula(
    pelicula: PeliculaDto,
    formato: string,
    fecha: string
  ): PeliculaConFunciones {
    const todasPelicula = this.funciones().filter((f) => f.peliculaId === pelicula.id);
    const filtradas = todasPelicula
      .filter(
        (f) =>
          (formato === 'TODOS' || f.formato === formato) &&
          (fecha === 'TODAS' || f.fechaHora.startsWith(fecha))
      )
      .sort((a, b) => a.fechaHora.localeCompare(b.fechaHora));

    const formatos = Array.from(new Set(todasPelicula.map((f) => f.formato)));
    const precioMinimo =
      todasPelicula.length > 0 ? Math.min(...todasPelicula.map((f) => f.precio)) : null;

    return {
      pelicula,
      funciones: filtradas,
      formatos,
      precioMinimo,
    };
  }
}
