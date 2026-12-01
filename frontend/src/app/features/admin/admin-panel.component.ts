import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import {
  ApiErrorResponse,
  DashboardAdminDto,
  FuncionDto,
  PeliculaDto,
  Rol,
  SalaDto,
  TipoSala,
  UsuarioDto,
} from '../../core/models/ticketfast.models';
import { AdminService } from '../../core/services/admin.service';

type AdminTab = 'dashboard' | 'peliculas' | 'salas' | 'funciones' | 'usuarios';

interface ResumenFormato {
  formato: string;
  cantidadFunciones: number;
  porcentajeFunciones: number;
  ocupacionPromedio: number;
}

@Component({
  selector: 'app-admin-panel',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, CurrencyPipe, DatePipe, DecimalPipe],
  template: `
    <div class="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <div class="flex flex-col gap-6 lg:flex-row lg:items-start">
        <aside class="glass-card rounded-2xl p-4 lg:sticky lg:top-24 lg:w-64 lg:shrink-0">
          <div class="border-b border-white/10 pb-4">
            <span class="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-gold">
              Consola Operativa
            </span>
            <h1 class="mt-1 font-display text-xl font-extrabold text-white">Panel TicketFast</h1>
            <div class="mt-2 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
              <span class="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400"></span>
              <span>Operación en vivo · Perfil activo</span>
            </div>
          </div>

          <nav class="mt-4 flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
            <button
              type="button"
              (click)="tabActiva.set('dashboard')"
              class="flex shrink-0 items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition"
              [class]="
                tabActiva() === 'dashboard'
                  ? 'bg-crimson text-white shadow-crimson-glow'
                  : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
              "
            >
              <span class="flex items-center gap-2.5">
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />
                </svg>
                <span>Dashboard</span>
              </span>
            </button>

            <button
              type="button"
              (click)="tabActiva.set('peliculas')"
              class="flex shrink-0 items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition"
              [class]="
                tabActiva() === 'peliculas'
                  ? 'bg-crimson text-white shadow-crimson-glow'
                  : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
              "
            >
              <span class="flex items-center gap-2.5">
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4" />
                </svg>
                <span>Películas</span>
              </span>
              <span class="rounded-md bg-black/30 px-1.5 py-0.5 font-mono text-[10px]">
                {{ peliculas().length }}
              </span>
            </button>

            <button
              type="button"
              (click)="tabActiva.set('salas')"
              class="flex shrink-0 items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition"
              [class]="
                tabActiva() === 'salas'
                  ? 'bg-crimson text-white shadow-crimson-glow'
                  : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
              "
            >
              <span class="flex items-center gap-2.5">
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 10h16M6 14h12M8 18h8" />
                </svg>
                <span>Salas / Butacas</span>
              </span>
              <span class="rounded-md bg-black/30 px-1.5 py-0.5 font-mono text-[10px]">
                {{ salas().length }}
              </span>
            </button>

            <button
              type="button"
              (click)="tabActiva.set('funciones')"
              class="flex shrink-0 items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition"
              [class]="
                tabActiva() === 'funciones'
                  ? 'bg-crimson text-white shadow-crimson-glow'
                  : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
              "
            >
              <span class="flex items-center gap-2.5">
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Funciones</span>
              </span>
              <span class="rounded-md bg-black/30 px-1.5 py-0.5 font-mono text-[10px]">
                {{ funciones().length }}
              </span>
            </button>

            <button
              type="button"
              (click)="tabActiva.set('usuarios')"
              class="flex shrink-0 items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition"
              [class]="
                tabActiva() === 'usuarios'
                  ? 'bg-crimson text-white shadow-crimson-glow'
                  : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
              "
            >
              <span class="flex items-center gap-2.5">
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                <span>Usuarios</span>
              </span>
              <span class="rounded-md bg-black/30 px-1.5 py-0.5 font-mono text-[10px]">
                {{ usuarios().length }}
              </span>
            </button>
          </nav>

          <div class="mt-4 border-t border-white/10 pt-4">
            <button
              type="button"
              (click)="cargarTodo()"
              [disabled]="cargando()"
              class="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-zinc-200 transition hover:border-amber-gold/50 hover:text-amber-gold disabled:opacity-50"
            >
              {{ cargando() ? 'Sincronizando...' : 'Actualizar datos' }}
            </button>
          </div>
        </aside>

        <div class="min-w-0 flex-1">
          @if (mensajeExito()) {
            <div class="mb-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
              {{ mensajeExito() }}
            </div>
          }

          @if (errorGeneral()) {
            <div class="mb-6 rounded-xl border border-crimson/40 bg-crimson/10 px-4 py-3 text-sm text-red-200">
              {{ errorGeneral() }}
            </div>
          }

          @if (cargando() && !dashboard()) {
            <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              @for (item of [1, 2, 3, 4]; track item) {
                <div class="glass-card rounded-2xl p-5">
                  <div class="skeleton-shimmer h-3 w-28 rounded"></div>
                  <div class="skeleton-shimmer mt-4 h-9 w-24 rounded"></div>
                  <div class="skeleton-shimmer mt-2 h-3 w-36 rounded"></div>
                </div>
              }
            </div>
          } @else {
            @if (tabActiva() === 'dashboard' && dashboard(); as dash) {
              <section class="animate-fade-up grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div class="glass-card rounded-2xl border-t-2 border-t-amber-gold/70 p-5">
                  <div class="flex items-center justify-between">
                    <p class="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                      Ocupación promedio
                    </p>
                    <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-gold/15 text-amber-gold">
                      <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                      </svg>
                    </span>
                  </div>
                  <p class="mt-3 font-mono text-3xl font-black tabular-nums text-amber-gold">
                    {{ dash.ocupacionPromedioPorcentaje | number: '1.1-2' }}%
                  </p>
                  <p class="mt-1 text-xs text-zinc-400">Promedio global en salas</p>
                </div>

                <div class="glass-card rounded-2xl border-t-2 border-t-white/40 p-5">
                  <div class="flex items-center justify-between">
                    <p class="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                      Entradas vendidas
                    </p>
                    <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-zinc-200">
                      <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                      </svg>
                    </span>
                  </div>
                  <p class="mt-3 font-mono text-3xl font-black tabular-nums text-white">
                    {{ dash.entradasVendidas }}
                  </p>
                  <p class="mt-1 text-xs text-zinc-400">Butacas confirmadas</p>
                </div>

                <div class="glass-card rounded-2xl border-t-2 border-t-emerald-400/70 p-5">
                  <div class="flex items-center justify-between">
                    <p class="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                      Ingresos simulados
                    </p>
                    <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
                      <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1" />
                      </svg>
                    </span>
                  </div>
                  <p class="mt-3 font-mono text-3xl font-black tabular-nums text-emerald-400">
                    {{ dash.ingresosSimuladosTotales | currency: 'PEN' : 'S/ ' : '1.2-2' }}
                  </p>
                  <p class="mt-1 text-xs text-zinc-400">Facturación acumulada</p>
                </div>

                <div class="glass-card rounded-2xl border-t-2 border-t-crimson/80 p-5">
                  <div class="flex items-center justify-between">
                    <p class="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                      Funciones activas
                    </p>
                    <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-crimson/20 text-crimson-glow">
                      <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4" />
                      </svg>
                    </span>
                  </div>
                  <p class="mt-3 font-mono text-3xl font-black tabular-nums text-crimson-glow">
                    {{ dash.funcionesActivas }}
                  </p>
                  <p class="mt-1 text-xs text-zinc-400">
                    {{ dash.peliculasActivas }} películas · {{ dash.usuariosRegistrados }} usuarios
                  </p>
                </div>
              </section>

              <section class="mt-6 grid gap-6 xl:grid-cols-[1.45fr_0.9fr]">
                <div class="glass-card rounded-2xl p-6">
                  <div class="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 class="font-display text-lg font-bold text-white">
                        Top Funciones con Mayor Ocupación
                      </h2>
                      <p class="text-xs text-zinc-300">
                        Ordenadas por porcentaje de ocupación y entradas vendidas.
                      </p>
                    </div>
                    <span class="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-xs text-zinc-300">
                      {{ reportesOrdenados().length }} funciones
                    </span>
                  </div>

                  @if (reportesOrdenados().length === 0) {
                    <p class="py-8 text-center text-sm text-zinc-400">No hay funciones registradas.</p>
                  } @else {
                    <div class="space-y-3">
                      @for (rep of reportesOrdenados(); track rep.funcionId) {
                        <div class="rounded-xl border border-white/[0.07] bg-charcoal/70 p-4 transition hover:border-white/15 hover:bg-charcoal">
                          <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <p class="text-sm font-bold text-white">{{ rep.peliculaTitulo }}</p>
                              <p class="font-mono text-xs tabular-nums text-zinc-300">
                                {{ rep.salaNombre }} · {{ rep.fechaHora | date: 'EEE d MMM, HH:mm' }}
                              </p>
                            </div>
                            <div class="flex items-center gap-3 text-right font-mono text-xs tabular-nums">
                              @if (rep.totalCalificaciones > 0 && rep.promedioCalificacion !== null) {
                                <span class="rounded-md border border-amber-gold/30 bg-amber-gold/10 px-2 py-0.5 font-semibold text-amber-gold">
                                  ★ {{ rep.promedioCalificacion | number: '1.1-2' }}/20
                                </span>
                              }
                              <span class="font-semibold text-zinc-200">
                                {{ rep.asientosVendidos }}/{{ rep.capacidadTotal }}
                              </span>
                              <span class="font-bold text-emerald-400">
                                {{ rep.ingresosSimulados | currency: 'PEN' : 'S/ ' : '1.2-2' }}
                              </span>
                            </div>
                          </div>

                          <div class="flex items-center gap-3">
                            <div class="h-2.5 flex-1 overflow-hidden rounded-full bg-obsidian">
                              <div
                                class="h-full rounded-full bg-gradient-to-r from-crimson to-amber-gold transition-all duration-700 ease-out"
                                [style.width.%]="rep.porcentajeOcupacion"
                              ></div>
                            </div>
                            <span class="w-12 text-right font-mono text-xs font-bold tabular-nums text-amber-gold">
                              {{ rep.porcentajeOcupacion | number: '1.1-1' }}%
                            </span>
                          </div>
                        </div>
                      }
                    </div>
                  }
                </div>

                <div class="glass-card h-fit rounded-2xl p-6">
                  <h2 class="font-display text-lg font-bold text-white">
                    Resumen por Formato
                  </h2>
                  <p class="mt-1 text-xs text-zinc-300">
                    Distribución de programación y ocupación promedio.
                  </p>

                  <div class="mt-5 space-y-4">
                    @for (fmt of resumenFormatos(); track fmt.formato) {
                      <div class="rounded-xl border border-white/[0.07] bg-charcoal/70 p-4">
                        <div class="flex items-center justify-between text-xs">
                          <span class="font-mono font-bold text-amber-gold">{{ fmt.formato }}</span>
                          <span class="font-mono text-zinc-200">
                            {{ fmt.cantidadFunciones }} func. · {{ fmt.ocupacionPromedio | number: '1.1-1' }}% ocup.
                          </span>
                        </div>
                        <div class="mt-2 h-2 w-full overflow-hidden rounded-full bg-obsidian">
                          <div
                            class="h-full rounded-full bg-gradient-to-r from-amber-gold to-crimson transition-all duration-700"
                            [style.width.%]="fmt.porcentajeFunciones"
                          ></div>
                        </div>
                      </div>
                    }
                  </div>
                </div>
              </section>
            }

            @if (tabActiva() === 'peliculas') {
              <section class="glass-card rounded-2xl p-6">
                <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 class="font-display text-lg font-bold text-white">Catálogo de Películas</h2>
                    <p class="text-xs text-zinc-300">
                      Administra los estrenos en cartelera, duración, clasificación y póster asignado.
                    </p>
                  </div>
                  <div class="flex flex-wrap items-center gap-2.5">
                    <input
                      type="search"
                      [ngModel]="filtroPeliculas()"
                      (ngModelChange)="filtroPeliculas.set($event)"
                      placeholder="Buscar película..."
                      class="input-cinema w-52 py-2 text-xs"
                    />
                    <button type="button" (click)="abrirModalPelicula()" class="btn-crimson py-2 text-xs">
                      + Nueva Película
                    </button>
                  </div>
                </div>

                <div class="overflow-x-auto">
                  <table class="w-full text-left text-sm">
                    <thead class="border-b border-white/10 text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                      <tr>
                        <th class="pb-3 pr-4">Título</th>
                        <th class="pb-3 pr-4">Género</th>
                        <th class="pb-3 pr-4">Duración</th>
                        <th class="pb-3 pr-4">Estreno</th>
                        <th class="pb-3 pr-4">Estado</th>
                        <th class="pb-3 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-white/[0.06]">
                      @for (p of peliculasFiltradas(); track p.id) {
                        <tr class="hover:bg-white/[0.03]">
                          <td class="py-3.5 pr-4">
                            <p class="font-semibold text-white">{{ p.titulo }}</p>
                            <p class="text-xs text-zinc-300">{{ p.director }} · {{ p.clasificacion }}</p>
                          </td>
                          <td class="py-3.5 pr-4 text-xs text-zinc-200">{{ p.genero }}</td>
                          <td class="py-3.5 pr-4 font-mono text-xs text-zinc-200">{{ p.duracionMin }} min</td>
                          <td class="py-3.5 pr-4 font-mono text-xs text-zinc-300">{{ p.fechaEstreno }}</td>
                          <td class="py-3.5 pr-4">
                            <span
                              class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                              [class]="
                                p.activa
                                  ? 'bg-emerald-500/15 text-emerald-300'
                                  : 'bg-zinc-800 text-zinc-300'
                              "
                            >
                              <span
                                class="h-1.5 w-1.5 rounded-full"
                                [class]="p.activa ? 'bg-emerald-400' : 'bg-zinc-500'"
                              ></span>
                              {{ p.activa ? 'Activa' : 'Inactiva' }}
                            </span>
                          </td>
                          <td class="py-3.5 text-right">
                            <div class="inline-flex gap-2">
                              <button
                                type="button"
                                (click)="abrirModalPelicula(p)"
                                class="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/10"
                              >
                                Editar
                              </button>
                              @if (p.activa) {
                                <button
                                  type="button"
                                  (click)="desactivarPelicula(p)"
                                  class="rounded-lg border border-crimson/40 px-3 py-1.5 text-xs font-medium text-red-300 transition hover:bg-crimson/20"
                                >
                                  Desactivar
                                </button>
                              }
                            </div>
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              </section>
            }

            @if (tabActiva() === 'salas') {
              <section class="glass-card rounded-2xl p-6">
                <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 class="font-display text-lg font-bold text-white">Salas y Matriz de Butacas</h2>
                    <p class="text-xs text-zinc-300">
                      Al crear una sala se genera automáticamente la cuadrícula de asientos (filas × columnas).
                    </p>
                  </div>
                  <button type="button" (click)="abrirModalSala()" class="btn-crimson py-2 text-xs">
                    + Nueva Sala
                  </button>
                </div>

                <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  @for (s of salas(); track s.id) {
                    <article class="rounded-xl border border-white/[0.08] bg-charcoal/80 p-5">
                      <div class="flex items-start justify-between gap-2">
                        <div>
                          <span class="rounded bg-amber-gold/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-amber-gold">
                            {{ s.tipo }}
                          </span>
                          <h3 class="mt-2 text-base font-bold text-white">{{ s.nombre }}</h3>
                        </div>
                        <span
                          class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold"
                          [class]="s.activa ? 'bg-emerald-500/15 text-emerald-300' : 'bg-zinc-800 text-zinc-300'"
                        >
                          <span class="h-1.5 w-1.5 rounded-full" [class]="s.activa ? 'bg-emerald-400' : 'bg-zinc-500'"></span>
                          {{ s.activa ? 'Activa' : 'Inactiva' }}
                        </span>
                      </div>

                      <div class="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-center text-xs">
                        <div>
                          <p class="text-zinc-400">Filas</p>
                          <p class="font-mono font-bold text-white">{{ s.filas }}</p>
                        </div>
                        <div>
                          <p class="text-zinc-400">Columnas</p>
                          <p class="font-mono font-bold text-white">{{ s.columnas }}</p>
                        </div>
                        <div>
                          <p class="text-zinc-400">Butacas</p>
                          <p class="font-mono font-bold text-amber-gold">{{ s.capacidadTotal }}</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        (click)="abrirModalSala(s)"
                        class="mt-4 w-full rounded-lg border border-white/15 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10"
                      >
                        Editar sala
                      </button>
                    </article>
                  }
                </div>
              </section>
            }

            @if (tabActiva() === 'funciones') {
              <section class="glass-card rounded-2xl p-6">
                <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 class="font-display text-lg font-bold text-white">Programación de Funciones</h2>
                    <p class="text-xs text-zinc-300">
                      Asigna película, sala, horario, formato y tarifa para habilitar reservas.
                    </p>
                  </div>
                  <div class="flex flex-wrap items-center gap-2.5">
                    <input
                      type="search"
                      [ngModel]="filtroFunciones()"
                      (ngModelChange)="filtroFunciones.set($event)"
                      placeholder="Buscar función o formato..."
                      class="input-cinema w-52 py-2 text-xs"
                    />
                    <button type="button" (click)="abrirModalFuncion()" class="btn-crimson py-2 text-xs">
                      + Nueva Función
                    </button>
                  </div>
                </div>

                <div class="overflow-x-auto">
                  <table class="w-full text-left text-sm">
                    <thead class="border-b border-white/10 text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                      <tr>
                        <th class="pb-3 pr-4">Película</th>
                        <th class="pb-3 pr-4">Sala</th>
                        <th class="pb-3 pr-4">Fecha y Hora</th>
                        <th class="pb-3 pr-4">Formato</th>
                        <th class="pb-3 pr-4">Precio</th>
                        <th class="pb-3 pr-4">Disponibilidad</th>
                        <th class="pb-3 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-white/[0.06]">
                      @for (f of funcionesFiltradas(); track f.id) {
                        <tr class="hover:bg-white/[0.03]">
                          <td class="py-3.5 pr-4 font-semibold text-white">{{ f.peliculaTitulo }}</td>
                          <td class="py-3.5 pr-4 text-xs text-zinc-200">{{ f.salaNombre }}</td>
                          <td class="py-3.5 pr-4 font-mono text-xs text-zinc-200">
                            {{ f.fechaHora | date: 'dd/MM/yyyy HH:mm' }}
                          </td>
                          <td class="py-3.5 pr-4 font-mono text-xs font-bold text-amber-gold">
                            {{ f.formato }} · {{ f.idioma }}
                          </td>
                          <td class="py-3.5 pr-4 font-mono text-xs font-semibold text-white">
                            {{ f.precio | currency: 'PEN' : 'S/ ' : '1.2-2' }}
                          </td>
                          <td class="py-3.5 pr-4 font-mono text-xs text-zinc-200">
                            {{ f.asientosDisponibles }}/{{ f.asientosTotales }}
                            <span
                              class="ml-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold"
                              [class]="f.activa ? 'bg-emerald-500/15 text-emerald-300' : 'bg-zinc-800 text-zinc-300'"
                            >
                              <span class="h-1.5 w-1.5 rounded-full" [class]="f.activa ? 'bg-emerald-400' : 'bg-zinc-500'"></span>
                              {{ f.activa ? 'Activa' : 'Inactiva' }}
                            </span>
                          </td>
                          <td class="py-3.5 text-right">
                            <div class="inline-flex gap-2">
                              <button
                                type="button"
                                (click)="abrirModalFuncion(f)"
                                class="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/10"
                              >
                                Editar
                              </button>
                              @if (f.activa) {
                                <button
                                  type="button"
                                  (click)="desactivarFuncion(f)"
                                  class="rounded-lg border border-crimson/40 px-3 py-1.5 text-xs font-medium text-red-300 transition hover:bg-crimson/20"
                                >
                                  Desactivar
                                </button>
                              }
                            </div>
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              </section>
            }

            @if (tabActiva() === 'usuarios') {
              <section class="glass-card rounded-2xl p-6">
                <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 class="font-display text-lg font-bold text-white">Gestión de Usuarios</h2>
                    <p class="text-xs text-zinc-300">
                      Administra los roles de acceso y el estado activo de las cuentas registradas.
                    </p>
                  </div>
                  <input
                    type="search"
                    [ngModel]="filtroUsuarios()"
                    (ngModelChange)="filtroUsuarios.set($event)"
                    placeholder="Buscar por nombre o correo..."
                    class="input-cinema w-60 py-2 text-xs"
                  />
                </div>

                <div class="overflow-x-auto">
                  <table class="w-full text-left text-sm">
                    <thead class="border-b border-white/10 text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                      <tr>
                        <th class="pb-3 pr-4">Usuario</th>
                        <th class="pb-3 pr-4">Correo</th>
                        <th class="pb-3 pr-4">Rol</th>
                        <th class="pb-3 pr-4">Estado</th>
                        <th class="pb-3 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-white/[0.06]">
                      @for (u of usuariosFiltrados(); track u.id) {
                        <tr class="hover:bg-white/[0.03]">
                          <td class="py-3.5 pr-4">
                            <div class="flex items-center gap-3">
                              <span
                                class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold"
                                [class]="
                                  u.rol === 'ROLE_ADMIN'
                                    ? 'bg-amber-gold/20 text-amber-gold'
                                    : 'bg-white/10 text-zinc-200'
                                "
                              >
                                {{ obtenerIniciales(u.nombreCompleto) }}
                              </span>
                              <span class="font-semibold text-white">{{ u.nombreCompleto }}</span>
                            </div>
                          </td>
                          <td class="py-3.5 pr-4 font-mono text-xs text-zinc-300">{{ u.email }}</td>
                          <td class="py-3.5 pr-4">
                            <span
                              class="rounded-md px-2.5 py-0.5 font-mono text-[11px] font-bold"
                              [class]="
                                u.rol === 'ROLE_ADMIN'
                                  ? 'bg-amber-gold/15 text-amber-gold border border-amber-gold/30'
                                  : 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/25'
                              "
                            >
                              {{ u.rol === 'ROLE_ADMIN' ? 'ADMIN' : 'CLIENTE' }}
                            </span>
                          </td>
                          <td class="py-3.5 pr-4">
                            <span
                              class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                              [class]="
                                u.activo
                                  ? 'bg-emerald-500/15 text-emerald-300'
                                  : 'bg-crimson/15 text-red-300'
                              "
                            >
                              <span class="h-1.5 w-1.5 rounded-full" [class]="u.activo ? 'bg-emerald-400' : 'bg-crimson'"></span>
                              {{ u.activo ? 'Activo' : 'Bloqueado' }}
                            </span>
                          </td>
                          <td class="py-3.5 text-right">
                            <button
                              type="button"
                              (click)="abrirModalUsuario(u)"
                              class="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/10"
                            >
                              Editar
                            </button>
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              </section>
            }
          }
        </div>
      </div>
    </div>

    @if (modalPeliculaAbierto()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
        <div class="glass-card max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/[0.08] p-6">
          <h3 class="font-display text-lg font-bold text-white">
            {{ peliculaEditandoId() ? 'Editar Película' : 'Nueva Película' }}
          </h3>

          <form [formGroup]="peliculaForm" (ngSubmit)="guardarPelicula()" class="mt-4 space-y-3">
            <div>
              <label class="mb-1 block text-xs text-zinc-300">Título</label>
              <input type="text" formControlName="titulo" class="input-cinema" />
            </div>
            <div>
              <label class="mb-1 block text-xs text-zinc-300">Sinopsis</label>
              <textarea rows="2" formControlName="sinopsis" class="input-cinema"></textarea>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="mb-1 block text-xs text-zinc-300">Género</label>
                <input type="text" formControlName="genero" class="input-cinema" />
              </div>
              <div>
                <label class="mb-1 block text-xs text-zinc-300">Director</label>
                <input type="text" formControlName="director" class="input-cinema" />
              </div>
            </div>
            <div class="grid grid-cols-3 gap-3">
              <div>
                <label class="mb-1 block text-xs text-zinc-300">Duración (min)</label>
                <input type="number" formControlName="duracionMin" class="input-cinema" />
              </div>
              <div>
                <label class="mb-1 block text-xs text-zinc-300">Clasificación</label>
                <input type="text" formControlName="clasificacion" class="input-cinema" />
              </div>
              <div>
                <label class="mb-1 block text-xs text-zinc-300">Estreno</label>
                <input type="date" formControlName="fechaEstreno" class="input-cinema" />
              </div>
            </div>
            <div>
              <label class="mb-1 block text-xs text-zinc-300">URL del póster</label>
              <input type="text" formControlName="posterUrl" class="input-cinema" />
            </div>
            <div class="flex gap-6 pt-1 text-xs text-zinc-200">
              <label class="flex items-center gap-2">
                <input type="checkbox" formControlName="destacada" class="accent-amber-gold" />
                <span>Destacada en Hero</span>
              </label>
              <label class="flex items-center gap-2">
                <input type="checkbox" formControlName="activa" class="accent-crimson" />
                <span>Activa</span>
              </label>
            </div>

            @if (errorModal()) {
              <p class="text-xs text-crimson-glow">{{ errorModal() }}</p>
            }

            <div class="flex justify-end gap-2 pt-3">
              <button
                type="button"
                (click)="modalPeliculaAbierto.set(false)"
                class="rounded-lg border border-white/15 px-4 py-2 text-xs text-zinc-300"
              >
                Cancelar
              </button>
              <button
                type="submit"
                [disabled]="peliculaForm.invalid || guardandoModal()"
                class="btn-crimson py-2 text-xs"
              >
                {{ guardandoModal() ? 'Guardando...' : 'Guardar' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    @if (modalSalaAbierto()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
        <div class="glass-card w-full max-w-md rounded-2xl border border-white/[0.08] p-6">
          <h3 class="font-display text-lg font-bold text-white">
            {{ salaEditandoId() ? 'Editar Sala' : 'Nueva Sala' }}
          </h3>

          <form [formGroup]="salaForm" (ngSubmit)="guardarSala()" class="mt-4 space-y-3">
            <div>
              <label class="mb-1 block text-xs text-zinc-300">Nombre de sala</label>
              <input type="text" formControlName="nombre" class="input-cinema" />
            </div>
            <div>
              <label class="mb-1 block text-xs text-zinc-300">Tipo</label>
              <select formControlName="tipo" class="input-cinema">
                <option value="ESTANDAR">ESTANDAR</option>
                <option value="VIP">VIP</option>
                <option value="IMAX">IMAX</option>
              </select>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="mb-1 block text-xs text-zinc-300">Filas (1-26)</label>
                <input type="number" formControlName="filas" class="input-cinema" />
              </div>
              <div>
                <label class="mb-1 block text-xs text-zinc-300">Columnas (1-30)</label>
                <input type="number" formControlName="columnas" class="input-cinema" />
              </div>
            </div>
            <p class="text-xs text-amber-gold">
              Capacidad total estimada:
              {{ (salaForm.controls.filas.value || 0) * (salaForm.controls.columnas.value || 0) }} butacas
            </p>
            <label class="flex items-center gap-2 text-xs text-zinc-200">
              <input type="checkbox" formControlName="activa" class="accent-crimson" />
              <span>Sala activa</span>
            </label>

            @if (errorModal()) {
              <p class="text-xs text-crimson-glow">{{ errorModal() }}</p>
            }

            <div class="flex justify-end gap-2 pt-3">
              <button
                type="button"
                (click)="modalSalaAbierto.set(false)"
                class="rounded-lg border border-white/15 px-4 py-2 text-xs text-zinc-300"
              >
                Cancelar
              </button>
              <button
                type="submit"
                [disabled]="salaForm.invalid || guardandoModal()"
                class="btn-crimson py-2 text-xs"
              >
                {{ guardandoModal() ? 'Guardando...' : 'Guardar' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    @if (modalFuncionAbierto()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
        <div class="glass-card w-full max-w-md rounded-2xl border border-white/[0.08] p-6">
          <h3 class="font-display text-lg font-bold text-white">
            {{ funcionEditandoId() ? 'Editar Función' : 'Nueva Función' }}
          </h3>

          <form [formGroup]="funcionForm" (ngSubmit)="guardarFuncion()" class="mt-4 space-y-3">
            <div>
              <label class="mb-1 block text-xs text-zinc-300">Película</label>
              <select formControlName="peliculaId" class="input-cinema">
                @for (p of peliculas(); track p.id) {
                  <option [ngValue]="p.id">{{ p.titulo }}</option>
                }
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs text-zinc-300">Sala</label>
              <select formControlName="salaId" class="input-cinema">
                @for (s of salas(); track s.id) {
                  <option [ngValue]="s.id">{{ s.nombre }} ({{ s.tipo }})</option>
                }
              </select>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="mb-1 block text-xs text-zinc-300">Fecha y hora</label>
                <input type="datetime-local" formControlName="fechaHora" class="input-cinema" />
              </div>
              <div>
                <label class="mb-1 block text-xs text-zinc-300">Precio (PEN)</label>
                <input type="number" step="0.5" formControlName="precio" class="input-cinema" />
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="mb-1 block text-xs text-zinc-300">Idioma</label>
                <input type="text" formControlName="idioma" class="input-cinema" />
              </div>
              <div>
                <label class="mb-1 block text-xs text-zinc-300">Formato</label>
                <input type="text" formControlName="formato" class="input-cinema" />
              </div>
            </div>
            <label class="flex items-center gap-2 text-xs text-zinc-200">
              <input type="checkbox" formControlName="activa" class="accent-crimson" />
              <span>Función activa</span>
            </label>

            @if (errorModal()) {
              <p class="text-xs text-crimson-glow">{{ errorModal() }}</p>
            }

            <div class="flex justify-end gap-2 pt-3">
              <button
                type="button"
                (click)="modalFuncionAbierto.set(false)"
                class="rounded-lg border border-white/15 px-4 py-2 text-xs text-zinc-300"
              >
                Cancelar
              </button>
              <button
                type="submit"
                [disabled]="funcionForm.invalid || guardandoModal()"
                class="btn-crimson py-2 text-xs"
              >
                {{ guardandoModal() ? 'Guardando...' : 'Guardar' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    @if (modalUsuarioAbierto()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
        <div class="glass-card w-full max-w-md rounded-2xl border border-white/[0.08] p-6">
          <h3 class="font-display text-lg font-bold text-white">Editar Usuario</h3>

          <form [formGroup]="usuarioForm" (ngSubmit)="guardarUsuario()" class="mt-4 space-y-3">
            <div>
              <label class="mb-1 block text-xs text-zinc-300">Nombre completo</label>
              <input type="text" formControlName="nombreCompleto" class="input-cinema" />
            </div>
            <div>
              <label class="mb-1 block text-xs text-zinc-300">Rol</label>
              <select formControlName="rol" class="input-cinema">
                <option value="ROLE_CLIENTE">ROLE_CLIENTE</option>
                <option value="ROLE_ADMIN">ROLE_ADMIN</option>
              </select>
            </div>
            <label class="flex items-center gap-2 text-xs text-zinc-200">
              <input type="checkbox" formControlName="activo" class="accent-crimson" />
              <span>Usuario activo</span>
            </label>

            @if (errorModal()) {
              <p class="text-xs text-crimson-glow">{{ errorModal() }}</p>
            }

            <div class="flex justify-end gap-2 pt-3">
              <button
                type="button"
                (click)="modalUsuarioAbierto.set(false)"
                class="rounded-lg border border-white/15 px-4 py-2 text-xs text-zinc-300"
              >
                Cancelar
              </button>
              <button
                type="submit"
                [disabled]="usuarioForm.invalid || guardandoModal()"
                class="btn-crimson py-2 text-xs"
              >
                {{ guardandoModal() ? 'Guardando...' : 'Guardar' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class AdminPanelComponent implements OnInit {
  private readonly adminService = inject(AdminService);
  private readonly fb = inject(FormBuilder);

  readonly tabActiva = signal<AdminTab>('dashboard');
  readonly cargando = signal(true);
  readonly guardandoModal = signal(false);
  readonly mensajeExito = signal<string | null>(null);
  readonly errorGeneral = signal<string | null>(null);
  readonly errorModal = signal<string | null>(null);

  readonly filtroPeliculas = signal('');
  readonly filtroFunciones = signal('');
  readonly filtroUsuarios = signal('');

  readonly dashboard = signal<DashboardAdminDto | null>(null);
  readonly reportesOrdenados = computed(() =>
    [...(this.dashboard()?.reportesPorFuncion ?? [])].sort(
      (a, b) =>
        b.porcentajeOcupacion - a.porcentajeOcupacion ||
        b.asientosVendidos - a.asientosVendidos
    )
  );
  readonly peliculas = signal<PeliculaDto[]>([]);
  readonly salas = signal<SalaDto[]>([]);
  readonly funciones = signal<FuncionDto[]>([]);
  readonly usuarios = signal<UsuarioDto[]>([]);

  readonly peliculasFiltradas = computed(() => {
    const q = this.filtroPeliculas().trim().toLowerCase();
    if (!q) return this.peliculas();
    return this.peliculas().filter(
      (p) =>
        p.titulo.toLowerCase().includes(q) ||
        p.genero.toLowerCase().includes(q) ||
        p.director.toLowerCase().includes(q)
    );
  });

  readonly funcionesFiltradas = computed(() => {
    const q = this.filtroFunciones().trim().toLowerCase();
    if (!q) return this.funciones();
    return this.funciones().filter(
      (f) =>
        f.peliculaTitulo.toLowerCase().includes(q) ||
        f.salaNombre.toLowerCase().includes(q) ||
        f.formato.toLowerCase().includes(q)
    );
  });

  readonly usuariosFiltrados = computed(() => {
    const q = this.filtroUsuarios().trim().toLowerCase();
    if (!q) return this.usuarios();
    return this.usuarios().filter(
      (u) =>
        u.nombreCompleto.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
    );
  });

  readonly resumenFormatos = computed<ResumenFormato[]>(() => {
    const funcs = this.funciones();
    const total = funcs.length;
    if (total === 0) return [];

    const reportes = this.dashboard()?.reportesPorFuncion ?? [];
    const mapaOcup = new Map<number, number>(
      reportes.map((r) => [r.funcionId, r.porcentajeOcupacion])
    );

    const grupos = new Map<string, FuncionDto[]>();
    for (const f of funcs) {
      const lista = grupos.get(f.formato) ?? [];
      lista.push(f);
      grupos.set(f.formato, lista);
    }

    return Array.from(grupos.entries()).map(([formato, lista]) => {
      const sumaOcup = lista.reduce((acc, f) => acc + (mapaOcup.get(f.id) ?? 0), 0);
      return {
        formato,
        cantidadFunciones: lista.length,
        porcentajeFunciones: Math.round((lista.length / total) * 100),
        ocupacionPromedio: sumaOcup / lista.length,
      };
    });
  });

  readonly modalPeliculaAbierto = signal(false);
  readonly peliculaEditandoId = signal<number | null>(null);

  readonly modalSalaAbierto = signal(false);
  readonly salaEditandoId = signal<number | null>(null);

  readonly modalFuncionAbierto = signal(false);
  readonly funcionEditandoId = signal<number | null>(null);

  readonly modalUsuarioAbierto = signal(false);
  readonly usuarioEditandoId = signal<number | null>(null);

  readonly peliculaForm = this.fb.nonNullable.group({
    titulo: ['', [Validators.required, Validators.maxLength(160)]],
    sinopsis: ['', [Validators.required]],
    genero: ['', [Validators.required, Validators.maxLength(60)]],
    duracionMin: [120, [Validators.required, Validators.min(30), Validators.max(400)]],
    clasificacion: ['PG-13', [Validators.required, Validators.maxLength(15)]],
    director: ['', [Validators.required, Validators.maxLength(120)]],
    posterUrl: ['/posters/pelicula-1.svg', [Validators.required, Validators.maxLength(500)]],
    fechaEstreno: ['', [Validators.required]],
    destacada: [false],
    activa: [true],
  });

  readonly salaForm = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(80)]],
    tipo: ['ESTANDAR' as TipoSala, [Validators.required]],
    filas: [6, [Validators.required, Validators.min(1), Validators.max(26)]],
    columnas: [8, [Validators.required, Validators.min(1), Validators.max(30)]],
    activa: [true],
  });

  readonly funcionForm = this.fb.nonNullable.group({
    peliculaId: [0, [Validators.required, Validators.min(1)]],
    salaId: [0, [Validators.required, Validators.min(1)]],
    fechaHora: ['', [Validators.required]],
    precio: [30, [Validators.required, Validators.min(1)]],
    idioma: ['Subtitulada', [Validators.required, Validators.maxLength(40)]],
    formato: ['2D', [Validators.required, Validators.maxLength(20)]],
    activa: [true],
  });

  readonly usuarioForm = this.fb.nonNullable.group({
    nombreCompleto: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(120)]],
    rol: ['ROLE_CLIENTE' as Rol, [Validators.required]],
    activo: [true],
  });

  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.cargarTodo();
  }

  obtenerIniciales(nombre: string): string {
    const partes = nombre.trim().split(/\s+/).filter(Boolean);
    if (partes.length === 0) return 'TF';
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
  }

  private mostrarExito(mensaje: string): void {
    this.mensajeExito.set(mensaje);
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
    this.toastTimer = setTimeout(() => {
      this.mensajeExito.set(null);
    }, 4500);
  }

  cargarTodo(): void {
    this.cargando.set(true);
    this.errorGeneral.set(null);

    forkJoin({
      dashboard: this.adminService.obtenerDashboard(),
      peliculas: this.adminService.listarPeliculas(),
      salas: this.adminService.listarSalas(),
      funciones: this.adminService.listarFunciones(),
      usuarios: this.adminService.listarUsuarios(),
    }).subscribe({
      next: ({ dashboard, peliculas, salas, funciones, usuarios }) => {
        this.dashboard.set(dashboard);
        this.peliculas.set(peliculas);
        this.salas.set(salas);
        this.funciones.set(funciones);
        this.usuarios.set(usuarios);
        this.cargando.set(false);
      },
      error: (err: HttpErrorResponse) => {
        const apiError = err.error as ApiErrorResponse | undefined;
        this.errorGeneral.set(
          apiError?.message ?? 'No se pudo cargar la información del panel administrativo.'
        );
        this.cargando.set(false);
      },
    });
  }

  abrirModalPelicula(p?: PeliculaDto): void {
    this.errorModal.set(null);
    this.peliculaEditandoId.set(p?.id ?? null);
    if (p) {
      this.peliculaForm.setValue({
        titulo: p.titulo,
        sinopsis: p.sinopsis,
        genero: p.genero,
        duracionMin: p.duracionMin,
        clasificacion: p.clasificacion,
        director: p.director,
        posterUrl: p.posterUrl,
        fechaEstreno: p.fechaEstreno,
        destacada: p.destacada,
        activa: p.activa,
      });
    } else {
      this.peliculaForm.reset({
        titulo: '',
        sinopsis: '',
        genero: '',
        duracionMin: 120,
        clasificacion: 'PG-13',
        director: '',
        posterUrl: '/posters/pelicula-1.svg',
        fechaEstreno: new Date().toISOString().slice(0, 10),
        destacada: false,
        activa: true,
      });
    }
    this.modalPeliculaAbierto.set(true);
  }

  guardarPelicula(): void {
    if (this.peliculaForm.invalid) return;
    this.guardandoModal.set(true);
    this.errorModal.set(null);

    const payload = this.peliculaForm.getRawValue();
    const id = this.peliculaEditandoId();
    const req$ = id
      ? this.adminService.actualizarPelicula(id, payload)
      : this.adminService.crearPelicula(payload);

    req$.subscribe({
      next: () => {
        this.guardandoModal.set(false);
        this.modalPeliculaAbierto.set(false);
        this.mostrarExito(id ? 'Película actualizada correctamente.' : 'Película creada correctamente.');
        this.cargarTodo();
      },
      error: (err: HttpErrorResponse) => this.manejarErrorModal(err),
    });
  }

  desactivarPelicula(p: PeliculaDto): void {
    this.adminService.desactivarPelicula(p.id).subscribe({
      next: () => {
        this.mostrarExito(`Película "${p.titulo}" desactivada.`);
        this.cargarTodo();
      },
      error: (err: HttpErrorResponse) => {
        const apiError = err.error as ApiErrorResponse | undefined;
        this.errorGeneral.set(apiError?.message ?? 'No se pudo desactivar la película.');
      },
    });
  }

  abrirModalSala(s?: SalaDto): void {
    this.errorModal.set(null);
    this.salaEditandoId.set(s?.id ?? null);
    if (s) {
      this.salaForm.setValue({
        nombre: s.nombre,
        tipo: s.tipo,
        filas: s.filas,
        columnas: s.columnas,
        activa: s.activa,
      });
    } else {
      this.salaForm.reset({
        nombre: '',
        tipo: 'ESTANDAR',
        filas: 6,
        columnas: 8,
        activa: true,
      });
    }
    this.modalSalaAbierto.set(true);
  }

  guardarSala(): void {
    if (this.salaForm.invalid) return;
    this.guardandoModal.set(true);
    this.errorModal.set(null);

    const payload = this.salaForm.getRawValue();
    const id = this.salaEditandoId();
    const req$ = id
      ? this.adminService.actualizarSala(id, payload)
      : this.adminService.crearSala(payload);

    req$.subscribe({
      next: () => {
        this.guardandoModal.set(false);
        this.modalSalaAbierto.set(false);
        this.mostrarExito(
          id
            ? 'Sala actualizada correctamente.'
            : 'Sala creada con su matriz de butacas generada.'
        );
        this.cargarTodo();
      },
      error: (err: HttpErrorResponse) => this.manejarErrorModal(err),
    });
  }

  abrirModalFuncion(f?: FuncionDto): void {
    this.errorModal.set(null);
    this.funcionEditandoId.set(f?.id ?? null);
    if (f) {
      this.funcionForm.setValue({
        peliculaId: f.peliculaId,
        salaId: f.salaId,
        fechaHora: f.fechaHora.slice(0, 16),
        precio: f.precio,
        idioma: f.idioma,
        formato: f.formato,
        activa: f.activa,
      });
    } else {
      const primeraPelicula = this.peliculas()[0]?.id ?? 0;
      const primeraSala = this.salas()[0]?.id ?? 0;
      this.funcionForm.reset({
        peliculaId: primeraPelicula,
        salaId: primeraSala,
        fechaHora: new Date().toISOString().slice(0, 16),
        precio: 30,
        idioma: 'Subtitulada',
        formato: '2D',
        activa: true,
      });
    }
    this.modalFuncionAbierto.set(true);
  }

  guardarFuncion(): void {
    if (this.funcionForm.invalid) return;
    this.guardandoModal.set(true);
    this.errorModal.set(null);

    const raw = this.funcionForm.getRawValue();
    const fechaIso = raw.fechaHora.length === 16 ? `${raw.fechaHora}:00` : raw.fechaHora;
    const payload = { ...raw, fechaHora: fechaIso };
    const id = this.funcionEditandoId();
    const req$ = id
      ? this.adminService.actualizarFuncion(id, payload)
      : this.adminService.crearFuncion(payload);

    req$.subscribe({
      next: () => {
        this.guardandoModal.set(false);
        this.modalFuncionAbierto.set(false);
        this.mostrarExito(id ? 'Función actualizada correctamente.' : 'Función creada correctamente.');
        this.cargarTodo();
      },
      error: (err: HttpErrorResponse) => this.manejarErrorModal(err),
    });
  }

  desactivarFuncion(f: FuncionDto): void {
    this.adminService.desactivarFuncion(f.id).subscribe({
      next: () => {
        this.mostrarExito(`Función de "${f.peliculaTitulo}" desactivada.`);
        this.cargarTodo();
      },
      error: (err: HttpErrorResponse) => {
        const apiError = err.error as ApiErrorResponse | undefined;
        this.errorGeneral.set(apiError?.message ?? 'No se pudo desactivar la función.');
      },
    });
  }

  abrirModalUsuario(u: UsuarioDto): void {
    this.errorModal.set(null);
    this.usuarioEditandoId.set(u.id);
    this.usuarioForm.setValue({
      nombreCompleto: u.nombreCompleto,
      rol: u.rol,
      activo: u.activo,
    });
    this.modalUsuarioAbierto.set(true);
  }

  guardarUsuario(): void {
    const id = this.usuarioEditandoId();
    if (!id || this.usuarioForm.invalid) return;
    this.guardandoModal.set(true);
    this.errorModal.set(null);

    this.adminService.actualizarUsuario(id, this.usuarioForm.getRawValue()).subscribe({
      next: () => {
        this.guardandoModal.set(false);
        this.modalUsuarioAbierto.set(false);
        this.mostrarExito('Usuario actualizado correctamente.');
        this.cargarTodo();
      },
      error: (err: HttpErrorResponse) => this.manejarErrorModal(err),
    });
  }

  private manejarErrorModal(err: HttpErrorResponse): void {
    this.guardandoModal.set(false);
    const apiError = err.error as ApiErrorResponse | undefined;
    const detalle = apiError?.details?.length ? ` (${apiError.details.join(', ')})` : '';
    this.errorModal.set(`${apiError?.message ?? 'No se pudo guardar el registro.'}${detalle}`);
  }
}
