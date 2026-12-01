import { CurrencyPipe } from '@angular/common';
import {
  AfterViewInit,
  Component,
  computed,
  ElementRef,
  HostListener,
  inject,
  OnDestroy,
  OnInit,
  signal,
  viewChildren,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { FuncionDto, PeliculaDto } from '../../core/models/ticketfast.models';
import { AuthService } from '../../core/services/auth.service';
import { CarteleraService } from '../../core/services/cartelera.service';
import {
  ExperienciaService,
  PlanMembresia,
} from '../../core/services/experiencia.service';
import { PosterCanvasComponent } from '../../shared/components/poster-canvas.component';

interface HitoHistoria {
  anio: string;
  etapa: string;
  titulo: string;
  descripcion: string;
  reto: string;
  metrica: string;
}

interface SalaShowcase {
  id: 'IMAX' | 'PRIME' | 'VIP';
  formatoQuery: string;
  nombre: string;
  etiqueta: string;
  descripcion: string;
  capacidad: string;
  audio: string;
  butaca: string;
  indicadores: { label: string; porcentaje: number }[];
}

interface EstrenoPreview {
  pelicula: PeliculaDto;
  formatos: string[];
  precioDesde: number | null;
}

interface FaqItem {
  pregunta: string;
  respuesta: string;
}

type CategoriaCombo = 'DUO' | 'INDIVIDUAL' | 'GOURMET';

interface ComboItem {
  id: string;
  categoria: CategoriaCombo;
  nombre: string;
  incluye: string[];
  precio: number;
  ahorro: string;
  acento: string;
}

interface ProximoEstreno {
  id: number;
  titulo: string;
  fecha: string;
  genero: string;
  formatos: string[];
  sinopsis: string;
  gradiente: string;
}

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, FormsModule, PosterCanvasComponent],
  template: `
    <div class="pointer-events-none fixed left-0 right-0 top-0 z-[60] h-[2px] bg-transparent">
      <div
        class="h-full bg-gradient-to-r from-crimson via-red-500 to-amber-gold transition-[width] duration-150"
        [style.width.%]="scrollProgreso()"
      ></div>
    </div>

    <div class="overflow-x-clip">
      <section class="mx-auto max-w-7xl px-4 pb-14 pt-10 sm:px-6 lg:px-8 lg:pt-14">
        <div class="animate-fade-up glass-card relative overflow-hidden rounded-3xl border border-white/[0.09] p-7 sm:p-12 lg:p-14">
          <div class="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-crimson/20 blur-3xl"></div>
          <div class="pointer-events-none absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-amber-gold/15 blur-3xl"></div>

          <div class="relative grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div>
              <span class="inline-block rounded-full border border-amber-gold/35 bg-amber-gold/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-amber-gold">
                Lima, Perú · Desde 2019
              </span>

              <h1 class="mt-5 font-display text-4xl font-black leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-6xl">
                El cine que mereces,
                <span class="bg-gradient-to-r from-amber-gold via-amber-gold-soft to-crimson-glow bg-clip-text text-transparent">
                  sin filas ni esperas.
                </span>
              </h1>

              <p class="mt-5 max-w-xl text-base leading-relaxed text-zinc-200">
                Bienvenido a <strong class="text-white">TicketFast</strong>: salas diseñadas con proyección láser de alta precisión, reserva de butacas en tiempo real y boletos digitales QR sin comisiones ocultas.
              </p>

              <div class="mt-8 flex flex-wrap items-center gap-3.5">
                <a routerLink="/cartelera" class="btn-crimson px-6 py-3.5 text-sm">
                  Explorar Cartelera
                </a>
                <button
                  type="button"
                  (click)="scrollASeccion('origen-historia')"
                  class="rounded-xl border border-white/15 bg-white/[0.05] px-6 py-3.5 text-sm font-semibold text-zinc-100 transition hover:bg-white/10"
                >
                  Nuestra Historia
                </button>
              </div>

              <div class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/[0.08] pt-5 text-xs font-medium text-zinc-300">
                <span class="inline-flex items-center gap-1.5">
                  <span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                  Sin filas
                </span>
                <span class="inline-flex items-center gap-1.5">
                  <span class="h-1.5 w-1.5 rounded-full bg-amber-gold"></span>
                  Sin comisiones
                </span>
                <span class="inline-flex items-center gap-1.5">
                  <span class="h-1.5 w-1.5 rounded-full bg-crimson-glow"></span>
                  QR inmediato
                </span>
              </div>
            </div>

            <div class="relative mx-auto w-full max-w-sm">
              <div class="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-crimson/30 via-amber-gold/20 to-transparent blur-2xl"></div>
              <div class="animate-float-slow glass-card relative overflow-hidden rounded-3xl border border-amber-gold/35 shadow-[0_30px_70px_-15px_rgba(0,0,0,0.95)]">
                <div class="border-b border-white/10 bg-gradient-to-r from-zinc-900 via-crimson/20 to-amber-gold/15 px-5 py-4">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-display text-sm font-extrabold text-white">
                      Pase Digital TicketFast
                    </span>
                    <span class="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                      <span class="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400"></span>
                      Reserva en tiempo real
                    </span>
                  </div>
                </div>

                <div class="p-5">
                  <div class="flex items-start justify-between gap-4">
                    <div>
                      <p class="text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
                        Estreno IMAX
                      </p>
                      <p class="mt-0.5 font-display text-xl font-extrabold text-white">
                        Eclipse en Arrakis
                      </p>
                      <p class="mt-1 font-mono text-xs text-amber-gold">
                        Asiento E5 · IMAX Laser
                      </p>
                    </div>
                    <div class="shrink-0 rounded-xl bg-white p-2">
                      <svg viewBox="0 0 21 21" class="h-16 w-16" shape-rendering="crispEdges" aria-hidden="true">
                        <rect width="21" height="21" fill="#ffffff" />
                        @for (cell of qrDemoCells(); track cell.key) {
                          <rect [attr.x]="cell.x" [attr.y]="cell.y" width="1" height="1" fill="#09090b" />
                        }
                      </svg>
                    </div>
                  </div>

                  <div class="mt-4 grid grid-cols-3 gap-2 border-t border-dashed border-white/15 pt-4 font-mono text-[11px]">
                    <div>
                      <p class="text-zinc-400">Sala</p>
                      <p class="font-bold text-white">Sala 1</p>
                    </div>
                    <div>
                      <p class="text-zinc-400">Horario</p>
                      <p class="font-bold text-white">19:30</p>
                    </div>
                    <div class="text-right">
                      <p class="text-zinc-400">Comisión</p>
                      <p class="font-bold text-emerald-400">S/ 0.00</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div class="border-y border-white/[0.06] bg-[#0a0b10]/80 py-3.5">
        <div class="animate-marquee font-mono text-[11px] font-bold uppercase tracking-[0.25em] text-zinc-300">
          <span class="px-6">
            PROYECCIÓN LÁSER 4K · SONIDO ENVOLVENTE 360° · CERO COMISIONES ONLINE · YAPE, PLIN Y TARJETA · BLOQUEO ANTI DOBLE VENTA · INGRESO DIRECTO CON QR ·
          </span>
          <span class="px-6" aria-hidden="true">
            PROYECCIÓN LÁSER 4K · SONIDO ENVOLVENTE 360° · CERO COMISIONES ONLINE · YAPE, PLIN Y TARJETA · BLOQUEO ANTI DOBLE VENTA · INGRESO DIRECTO CON QR ·
          </span>
        </div>
      </div>

      <nav aria-label="Accesos rápidos de inicio" class="border-b border-white/[0.05] bg-[#07080c]/70">
        <div class="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-3 sm:justify-center sm:px-6 lg:px-8">
          @for (navItem of accesosRapidos; track navItem.id) {
            <button
              type="button"
              (click)="scrollASeccion(navItem.id)"
              class="shrink-0 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-semibold text-zinc-300 transition hover:border-amber-gold/40 hover:text-amber-gold"
            >
              {{ navItem.label }}
            </button>
          }
        </div>
      </nav>

      <section
        #revealSection
        class="reveal-section mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8"
      >
        <div class="glass-panel rounded-2xl p-4 sm:p-5">
          <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-gold">
              Avisos y Eventos Recientes
            </span>
            <button
              type="button"
              (click)="experienciaService.marcarTodasLeidas()"
              class="text-[11px] font-semibold text-zinc-300 transition hover:text-amber-gold"
            >
              Marcar todo como leído
            </button>
          </div>
          <div class="grid gap-3 md:grid-cols-3">
            @for (noti of experienciaService.notificaciones().slice(0, 3); track noti.id) {
              <a
                [routerLink]="noti.ruta || '/cartelera'"
                [queryParams]="noti.queryParams"
                (click)="experienciaService.marcarNotificacionLeida(noti.id)"
                class="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-[#07080c]/60 p-3.5 transition hover:border-amber-gold/35"
              >
                <span
                  class="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                  [class]="noti.leida ? 'bg-zinc-600' : 'bg-amber-gold'"
                ></span>
                <div class="min-w-0">
                  <div class="flex items-center gap-2">
                    <span class="font-mono text-[10px] font-bold text-amber-gold">{{ noti.categoria }}</span>
                    <span class="font-mono text-[10px] text-zinc-400">· {{ noti.tiempo }}</span>
                  </div>
                  <p class="mt-0.5 truncate text-xs font-bold text-white">{{ noti.titulo }}</p>
                  <p class="mt-0.5 line-clamp-1 text-[11px] text-zinc-300">{{ noti.mensaje }}</p>
                </div>
              </a>
            }
          </div>
        </div>
      </section>

      <section
        #revealSection
        data-metrics="true"
        class="reveal-section mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
      >
        <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div class="glass-card rounded-2xl border-t-2 border-t-amber-gold/70 p-5">
            <p class="font-mono text-3xl font-black tabular-nums text-amber-gold">
              +{{ entradasCounter() }}K
            </p>
            <p class="mt-1 text-xs text-zinc-300">Entradas digitales emitidas</p>
          </div>
          <div class="glass-card rounded-2xl border-t-2 border-t-white/40 p-5">
            <p class="font-mono text-3xl font-black tabular-nums text-white">
              {{ segundosCounter() }} seg
            </p>
            <p class="mt-1 text-xs text-zinc-300">Tiempo promedio de compra</p>
          </div>
          <div class="glass-card rounded-2xl border-t-2 border-t-emerald-400/70 p-5">
            <p class="font-mono text-3xl font-black tabular-nums text-emerald-400">
              S/ 0.00
            </p>
            <p class="mt-1 text-xs text-zinc-300">Comisión por compra online</p>
          </div>
          <div class="glass-card rounded-2xl border-t-2 border-t-crimson/80 p-5">
            <p class="font-mono text-3xl font-black tabular-nums text-crimson-glow">
              {{ ratingCounter() }} ★
            </p>
            <p class="mt-1 text-xs text-zinc-300">Valoración de nuestros cinéfilos</p>
          </div>
        </div>
      </section>

      <section
        id="origen-historia"
        #revealSection
        class="reveal-section mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div class="grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:items-start">
          <div class="glass-card rounded-3xl p-7 sm:p-10">
            <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-gold">
              El Origen de TicketFast
            </span>
            <h2 class="mt-2 font-display text-3xl font-black tracking-tight text-white sm:text-4xl">
              Nacimos para devolverle la magia al cine
            </h2>

            <blockquote class="mt-6 rounded-2xl border-l-4 border-crimson bg-white/[0.03] p-5 text-sm italic leading-relaxed text-zinc-100">
              "Creemos que la magia del cine no debería empezar haciendo 40 minutos de cola ni pagando comisiones ocultas."
            </blockquote>

            <p class="mt-5 text-sm leading-relaxed text-zinc-200">
              TicketFast nació en Lima en 2019 cuando un equipo de cinéfilos e ingenieros detectó las tres grandes fallas de las boleterías tradicionales: filas interminables antes de cada estreno, plataformas que colapsaban en horas punta y la frustrante doble asignación de asientos.
            </p>
            <p class="mt-3 text-sm leading-relaxed text-zinc-300">
              Decidimos construir nuestras propias salas con proyección láser y diseñar desde cero un motor transaccional de reservas con bloqueo pesimista de butacas, asegurando que el asiento que eliges sea tuyo desde el primer clic.
            </p>
          </div>

          <div class="space-y-4">
            <div class="flex flex-wrap gap-2">
              @for (hito of hitos; track hito.anio; let i = $index) {
                <button
                  type="button"
                  (click)="hitoSeleccionado.set(i)"
                  class="rounded-xl px-4 py-2 font-mono text-xs font-bold transition"
                  [class]="
                    hitoSeleccionado() === i
                      ? 'bg-crimson text-white shadow-crimson-glow'
                      : 'border border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/10 hover:text-white'
                  "
                >
                  {{ hito.anio }}
                </button>
              }
            </div>

            @if (hitoActivo(); as hito) {
              <article class="glass-card rounded-3xl border border-amber-gold/25 p-7 transition-all duration-300 sm:p-8">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="rounded-full border border-amber-gold/35 bg-amber-gold/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-amber-gold">
                    {{ hito.etapa }}
                  </span>
                  <span class="font-mono text-2xl font-black text-white">{{ hito.anio }}</span>
                </div>

                <h3 class="mt-4 font-display text-2xl font-bold text-white">{{ hito.titulo }}</h3>
                <p class="mt-3 text-sm leading-relaxed text-zinc-200">{{ hito.descripcion }}</p>

                <div class="mt-6 grid gap-3 border-t border-white/10 pt-5 sm:grid-cols-2">
                  <div class="rounded-xl border border-white/[0.07] bg-[#07080c]/60 p-3.5">
                    <p class="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                      Reto superado
                    </p>
                    <p class="mt-1 text-xs font-medium text-zinc-200">{{ hito.reto }}</p>
                  </div>
                  <div class="rounded-xl border border-white/[0.07] bg-[#07080c]/60 p-3.5">
                    <p class="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                      Métrica alcanzada
                    </p>
                    <p class="mt-1 font-mono text-xs font-bold text-amber-gold">{{ hito.metrica }}</p>
                  </div>
                </div>
              </article>
            }
          </div>
        </div>
      </section>

      <section
        id="salas-experiencia"
        #revealSection
        class="reveal-section mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div class="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-gold">
              Ingeniería y Salas
            </span>
            <h2 class="mt-1 font-display text-3xl font-extrabold text-white">
              Diseñado para los Sentidos
            </h2>
          </div>

          <div class="flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-1">
            @for (sala of salasShowcase; track sala.id; let i = $index) {
              <button
                type="button"
                (click)="salaActivaIdx.set(i)"
                class="rounded-lg px-4 py-2 text-xs font-bold transition"
                [class]="
                  salaActivaIdx() === i
                    ? 'bg-crimson text-white shadow-crimson-glow'
                    : 'text-zinc-300 hover:text-white'
                "
              >
                {{ sala.nombre }}
              </button>
            }
          </div>
        </div>

        @if (salaActiva(); as sala) {
          <div class="glass-card grid gap-8 rounded-3xl p-7 sm:p-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
            <div>
              <span class="inline-block rounded-md border border-amber-gold/30 bg-amber-gold/10 px-2.5 py-1 font-mono text-[11px] font-bold text-amber-gold">
                {{ sala.etiqueta }}
              </span>
              <h3 class="mt-3 font-display text-2xl font-extrabold text-white sm:text-3xl">
                {{ sala.nombre }}
              </h3>
              <p class="mt-3 text-sm leading-relaxed text-zinc-200">{{ sala.descripcion }}</p>

              <div class="mt-6 grid grid-cols-3 gap-3 border-t border-white/10 pt-5 text-xs">
                <div>
                  <p class="text-zinc-400">Capacidad</p>
                  <p class="mt-0.5 font-mono font-bold text-white">{{ sala.capacidad }}</p>
                </div>
                <div>
                  <p class="text-zinc-400">Audio</p>
                  <p class="mt-0.5 font-semibold text-white">{{ sala.audio }}</p>
                </div>
                <div>
                  <p class="text-zinc-400">Butaca</p>
                  <p class="mt-0.5 font-semibold text-amber-gold">{{ sala.butaca }}</p>
                </div>
              </div>

              <a
                routerLink="/cartelera"
                [queryParams]="{ formato: sala.formatoQuery }"
                class="mt-6 inline-flex items-center gap-2 rounded-xl border border-amber-gold/35 bg-amber-gold/10 px-4 py-2.5 text-xs font-bold text-amber-gold transition hover:bg-amber-gold/20"
              >
                Ver funciones en {{ sala.formatoQuery }} →
              </a>
            </div>

            <div class="space-y-4">
              @for (ind of sala.indicadores; track ind.label) {
                <div>
                  <div class="mb-1.5 flex items-center justify-between text-xs">
                    <span class="font-medium text-zinc-200">{{ ind.label }}</span>
                    <span class="font-mono font-bold tabular-nums text-amber-gold">
                      {{ ind.porcentaje }}%
                    </span>
                  </div>
                  <div class="h-2.5 w-full overflow-hidden rounded-full bg-obsidian">
                    <div
                      class="h-full rounded-full bg-gradient-to-r from-crimson to-amber-gold transition-all duration-700 ease-out"
                      [style.width.%]="ind.porcentaje"
                    ></div>
                  </div>
                </div>
              }
            </div>
          </div>
        }
      </section>

      <section
        #revealSection
        class="reveal-section mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div class="mb-8">
          <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-gold">
            Beneficios Semanales
          </span>
          <h2 class="mt-1 font-display text-3xl font-extrabold text-white">
            Calendario de Días Especiales
          </h2>
        </div>

        <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          @for (dia of diasEspeciales; track dia.dia) {
            <article class="glass-card rounded-2xl border border-white/[0.08] p-6 transition hover:border-amber-gold/35">
              <div class="flex items-center justify-between gap-2">
                <span class="rounded-full bg-crimson/20 px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-crimson-glow">
                  {{ dia.dia }}
                </span>
                <svg class="h-4 w-4 text-amber-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 class="mt-4 font-display text-lg font-bold text-white">{{ dia.titulo }}</h3>
              <p class="mt-2 text-xs leading-relaxed text-zinc-300">{{ dia.detalle }}</p>
            </article>
          }
        </div>
      </section>

      <section
        #revealSection
        class="reveal-section mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div class="mb-8">
          <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-gold">
            Transparencia Total
          </span>
          <h2 class="mt-1 font-display text-3xl font-extrabold text-white">
            Comparativa Rápida de Tarifas y Formatos
          </h2>
        </div>

        <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          @for (tarifa of comparativaTarifas; track tarifa.formato) {
            <article class="glass-card flex flex-col justify-between rounded-2xl border border-white/[0.08] p-6">
              <div>
                <span class="font-mono text-xs font-bold text-amber-gold">{{ tarifa.formato }}</span>
                <p class="mt-2 font-mono text-2xl font-black text-white">{{ tarifa.rango }}</p>
                <div class="mt-4 space-y-2 border-t border-white/10 pt-3 text-xs text-zinc-300">
                  <p><strong class="text-zinc-100">Audio:</strong> {{ tarifa.audio }}</p>
                  <p><strong class="text-zinc-100">Pantalla:</strong> {{ tarifa.pantalla }}</p>
                  <p><strong class="text-zinc-100">Ideal para:</strong> {{ tarifa.ideal }}</p>
                </div>
              </div>
              <a
                routerLink="/cartelera"
                [queryParams]="{ formato: tarifa.query }"
                class="mt-5 inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-bold text-zinc-100 transition hover:border-amber-gold/50 hover:text-amber-gold"
              >
                Ver {{ tarifa.formato }} →
              </a>
            </article>
          }
        </div>
      </section>

      <section
        id="confiteria"
        #revealSection
        class="reveal-section mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div class="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-gold">
              Dulcería TicketFast
            </span>
            <h2 class="mt-1 font-display text-3xl font-extrabold text-white">
              Confitería &amp; Combos de Temporada
            </h2>
          </div>

          <div class="flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-1">
            <button
              type="button"
              (click)="categoriaCombo.set('DUO')"
              class="rounded-lg px-4 py-2 text-xs font-bold transition"
              [class]="
                categoriaCombo() === 'DUO'
                  ? 'bg-crimson text-white shadow-crimson-glow'
                  : 'text-zinc-300 hover:text-white'
              "
            >
              Combos Dúo
            </button>
            <button
              type="button"
              (click)="categoriaCombo.set('INDIVIDUAL')"
              class="rounded-lg px-4 py-2 text-xs font-bold transition"
              [class]="
                categoriaCombo() === 'INDIVIDUAL'
                  ? 'bg-crimson text-white shadow-crimson-glow'
                  : 'text-zinc-300 hover:text-white'
              "
            >
              Individuales
            </button>
            <button
              type="button"
              (click)="categoriaCombo.set('GOURMET')"
              class="rounded-lg px-4 py-2 text-xs font-bold transition"
              [class]="
                categoriaCombo() === 'GOURMET'
                  ? 'bg-crimson text-white shadow-crimson-glow'
                  : 'text-zinc-300 hover:text-white'
              "
            >
              Edición Gourmet
            </button>
          </div>
        </div>

        <div class="grid gap-6 md:grid-cols-3">
          @for (combo of combosFiltrados(); track combo.id) {
            <article class="glass-card flex flex-col justify-between rounded-2xl border border-white/[0.08] p-6 transition hover:border-amber-gold/35">
              <div>
                <div class="flex items-start justify-between gap-3">
                  <div
                    class="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10"
                    [class]="combo.acento"
                  >
                    @if (combo.categoria === 'DUO') {
                      <svg class="h-8 w-8" viewBox="0 0 36 36" fill="none">
                        <path d="M6 15h12l-1.5 14h-9L6 15z" fill="#dc2626" fill-opacity="0.85" stroke="#fbbf24" stroke-width="1.4" />
                        <path d="M8 15c0-3 2-4.5 4-4.5s4 1.5 4 4.5" stroke="#fde68a" stroke-width="1.4" />
                        <rect x="21" y="13" width="8" height="16" rx="2" fill="#18181b" stroke="#fbbf24" stroke-width="1.4" />
                        <path d="M25 13V8l3-2" stroke="#f59e0b" stroke-width="1.5" stroke-linecap="round" />
                      </svg>
                    } @else if (combo.categoria === 'INDIVIDUAL') {
                      <svg class="h-8 w-8" viewBox="0 0 36 36" fill="none">
                        <path d="M10 14h16l-2 15H12l-2-15z" fill="#f59e0b" fill-opacity="0.25" stroke="#fbbf24" stroke-width="1.5" />
                        <path d="M14 14v15M22 14v15" stroke="#dc2626" stroke-width="1.5" />
                        <circle cx="14" cy="11" r="2.5" fill="#fde68a" />
                        <circle cx="18" cy="9.5" r="2.8" fill="#fef3c7" />
                        <circle cx="22" cy="11" r="2.5" fill="#fde68a" />
                      </svg>
                    } @else {
                      <svg class="h-8 w-8" viewBox="0 0 36 36" fill="none">
                        <path d="M7 22h22l-3 7H10l-3-7z" fill="#f59e0b" fill-opacity="0.25" stroke="#fbbf24" stroke-width="1.5" />
                        <polygon points="11,21 15,12 19,21" fill="#fbbf24" fill-opacity="0.85" />
                        <polygon points="17,21 21,11 25,21" fill="#f59e0b" fill-opacity="0.9" />
                        <circle cx="18" cy="16" r="1.5" fill="#dc2626" />
                      </svg>
                    }
                  </div>
                  <span class="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                    {{ combo.ahorro }}
                  </span>
                </div>

                <h3 class="mt-4 font-display text-xl font-bold text-white">{{ combo.nombre }}</h3>

                <ul class="mt-3 space-y-1.5 text-xs text-zinc-300">
                  @for (detalle of combo.incluye; track detalle) {
                    <li class="flex items-center gap-2">
                      <span class="h-1 w-1 rounded-full bg-amber-gold"></span>
                      <span>{{ detalle }}</span>
                    </li>
                  }
                </ul>
              </div>

              <div class="mt-6 border-t border-white/10 pt-4">
                <div class="flex items-center justify-between gap-3">
                  <div>
                    <span class="block text-[11px] text-zinc-400">Precio combo</span>
                    <span class="font-mono text-2xl font-black tabular-nums text-amber-gold">
                      {{ formatearSoles(combo.precio) }}
                    </span>
                  </div>

                  @if (experienciaService.cantidadDeCombo(combo.id) === 0) {
                    <button
                      type="button"
                      (click)="agregarComboAlCarrito(combo)"
                      class="rounded-xl border border-crimson/50 bg-crimson/20 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-crimson"
                    >
                      + Agregar a mi visita
                    </button>
                  } @else {
                    <div class="inline-flex items-center gap-2 rounded-xl border border-amber-gold/45 bg-amber-gold/15 px-2 py-1">
                      <button
                        type="button"
                        (click)="experienciaService.reducirCombo(combo.id)"
                        aria-label="Reducir cantidad"
                        class="flex h-7 w-7 items-center justify-center rounded-lg bg-charcoal font-mono text-sm font-bold text-white hover:bg-crimson"
                      >
                        −
                      </button>
                      <span class="w-5 text-center font-mono text-xs font-black text-amber-gold">
                        {{ experienciaService.cantidadDeCombo(combo.id) }}
                      </span>
                      <button
                        type="button"
                        (click)="experienciaService.incrementarCombo(combo.id)"
                        aria-label="Aumentar cantidad"
                        class="flex h-7 w-7 items-center justify-center rounded-lg bg-charcoal font-mono text-sm font-bold text-white hover:bg-crimson"
                      >
                        +
                      </button>
                    </div>
                  }
                </div>
                <p class="mt-2.5 text-[11px] text-zinc-400">
                  Disponible para recoger sin fila presentando tu e-Ticket QR.
                </p>
              </div>
            </article>
          }
        </div>

        <div class="mt-8 flex justify-center">
          <a
            routerLink="/dulceria"
            class="inline-flex items-center gap-2 rounded-xl border border-amber-gold/40 bg-amber-gold/10 px-5 py-3 text-xs font-bold text-amber-gold transition hover:bg-amber-gold hover:text-obsidian"
          >
            Ver carta completa de dulcería (15 opciones) →
          </a>
        </div>
      </section>

      <section
        id="club-ticketfast"
        #revealSection
        class="reveal-section mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div class="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-gold">
              Membresías para Cinéfilos
            </span>
            <h2 class="mt-1 font-display text-3xl font-extrabold text-white">
              Club TicketFast
            </h2>
          </div>

          <div class="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-1">
            <button
              type="button"
              (click)="planAnual.set(false)"
              class="rounded-lg px-4 py-2 text-xs font-bold transition"
              [class]="!planAnual() ? 'bg-crimson text-white shadow-crimson-glow' : 'text-zinc-300 hover:text-white'"
            >
              Plan Mensual
            </button>
            <button
              type="button"
              (click)="planAnual.set(true)"
              class="rounded-lg px-4 py-2 text-xs font-bold transition"
              [class]="planAnual() ? 'bg-amber-gold text-obsidian shadow-gold-glow' : 'text-zinc-300 hover:text-white'"
            >
              Plan Anual (-20%)
            </button>
          </div>
        </div>

        @if (avisoMembresia()) {
          <div class="mb-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
            {{ avisoMembresia() }}
          </div>
        }

        <div class="grid gap-6 lg:grid-cols-3">
          <article class="glass-card flex flex-col justify-between rounded-3xl border border-white/[0.08] p-7">
            <div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold uppercase tracking-wider text-zinc-400">Acceso Base</span>
                @if (experienciaService.membresiaActiva().plan === 'FREE') {
                  <span class="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                    Plan activo
                  </span>
                }
              </div>
              <h3 class="mt-1 font-display text-2xl font-bold text-white">TicketFast Free</h3>
              <p class="mt-4 font-mono text-4xl font-black tabular-nums text-white">
                S/ 0.00
                <span class="text-xs font-medium text-zinc-400">/ mes</span>
              </p>

              <ul class="mt-6 space-y-2.5 text-xs text-zinc-300">
                <li>✓ Compras online sin comisión (S/ 0.00)</li>
                <li>✓ Historial digital y e-Ticket QR inmediato</li>
                <li>✓ Calificaciones de sala 0–20</li>
              </ul>
            </div>

            <button
              type="button"
              (click)="seleccionarMembresia('FREE')"
              class="mt-8 w-full rounded-xl border border-white/15 bg-white/[0.05] py-3 text-xs font-bold text-white transition hover:bg-white/10"
            >
              {{ experienciaService.membresiaActiva().plan === 'FREE' ? 'Plan actual' : 'Cambiar a Free' }}
            </button>
          </article>

          <article class="glass-card relative flex flex-col justify-between rounded-3xl border border-crimson/60 bg-gradient-to-b from-crimson/15 via-cinema-card to-cinema-card p-7 shadow-crimson-glow">
            <div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold uppercase tracking-wider text-amber-gold">Para Frecuentes</span>
                @if (experienciaService.membresiaActiva().plan === 'PLUS') {
                  <span class="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-0.5 text-[10px] font-bold text-emerald-300">
                    Plan activo
                  </span>
                } @else {
                  <span class="rounded-full bg-crimson px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    Más popular
                  </span>
                }
              </div>
              <h3 class="mt-1 font-display text-2xl font-bold text-white">TicketFast Plus</h3>
              <p class="mt-4 font-mono text-4xl font-black tabular-nums text-amber-gold">
                {{ formatearSoles(planAnual() ? 39.9 : 49.9) }}
                <span class="text-xs font-medium text-zinc-300">/ mes</span>
              </p>

              <ul class="mt-6 space-y-2.5 text-xs text-zinc-200">
                <li>✓ 2 entradas mensuales incluidas (2D / 3D)</li>
                <li>✓ 15% de descuento en toda la dulcería</li>
                <li>✓ Acceso anticipado a preventas 24h antes</li>
                <li>✓ Cambio de horario flexible sin costo</li>
              </ul>
            </div>

            <button
              type="button"
              (click)="seleccionarMembresia('PLUS')"
              class="btn-crimson mt-8 w-full py-3 text-xs"
            >
              {{ experienciaService.membresiaActiva().plan === 'PLUS' ? 'Plan activo ✓' : 'Unirme a Plus' }}
            </button>
          </article>

          <article class="glass-card flex flex-col justify-between rounded-3xl border border-amber-gold/45 bg-gradient-to-b from-amber-gold/10 via-cinema-card to-obsidian p-7">
            <div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold uppercase tracking-wider text-amber-gold">Edición Coleccionista</span>
                @if (experienciaService.membresiaActiva().plan === 'BLACK') {
                  <span class="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                    Plan activo
                  </span>
                }
              </div>
              <h3 class="mt-1 font-display text-2xl font-bold text-white">TicketFast Black</h3>
              <p class="mt-4 font-mono text-4xl font-black tabular-nums text-white">
                {{ formatearSoles(planAnual() ? 79.9 : 99.9) }}
                <span class="text-xs font-medium text-zinc-400">/ mes</span>
              </p>

              <ul class="mt-6 space-y-2.5 text-xs text-zinc-200">
                <li>✓ 4 entradas mensuales en cualquier formato (incluye IMAX Laser y Sala VIP)</li>
                <li>✓ 25% de descuento en dulcería gourmet</li>
                <li>✓ Invitación exclusiva a avant-premières</li>
                <li>✓ Fila preferencial en todas las sedes</li>
              </ul>
            </div>

            <button
              type="button"
              (click)="seleccionarMembresia('BLACK')"
              class="btn-gold mt-8 w-full py-3 text-xs"
            >
              {{ experienciaService.membresiaActiva().plan === 'BLACK' ? 'Plan activo ✓' : 'Elegir Black' }}
            </button>
          </article>
        </div>
      </section>

      <section
        #revealSection
        class="reveal-section mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div class="mb-10 text-center">
          <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-gold">
            Flujo Ágil
          </span>
          <h2 class="mt-1 font-display text-3xl font-extrabold text-white">
            Tu experiencia en 4 pasos
          </h2>
        </div>

        <div class="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div class="pointer-events-none absolute left-10 right-10 top-9 hidden h-px bg-gradient-to-r from-crimson/50 via-amber-gold/50 to-emerald-400/50 lg:block"></div>

          @for (paso of pasosExperiencia; track paso.num) {
            <article class="glass-card relative rounded-2xl p-6">
              <span class="relative z-10 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-amber-gold/40 bg-charcoal font-mono text-sm font-black text-amber-gold">
                {{ paso.num }}
              </span>
              <h3 class="mt-4 font-display text-base font-bold text-white">{{ paso.titulo }}</h3>
              <p class="mt-2 text-xs leading-relaxed text-zinc-300">{{ paso.detalle }}</p>
            </article>
          }
        </div>
      </section>

      <section
        id="proximos-estrenos"
        #revealSection
        class="reveal-section mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div class="mb-8">
          <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-gold">
            Calendario Exclusivo
          </span>
          <h2 class="mt-1 font-display text-3xl font-extrabold text-white">
            Próximos Estrenos &amp; Preventas
          </h2>
        </div>

        <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          @for (estreno of proximosEstrenos; track estreno.id) {
            <article class="glass-card flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08]">
              <div>
                <div class="relative flex h-44 flex-col justify-between p-5" [class]="estreno.gradiente">
                  <div class="flex items-center justify-between gap-2">
                    <span class="rounded-md bg-[#07080c]/80 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-gold backdrop-blur">
                      {{ estreno.fecha }}
                    </span>
                    <span class="rounded-md bg-[#07080c]/75 px-2 py-0.5 text-[10px] font-semibold text-zinc-200">
                      {{ estreno.genero }}
                    </span>
                  </div>
                  <div class="flex flex-wrap gap-1.5">
                    @for (fmt of estreno.formatos; track fmt) {
                      <span class="rounded bg-black/55 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                        {{ fmt }}
                      </span>
                    }
                  </div>
                </div>

                <div class="p-5">
                  <h3 class="font-display text-lg font-bold text-white">{{ estreno.titulo }}</h3>
                  <p class="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-300">
                    {{ estreno.sinopsis }}
                  </p>
                </div>
              </div>

              <div class="space-y-2 px-5 pb-5">
                <button
                  type="button"
                  (click)="toggleAlertaPreventa(estreno)"
                  class="w-full rounded-xl px-4 py-2.5 text-xs font-bold transition"
                  [class]="
                    experienciaService.tieneAlerta(estreno.id)
                      ? 'border border-emerald-500/45 bg-emerald-500/20 text-emerald-300'
                      : 'border border-white/15 bg-white/[0.05] text-zinc-100 hover:border-amber-gold/50 hover:text-amber-gold'
                  "
                >
                  {{
                    experienciaService.tieneAlerta(estreno.id)
                      ? '✓ Alerta activada'
                      : 'Avísame al abrir preventa'
                  }}
                </button>
                @if (experienciaService.tieneAlerta(estreno.id) && authService.isAuthenticated()) {
                  <a
                    routerLink="/mis-reservas"
                    class="block text-center text-[11px] font-semibold text-amber-gold hover:underline"
                  >
                    Ver en Mis Reservas →
                  </a>
                }
              </div>
            </article>
          }
        </div>
      </section>

      <section
        #revealSection
        class="reveal-section mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div class="mb-8">
          <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-gold">
            Hardware y Software
          </span>
          <h2 class="mt-1 font-display text-3xl font-extrabold text-white">
            Tecnología e Ingeniería detrás de Cada Función
          </h2>
        </div>

        <div class="grid gap-5 md:grid-cols-2">
          <article class="glass-card rounded-2xl border border-white/[0.08] p-6">
            <span class="font-mono text-xs font-bold text-amber-gold">01 · IMAGEN</span>
            <h3 class="mt-2 font-display text-xl font-bold text-white">Proyección Láser Dual 4K</h3>
            <p class="mt-2 text-sm leading-relaxed text-zinc-300">
              Contraste nativo ultra profundo y calibración cromática diaria para negros reales y brillo uniforme en toda la pantalla.
            </p>
          </article>

          <article class="glass-card rounded-2xl border border-white/[0.08] p-6">
            <span class="font-mono text-xs font-bold text-crimson-glow">02 · ACÚSTICA</span>
            <h3 class="mt-2 font-display text-xl font-bold text-white">Audio Espacial 360°</h3>
            <p class="mt-2 text-sm leading-relaxed text-zinc-300">
              64 canales independientes con calibración acústica por zona de butacas para envolver cada escena.
            </p>
          </article>

          <article class="glass-card rounded-2xl border border-white/[0.08] p-6">
            <span class="font-mono text-xs font-bold text-emerald-400">03 · CONCURRENCIA</span>
            <h3 class="mt-2 font-display text-xl font-bold text-white">Motor Transaccional Anti-Colisiones</h3>
            <p class="mt-2 text-sm leading-relaxed text-zinc-300">
              Reservas con bloqueo pesimista en tiempo real que garantizan cero doble venta incluso en estrenos agotados.
            </p>
          </article>

          <article class="glass-card rounded-2xl border border-white/[0.08] p-6">
            <span class="font-mono text-xs font-bold text-amber-gold">04 · SOSTENIBILIDAD</span>
            <h3 class="mt-2 font-display text-xl font-bold text-white">Ecosistema 100% Sin Papel</h3>
            <p class="mt-2 text-sm leading-relaxed text-zinc-300">
              Más de 180 kg de papel térmico ahorrados gracias al ingreso directo con e-Ticket QR desde el móvil.
            </p>
          </article>
        </div>

        <div class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          @for (premio of reconocimientos; track premio) {
            <div class="glass-panel rounded-xl px-4 py-3 text-center text-xs font-semibold text-zinc-200">
              {{ premio }}
            </div>
          }
        </div>
      </section>

      <section
        id="sedes-lima"
        #revealSection
        class="reveal-section mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div class="mb-8">
          <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-gold">
            Nuestras Sedes en Lima
          </span>
          <h2 class="mt-1 font-display text-3xl font-extrabold text-white">
            Tres ubicaciones pensadas para ti
          </h2>
        </div>

        <div class="grid gap-6 md:grid-cols-3">
          @for (sede of sedesLima; track sede.nombre) {
            <article class="glass-card flex flex-col justify-between rounded-2xl border border-white/[0.08] p-6 transition hover:border-amber-gold/30">
              <div>
                <div class="flex items-center justify-between gap-2">
                  <span class="rounded-full bg-crimson/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-crimson-glow">
                    {{ sede.etiqueta }}
                  </span>
                  <span class="font-mono text-xs font-bold text-amber-gold">{{ sede.salas }}</span>
                </div>

                <h3 class="mt-3 font-display text-xl font-bold text-white">{{ sede.nombre }}</h3>
                <p class="mt-2 text-xs text-zinc-300">{{ sede.direccion }}</p>
                <p class="mt-1 font-mono text-[11px] text-zinc-400">{{ sede.horario }}</p>

                <div class="mt-4 flex flex-wrap gap-1.5">
                  @for (fmt of sede.formatos; track fmt) {
                    <span class="rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] font-semibold text-zinc-200">
                      {{ fmt }}
                    </span>
                  }
                </div>
              </div>

              <a
                routerLink="/cartelera"
                [queryParams]="{ sede: sede.sedeQuery }"
                class="mt-6 inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-bold text-zinc-100 transition hover:border-crimson/60 hover:bg-crimson/20"
              >
                Ver funciones disponibles
              </a>
            </article>
          }
        </div>
      </section>

      <section
        #revealSection
        class="reveal-section mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div class="glass-card grid gap-8 rounded-3xl border border-white/[0.08] p-7 sm:p-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-gold">
              Experiencias a Medida
            </span>
            <h2 class="mt-2 font-display text-3xl font-extrabold text-white">
              Salas Privadas &amp; Eventos Corporativos
            </h2>
            <p class="mt-3 text-sm leading-relaxed text-zinc-200">
              Reserva una sala completa para empresas, universidades, lanzamientos de marca, torneos de gaming en pantalla gigante o funciones privadas de cumpleaños.
            </p>

            <div class="mt-5 flex flex-wrap gap-2">
              <span class="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-xs font-medium text-zinc-200">
                Salas de 48 a 80 butacas
              </span>
              <span class="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-xs font-medium text-zinc-200">
                Micrófono y proyección HDMI/4K
              </span>
              <span class="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-xs font-medium text-zinc-200">
                Catering y combos personalizados
              </span>
            </div>
          </div>

          <div class="flex flex-col items-start justify-center rounded-2xl border border-white/10 bg-[#07080c]/60 p-6 lg:items-end lg:text-right">
            <p class="text-xs text-zinc-300">Cotización directa con nuestro equipo de eventos</p>
            <p class="mt-1 font-display text-lg font-bold text-white">Respuesta en menos de 24 horas</p>
            <button
              type="button"
              (click)="abrirModalCotizacion()"
              class="btn-gold mt-5 px-6 py-3 text-sm"
            >
              Solicitar cotización
            </button>
          </div>
        </div>
      </section>

      <section
        #revealSection
        class="reveal-section mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-gold">
              En Cartelera Hoy
            </span>
            <h2 class="mt-1 font-display text-3xl font-extrabold text-white">
              Avance de Estrenos
            </h2>
          </div>

          <a
            routerLink="/cartelera"
            class="text-sm font-bold text-amber-gold transition hover:text-amber-gold-soft"
          >
            Ver toda la cartelera y horarios →
          </a>
        </div>

        @if (estrenosPreview().length > 0) {
          <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            @for (item of estrenosPreview(); track item.pelicula.id) {
              <a
                routerLink="/cartelera"
                class="glass-card group flex flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1.5 hover:border-amber-gold/35"
              >
                <div class="relative aspect-[2/3] overflow-hidden bg-charcoal">
                  <div class="h-full w-full transition-transform duration-500 group-hover:scale-105">
                    <app-poster-canvas [pelicula]="item.pelicula" />
                  </div>
                  <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-cinema-card via-transparent to-black/25"></div>
                  <span class="absolute left-3 top-3 rounded-md border border-amber-gold/35 bg-[#07080c]/80 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-gold backdrop-blur-md">
                    {{ item.pelicula.clasificacion }}
                  </span>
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

                <div class="flex flex-1 items-center justify-between gap-3 p-5">
                  <div>
                    <span class="text-[11px] font-bold uppercase tracking-wider text-crimson-glow">
                      {{ item.pelicula.genero }}
                    </span>
                    <h3 class="mt-1 font-display text-lg font-bold text-white transition group-hover:text-amber-gold-soft">
                      {{ item.pelicula.titulo }}
                    </h3>
                  </div>
                  @if (item.precioDesde !== null) {
                    <div class="shrink-0 text-right">
                      <p class="text-[10px] text-zinc-400">Desde</p>
                      <p class="font-mono text-sm font-extrabold text-amber-gold">
                        {{ item.precioDesde | currency: 'PEN' : 'S/ ' : '1.2-2' }}
                      </p>
                    </div>
                  }
                </div>
              </a>
            }
          </div>
        }
      </section>

      <section
        id="faq-comunidad"
        #revealSection
        class="reveal-section mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div class="grid gap-12 lg:grid-cols-2 lg:items-start">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-gold">
              Prueba Social
            </span>
            <h2 class="mt-1 font-display text-3xl font-extrabold text-white">
              Lo que dicen nuestros cinéfilos
            </h2>

            <div class="mt-6 space-y-4">
              @for (t of testimonios; track t.nombre) {
                <article class="glass-card rounded-2xl p-5">
                  <div class="flex items-center justify-between gap-3">
                    <div class="flex items-center gap-3">
                      <span class="flex h-9 w-9 items-center justify-center rounded-full bg-crimson/20 font-mono text-xs font-bold text-red-200">
                        {{ t.iniciales }}
                      </span>
                      <div>
                        <p class="text-sm font-bold text-white">{{ t.nombre }}</p>
                        <p class="text-[11px] text-emerald-400">✓ Reserva verificada</p>
                      </div>
                    </div>
                    <span class="font-mono text-xs font-bold text-amber-gold">★★★★★</span>
                  </div>
                  <p class="mt-3 text-xs leading-relaxed text-zinc-200">"{{ t.comentario }}"</p>
                </article>
              }
            </div>
          </div>

          <div>
            <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-gold">
              Dudas Comunes
            </span>
            <h2 class="mt-1 font-display text-3xl font-extrabold text-white">
              Preguntas frecuentes
            </h2>

            <div class="mt-6 space-y-3">
              @for (item of faqs; track item.pregunta; let i = $index) {
                <div class="glass-card overflow-hidden rounded-2xl">
                  <button
                    type="button"
                    (click)="toggleFaq(i)"
                    class="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-white transition hover:bg-white/[0.03]"
                  >
                    <span>{{ item.pregunta }}</span>
                    <span class="font-mono text-base text-amber-gold">
                      {{ faqAbierto() === i ? '−' : '+' }}
                    </span>
                  </button>
                  @if (faqAbierto() === i) {
                    <div class="border-t border-white/[0.07] px-5 py-3.5 text-xs leading-relaxed text-zinc-300">
                      {{ item.respuesta }}
                    </div>
                  }
                </div>
              }
            </div>
          </div>
        </div>
      </section>

      <section
        #revealSection
        class="reveal-section mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
      >
        <div class="glass-panel rounded-3xl p-7 sm:p-10">
          <div class="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <span class="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-gold">
                Comunidad TicketFast
              </span>
              <h2 class="mt-1 font-display text-2xl font-extrabold text-white sm:text-3xl">
                Boletín de Estrenos y Preventas
              </h2>
              <p class="mt-2 text-sm text-zinc-300">
                Entérate antes que nadie de estrenos IMAX Laser, funciones 2x1 y eventos especiales en Lima.
              </p>
            </div>

            <div>
              @if (boletinConfirmado()) {
                <div class="rounded-2xl border border-emerald-500/40 bg-emerald-500/15 px-5 py-4 text-sm font-semibold text-emerald-200">
                  ¡Listo! Te avisaremos primero sobre estrenos, 2x1 y preventas.
                </div>
              } @else {
                <div class="flex flex-col gap-2.5 sm:flex-row">
                  <input
                    type="email"
                    [ngModel]="boletinEmail()"
                    (ngModelChange)="boletinEmail.set($event)"
                    placeholder="tu-correo@ejemplo.com"
                    class="input-cinema flex-1 py-3"
                  />
                  <button
                    type="button"
                    (click)="suscribirBoletin()"
                    class="btn-crimson shrink-0 px-5 py-3 text-xs"
                  >
                    Suscribirme gratis
                  </button>
                </div>
                @if (boletinError()) {
                  <p class="mt-1.5 text-xs text-crimson-glow">{{ boletinError() }}</p>
                }
              }
            </div>
          </div>
        </div>
      </section>

      <section
        #revealSection
        class="reveal-section mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8"
      >
        <div class="glass-card relative overflow-hidden rounded-3xl border border-crimson/35 bg-gradient-to-r from-crimson/25 via-charcoal to-obsidian p-8 sm:p-14">
          <div class="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-amber-gold/15 blur-3xl"></div>
          <div class="relative flex flex-wrap items-center justify-between gap-6">
            <div>
              <h2 class="font-display text-3xl font-black text-white sm:text-4xl">
                Tu asiento perfecto te espera hoy
              </h2>
              <p class="mt-2 max-w-xl text-sm text-zinc-200">
                Explora la cartelera de nuestras sedes en Lima, reserva en 30 segundos y entra directo con tu código QR.
              </p>
            </div>
            <div class="flex flex-wrap gap-3">
              <a routerLink="/cartelera" class="btn-crimson px-7 py-3.5 text-sm">
                Ir a Cartelera
              </a>
              @if (!authService.isAuthenticated()) {
                <a
                  routerLink="/register"
                  class="rounded-xl border border-white/20 bg-white/[0.06] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Crear cuenta gratis
                </a>
              }
            </div>
          </div>
        </div>
      </section>
    </div>

    @if (experienciaService.cantidadCombos() > 0) {
      <a
        routerLink="/cartelera"
        class="glass-card fixed bottom-5 right-5 z-40 flex items-center gap-3 rounded-2xl border border-amber-gold/45 bg-[#111218]/95 px-4 py-3 text-xs font-bold text-white shadow-cinema transition hover:-translate-y-0.5 hover:border-amber-gold"
      >
        <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-gold/20 font-mono text-amber-gold">
          {{ experienciaService.cantidadCombos() }}
        </span>
        <span>
          {{ experienciaService.cantidadCombos() === 1 ? '1 combo en tu visita' : experienciaService.cantidadCombos() + ' combos en tu visita' }}
          ·
          <strong class="font-mono text-amber-gold">{{ formatearSoles(experienciaService.totalCombos()) }}</strong>
          · Ir a elegir película →
        </span>
      </a>
    }

    @if (planPorConfirmar(); as planTarget) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        (click)="planPorConfirmar.set(null)"
      >
        <div
          class="animate-fade-up glass-card w-full max-w-md rounded-3xl border border-amber-gold/30 p-6"
          (click)="$event.stopPropagation()"
        >
          <span class="text-[11px] font-bold uppercase tracking-widest text-amber-gold">
            Club TicketFast
          </span>
          <h3 class="mt-1 font-display text-xl font-bold text-white">
            Confirmar cambio a TicketFast {{ planTarget }}
          </h3>
          <p class="mt-2 text-xs leading-relaxed text-zinc-300">
            Tu membresía se activará inmediatamente en tu cuenta con ciclo
            <strong class="text-white">{{ planAnual() ? 'Anual (-20%)' : 'Mensual' }}</strong>
            y sus descuentos en dulcería se aplicarán automáticamente al reservar.
          </p>
          <div class="mt-6 flex justify-end gap-2">
            <button
              type="button"
              (click)="planPorConfirmar.set(null)"
              class="rounded-xl border border-white/15 px-4 py-2 text-xs text-zinc-200"
            >
              Cancelar
            </button>
            <button type="button" (click)="confirmarMembresia()" class="btn-gold py-2 text-xs">
              Activar ahora
            </button>
          </div>
        </div>
      </div>
    }

    @if (modalCotizacionAbierto()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        (click)="modalCotizacionAbierto.set(false)"
      >
        <div
          class="animate-fade-up glass-card w-full max-w-md rounded-3xl border border-white/15 p-6"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-start justify-between gap-3">
            <div>
              <span class="text-[11px] font-bold uppercase tracking-widest text-amber-gold">
                Eventos Corporativos
              </span>
              <h3 class="mt-1 font-display text-xl font-bold text-white">
                Solicitar cotización
              </h3>
            </div>
            <button
              type="button"
              (click)="modalCotizacionAbierto.set(false)"
              class="rounded-lg p-1.5 text-zinc-300 hover:bg-white/10 hover:text-white"
            >
              ✕
            </button>
          </div>

          @if (cotizacionEnviada()) {
            <div class="mt-5 rounded-2xl border border-emerald-500/40 bg-emerald-500/15 p-5 text-center">
              <p class="text-sm font-bold text-emerald-200">
                Solicitud recibida ({{ codigoEventoCreado() }}) · Un asesor te contactará en menos de 24h
              </p>
              <div class="mt-4 flex flex-wrap justify-center gap-2">
                @if (authService.isAuthenticated()) {
                  <a
                    routerLink="/mis-reservas"
                    (click)="modalCotizacionAbierto.set(false)"
                    class="rounded-xl border border-white/20 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
                  >
                    Ver en Mis Reservas
                  </a>
                }
                <button
                  type="button"
                  (click)="modalCotizacionAbierto.set(false)"
                  class="btn-gold py-2 text-xs"
                >
                  Entendido
                </button>
              </div>
            </div>
          } @else {
            <div class="mt-4 space-y-3 text-xs">
              <div>
                <label class="mb-1 block font-medium text-zinc-200">Nombre o Empresa</label>
                <input
                  type="text"
                  [ngModel]="cotizNombre()"
                  (ngModelChange)="cotizNombre.set($event)"
                  placeholder="Ej. Tech Perú S.A.C."
                  class="input-cinema py-2.5 text-xs"
                />
              </div>
              <div>
                <label class="mb-1 block font-medium text-zinc-200">Correo de contacto</label>
                <input
                  type="email"
                  [ngModel]="cotizEmail()"
                  (ngModelChange)="cotizEmail.set($event)"
                  placeholder="eventos@empresa.com"
                  class="input-cinema py-2.5 text-xs"
                />
              </div>
              <div class="grid grid-cols-2 gap-2.5">
                <div>
                  <label class="mb-1 block font-medium text-zinc-200">Sede</label>
                  <select
                    [ngModel]="cotizSede()"
                    (ngModelChange)="cotizSede.set($event)"
                    class="input-cinema py-2.5 text-xs"
                  >
                    <option value="Miraflores">Miraflores</option>
                    <option value="San Isidro">San Isidro</option>
                    <option value="Surco">Surco</option>
                  </select>
                </div>
                <div>
                  <label class="mb-1 block font-medium text-zinc-200">Tipo de evento</label>
                  <select
                    [ngModel]="cotizTipo()"
                    (ngModelChange)="cotizTipo.set($event)"
                    class="input-cinema py-2.5 text-xs"
                  >
                    <option value="Función Privada Corporativa">Función Privada</option>
                    <option value="Lanzamiento de Marca">Lanzamiento de Marca</option>
                    <option value="Torneo de Gaming">Torneo de Gaming</option>
                    <option value="Cumpleaños / Universitario">Cumpleaños / Evento</option>
                  </select>
                </div>
              </div>
              @if (cotizError()) {
                <p class="text-[11px] text-crimson-glow">{{ cotizError() }}</p>
              }
              <div class="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  (click)="modalCotizacionAbierto.set(false)"
                  class="rounded-xl border border-white/15 px-4 py-2 text-xs text-zinc-200"
                >
                  Cancelar
                </button>
                <button type="button" (click)="enviarCotizacion()" class="btn-crimson py-2 text-xs">
                  Enviar solicitud
                </button>
              </div>
            </div>
          }
        </div>
      </div>
    }
  `,
})
export class InicioComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly carteleraService = inject(CarteleraService);
  private readonly router = inject(Router);
  readonly authService = inject(AuthService);
  readonly experienciaService = inject(ExperienciaService);

  readonly revealElements = viewChildren<ElementRef<HTMLElement>>('revealSection');

  private observer: IntersectionObserver | null = null;
  private counterAnimated = false;
  private counterTimer: ReturnType<typeof setInterval> | null = null;

  readonly scrollProgreso = signal(0);
  readonly peliculas = signal<PeliculaDto[]>([]);
  readonly funciones = signal<FuncionDto[]>([]);

  readonly entradasCounter = signal(0);
  readonly segundosCounter = signal(0);
  readonly ratingCounter = signal('0.0');

  readonly hitoSeleccionado = signal(0);
  readonly salaActivaIdx = signal(0);
  readonly categoriaCombo = signal<CategoriaCombo>('DUO');
  readonly planAnual = signal(false);
  readonly planPorConfirmar = signal<PlanMembresia | null>(null);
  readonly avisoMembresia = signal<string | null>(null);
  readonly faqAbierto = signal<number | null>(0);

  readonly modalCotizacionAbierto = signal(false);
  readonly cotizacionEnviada = signal(false);
  readonly codigoEventoCreado = signal('');
  readonly cotizNombre = signal('');
  readonly cotizEmail = signal('');
  readonly cotizSede = signal('Miraflores');
  readonly cotizTipo = signal('Función Privada Corporativa');
  readonly cotizError = signal<string | null>(null);

  readonly boletinEmail = signal('');
  readonly boletinConfirmado = signal(false);
  readonly boletinError = signal<string | null>(null);

  readonly qrDemoCells = computed(() => generarQrDecorativo('TICKETFAST-PASS-E5'));

  readonly accesosRapidos = [
    { id: 'origen-historia', label: 'Historia' },
    { id: 'salas-experiencia', label: 'Salas' },
    { id: 'confiteria', label: 'Dulcería' },
    { id: 'club-ticketfast', label: 'Club TicketFast' },
    { id: 'proximos-estrenos', label: 'Próximos Estrenos' },
    { id: 'sedes-lima', label: 'Sedes' },
    { id: 'faq-comunidad', label: 'FAQ' },
  ];

  readonly combos: ComboItem[] = [
    {
      id: 'duo-1',
      categoria: 'DUO',
      nombre: 'Combo Estreno Dúo',
      incluye: ['1 Popcorn gigante salado o dulce', '2 Gaseosas grandes (32 oz)'],
      precio: 39.9,
      ahorro: 'Ahorra S/ 8.00',
      acento: 'bg-crimson/20 text-crimson-glow',
    },
    {
      id: 'duo-2',
      categoria: 'DUO',
      nombre: 'Pack IMAX Familiar',
      incluye: ['2 Popcorn grandes', '4 Gaseosas medianas', '1 Nachos con queso'],
      precio: 68.0,
      ahorro: 'Ahorra S/ 14.00',
      acento: 'bg-amber-gold/15 text-amber-gold',
    },
    {
      id: 'duo-3',
      categoria: 'DUO',
      nombre: 'Combo Pareja Dulce',
      incluye: ['1 Popcorn grande mixto', '2 Bebidas grandes', '2 Chocolates'],
      precio: 44.5,
      ahorro: 'Ahorra S/ 7.50',
      acento: 'bg-crimson/20 text-crimson-glow',
    },
    {
      id: 'ind-1',
      categoria: 'INDIVIDUAL',
      nombre: 'Combo Clásico Personal',
      incluye: ['1 Popcorn mediano', '1 Gaseosa mediana (22 oz)'],
      precio: 22.0,
      ahorro: 'Ahorra S/ 4.00',
      acento: 'bg-white/10 text-zinc-200',
    },
    {
      id: 'ind-2',
      categoria: 'INDIVIDUAL',
      nombre: 'Combo Hot Dog Express',
      incluye: ['1 Hot Dog americano', '1 Gaseosa mediana', 'Papas al hilo'],
      precio: 24.9,
      ahorro: 'Ahorra S/ 4.50',
      acento: 'bg-amber-gold/15 text-amber-gold',
    },
    {
      id: 'ind-3',
      categoria: 'INDIVIDUAL',
      nombre: 'Combo Ligero Cero',
      incluye: ['1 Popcorn chico sin mantequilla', '1 Agua mineral o té helado'],
      precio: 18.5,
      ahorro: 'Ahorra S/ 3.00',
      acento: 'bg-emerald-500/15 text-emerald-400',
    },
    {
      id: 'gou-1',
      categoria: 'GOURMET',
      nombre: 'Popcorn Caramelo Artesanal',
      incluye: ['Popcorn bañado en caramelo y sal marina', '1 Bebida artesanal fría'],
      precio: 31.0,
      ahorro: 'Ahorra S/ 5.00',
      acento: 'bg-amber-gold/15 text-amber-gold',
    },
    {
      id: 'gou-2',
      categoria: 'GOURMET',
      nombre: 'Nachos Cheddar Premium',
      incluye: ['Nachos crocantes con queso cheddar caliente', 'Guacamole y jalapeños', '1 Bebida grande'],
      precio: 34.0,
      ahorro: 'Ahorra S/ 6.00',
      acento: 'bg-crimson/20 text-crimson-glow',
    },
    {
      id: 'gou-3',
      categoria: 'GOURMET',
      nombre: 'Box Sala VIP',
      incluye: ['Tequeños de queso con guacamole', 'Popcorn caramelo', '2 Bebidas premium'],
      precio: 54.0,
      ahorro: 'Ahorra S/ 10.00',
      acento: 'bg-amber-gold/15 text-amber-gold',
    },
  ];

  readonly proximosEstrenos: ProximoEstreno[] = [
    {
      id: 101,
      titulo: 'Órbita Silenciosa',
      fecha: 'Dic 2026',
      genero: 'Ciencia Ficción',
      formatos: ['IMAX Laser', 'VIP'],
      sinopsis: 'Una misión de reparación lunar descubre una señal repetida cada 19 segundos bajo el mar de la Tranquilidad.',
      gradiente: 'bg-gradient-to-br from-slate-900 via-blue-950 to-obsidian',
    },
    {
      id: 102,
      titulo: 'La Última Partida',
      fecha: 'Ene 2027',
      genero: 'Thriller',
      formatos: ['Prime 2D', 'VIP'],
      sinopsis: 'Un campeón de ajedrez recibe un desafío anónimo en Lima donde cada movimiento revela un secreto del pasado.',
      gradiente: 'bg-gradient-to-br from-zinc-900 via-red-950 to-obsidian',
    },
    {
      id: 103,
      titulo: 'Guardianes de Paracas',
      fecha: 'Ene 2027',
      genero: 'Animación',
      formatos: ['Prime 3D', '2D'],
      sinopsis: 'Una aventura animada sobre aves migratorias y antiguos espíritus del desierto costero peruano.',
      gradiente: 'bg-gradient-to-br from-zinc-900 via-amber-950/80 to-obsidian',
    },
    {
      id: 104,
      titulo: 'Frecuencia Cero',
      fecha: 'Feb 2027',
      genero: 'Acción',
      formatos: ['IMAX Laser', '3D'],
      sinopsis: 'Un equipo de rescate submarino debe recuperar una caja negra a 4,000 metros antes de que colapse la fosa.',
      gradiente: 'bg-gradient-to-br from-slate-950 via-emerald-950/70 to-obsidian',
    },
  ];

  readonly diasEspeciales = [
    {
      dia: 'Lunes',
      titulo: 'Lunes Cinéfilo',
      detalle: 'Entradas 2D y 3D con tarifa preferencial durante todo el día.',
    },
    {
      dia: 'Martes',
      titulo: 'Martes 2x1 Digital',
      detalle: 'Comprando con Yape o Plin directamente desde la web.',
    },
    {
      dia: 'Miércoles',
      titulo: 'Miércoles de Estreno IMAX',
      detalle: 'Funciones anticipadas en gran formato desde las 19:00.',
    },
    {
      dia: 'Domingo',
      titulo: 'Domingo en Familia',
      detalle: 'Combos familiares con ahorro automático en dulcería.',
    },
  ];

  readonly comparativaTarifas = [
    {
      formato: '2D Prime',
      query: '2D',
      rango: 'S/ 22 – S/ 24',
      audio: 'Digital Multicanal',
      pantalla: 'Alta luminosidad',
      ideal: 'Comedia, drama y familia',
    },
    {
      formato: '3D Laser',
      query: '3D',
      rango: 'S/ 26 – S/ 28',
      audio: 'Envolvente 7.1',
      pantalla: 'Láser 3D activo',
      ideal: 'Aventura y animación',
    },
    {
      formato: 'IMAX Laser',
      query: 'IMAX',
      rango: 'S/ 38 – S/ 42',
      audio: 'Espacial 360°',
      pantalla: 'Panorámica Dual 4K',
      ideal: 'Estrenos sci-fi y acción',
    },
    {
      formato: 'Sala VIP',
      query: 'VIP',
      rango: 'S/ 32 – S/ 36',
      audio: 'Sala Privada',
      pantalla: 'Láser 4K íntima',
      ideal: 'Máximo confort y reclinación',
    },
  ];

  readonly reconocimientos = [
    'Premio Innovación Digital 2025',
    'Certificación Proyección Láser',
    'Sello Experiencia Cliente 4.9★',
    'Cine Eco-Digital 100% QR',
  ];

  readonly hitos: HitoHistoria[] = [
    {
      anio: '2019',
      etapa: 'Fundación',
      titulo: 'Primera sede en Miraflores',
      descripcion:
        'Abrimos nuestras puertas en el corazón de Miraflores con 4 salas equipadas con proyección láser y sonido envolvente calibrado.',
      reto: 'Diferenciarse de las cadenas tradicionales eliminando filas en dulcería y boletería.',
      metrica: '42,000 asistentes el primer año',
    },
    {
      anio: '2021',
      etapa: 'Ingeniería Propia',
      titulo: 'Motor de bloqueo pesimista de butacas',
      descripcion:
        'Lanzamos nuestra plataforma web con selección en tiempo real y bloqueo transaccional en base de datos para impedir cualquier doble venta.',
      reto: 'Soportar picos de alta demanda en estrenos nocturnos sin errores de concurrencia.',
      metrica: '0% colisiones de asientos',
    },
    {
      anio: '2023',
      etapa: 'Expansión',
      titulo: 'Expansión a 3 sedes en Lima',
      descripcion:
        'Inauguramos las sedes de San Isidro y Surco, consolidando 18 salas interconectadas bajo un solo inventario digital en vivo.',
      reto: 'Sincronizar disponibilidad y reportes de ocupación de todas las sedes al instante.',
      metrica: '18 salas activas en Lima',
    },
    {
      anio: '2024',
      etapa: 'Alto Formato',
      titulo: 'Certificación IMAX Laser & Salas VIP',
      descripcion:
        'Incorporamos pantallas IMAX Laser de gran formato y salas VIP íntimas con butacas preferentes y acústica de precisión.',
      reto: 'Ofrecer experiencia de sala premium manteniendo precios accesibles y claros.',
      metrica: '98.4% satisfacción en audio e imagen',
    },
    {
      anio: '2026',
      etapa: 'Ecosistema Digital',
      titulo: 'Ecosistema 100% sin papel con Yape/Plin y QR',
      descripcion:
        'Integramos pagos locales instantáneos sin recargos y pases digitales con código QR verificable en puerta.',
      reto: 'Reducir el tiempo total de compra a menos de 30 segundos desde el móvil.',
      metrica: '+250K entradas digitales',
    },
  ];

  readonly salasShowcase: SalaShowcase[] = [
    {
      id: 'IMAX',
      formatoQuery: 'IMAX',
      nombre: 'IMAX Laser',
      etiqueta: 'GRAN FORMATO · 4K',
      descripcion:
        'Pantalla panorámica de borde a borde con doble proyección láser, contraste profundo y audio direccional de precisión.',
      capacidad: '80 butacas',
      audio: 'Envolvente 360°',
      butaca: 'Ergonómica + Preferente',
      indicadores: [
        { label: 'Resolución y contraste láser', porcentaje: 99 },
        { label: 'Acústica inmersiva 360°', porcentaje: 97 },
        { label: 'Visibilidad panorámica', porcentaje: 98 },
        { label: 'Confort y amplitud', porcentaje: 92 },
      ],
    },
    {
      id: 'PRIME',
      formatoQuery: '3D',
      nombre: 'Prime 2D / 3D',
      etiqueta: 'ALTA LUMINOSIDAD',
      descripcion:
        'Imagen nítida de alta luminosidad en 2D y 3D con ergonomía calibrada para disfrutar maratones de cine sin fatiga.',
      capacidad: '70 butacas',
      audio: 'Digital Multicanal',
      butaca: 'Estándar + Preferente',
      indicadores: [
        { label: 'Luminosidad y color', porcentaje: 93 },
        { label: 'Claridad de diálogos', porcentaje: 94 },
        { label: 'Visibilidad desde cualquier fila', porcentaje: 95 },
        { label: 'Comodidad prolongada', porcentaje: 90 },
      ],
    },
    {
      id: 'VIP',
      formatoQuery: 'VIP',
      nombre: 'Sala VIP',
      etiqueta: 'EXPERIENCIA ÍNTIMA',
      descripcion:
        'Ambiente exclusivo con menos butacas por fila, mayor espacio entre piernas y ubicación preferente frente a pantalla.',
      capacidad: '48 butacas',
      audio: 'Acústica de Sala Privada',
      butaca: 'Reclinable VIP',
      indicadores: [
        { label: 'Privacidad y espacio personal', porcentaje: 99 },
        { label: 'Reclinación y descanso', porcentaje: 98 },
        { label: 'Balance acústico', porcentaje: 95 },
        { label: 'Ángulo óptimo de visión', porcentaje: 96 },
      ],
    },
  ];

  readonly pasosExperiencia = [
    {
      num: '01',
      titulo: 'Explora la cartelera',
      detalle: 'Filtra por género, formato o fecha y revisa las funciones activas en segundos.',
    },
    {
      num: '02',
      titulo: 'Elige tu butaca en vivo',
      detalle: 'Selecciona hasta 6 asientos en el mapa interactivo con bloqueo temporal garantizado.',
    },
    {
      num: '03',
      titulo: 'Paga sin comisiones',
      detalle: 'Usa Tarjeta, Yape o Plin con S/ 0.00 de recargo por servicio online.',
    },
    {
      num: '04',
      titulo: 'Presenta tu e-Ticket QR',
      detalle: 'Recibe tu pase digital al instante e ingresa directo a tu sala sin hacer colas.',
    },
  ];

  readonly sedesLima = [
    {
      sedeQuery: 'Miraflores',
      nombre: 'TicketFast Miraflores',
      etiqueta: 'Sede Fundadora',
      salas: '6 salas',
      direccion: 'Av. Larco 845, Miraflores · Lima',
      horario: 'Lun a Dom · 12:00 – 23:30',
      formatos: ['IMAX Laser', 'Prime 2D/3D', 'Sala VIP'],
    },
    {
      sedeQuery: 'San Isidro',
      nombre: 'TicketFast San Isidro',
      etiqueta: 'Sede Ejecutiva',
      salas: '5 salas',
      direccion: 'Av. Javier Prado Oeste 1420, San Isidro',
      horario: 'Lun a Dom · 13:00 – 23:30',
      formatos: ['Prime 3D', 'Sala VIP'],
    },
    {
      sedeQuery: 'Surco',
      nombre: 'TicketFast Surco',
      etiqueta: 'Sede Familiar',
      salas: '7 salas',
      direccion: 'Av. Caminos del Inca 610, Santiago de Surco',
      horario: 'Lun a Dom · 11:30 – 23:30',
      formatos: ['IMAX Laser', 'Prime 2D/3D'],
    },
  ];

  readonly testimonios = [
    {
      iniciales: 'AR',
      nombre: 'Andrea Rojas',
      comentario:
        'Elegimos nuestros asientos en IMAX y pagamos con Yape en menos de un minuto. Cero comisiones extra y el QR funcionó perfecto al entrar.',
    },
    {
      iniciales: 'DM',
      nombre: 'Diego Morales',
      comentario:
        'El mapa de butacas en vivo es rapidísimo. Fuimos un viernes de estreno y no tuvimos que hacer ni un minuto de cola en boletería.',
    },
    {
      iniciales: 'LV',
      nombre: 'Luciana Vargas',
      comentario:
        'Tuve que cancelar una reserva por un imprevisto y al instante liberaron los asientos y pude reprogramar para el día siguiente.',
    },
  ];

  readonly faqs: FaqItem[] = [
    {
      pregunta: '¿Cobran comisión por comprar online?',
      respuesta:
        'No. En TicketFast el cargo por servicio es S/ 0.00. Pagas exactamente el precio de tu entrada.',
    },
    {
      pregunta: '¿Qué pasa si dos personas eligen el mismo asiento?',
      respuesta:
        'Nuestro backend utiliza bloqueo pesimista transaccional en base de datos: el primero en confirmar asegura el asiento y el segundo recibe un aviso inmediato para elegir otra butaca disponible.',
    },
    {
      pregunta: '¿Cómo funciona el pago con Yape o Plin?',
      respuesta:
        'Seleccionas Yape / Plin en el checkout, ingresas tu celular de 9 dígitos y tu código de aprobación de 6 dígitos para confirmar al instante.',
    },
    {
      pregunta: '¿Puedo cancelar mi reserva?',
      respuesta:
        'Sí. Desde la sección Mis Reservas puedes cancelar cualquier reserva confirmada y tus butacas quedan liberadas inmediatamente.',
    },
    {
      pregunta: '¿Debo imprimir mi entrada?',
      respuesta:
        'No es necesario. Puedes mostrar tu e-Ticket QR desde el celular o imprimirlo/guardarlo en PDF si lo prefieres.',
    },
  ];

  readonly hitoActivo = computed(() => this.hitos[this.hitoSeleccionado()] ?? this.hitos[0]);
  readonly salaActiva = computed(
    () => this.salasShowcase[this.salaActivaIdx()] ?? this.salasShowcase[0]
  );
  readonly combosFiltrados = computed(() =>
    this.combos.filter((c) => c.categoria === this.categoriaCombo())
  );

  readonly estrenosPreview = computed<EstrenoPreview[]>(() => {
    const lista = this.peliculas().slice(0, 3);
    return lista.map((pelicula) => {
      const funcs = this.funciones().filter((f) => f.peliculaId === pelicula.id);
      const formatos = Array.from(new Set(funcs.map((f) => f.formato)));
      const precioDesde = funcs.length > 0 ? Math.min(...funcs.map((f) => f.precio)) : null;
      return { pelicula, formatos, precioDesde };
    });
  });

  @HostListener('window:scroll')
  onWindowScroll(): void {
    const doc = document.documentElement;
    const totalScroll = doc.scrollHeight - doc.clientHeight;
    if (totalScroll <= 0) {
      this.scrollProgreso.set(0);
      return;
    }
    const porcentaje = Math.min(100, Math.max(0, (window.scrollY / totalScroll) * 100));
    this.scrollProgreso.set(porcentaje);
  }

  ngOnInit(): void {
    forkJoin({
      peliculas: this.carteleraService.listarPeliculasActivas(),
      funciones: this.carteleraService.listarFunciones(),
    }).subscribe({
      next: ({ peliculas, funciones }) => {
        this.peliculas.set(peliculas);
        this.funciones.set(funciones);
      },
    });
  }

  ngAfterViewInit(): void {
    const elements = this.revealElements();
    if (typeof IntersectionObserver === 'undefined') {
      for (const el of elements) {
        el.nativeElement.classList.add('reveal-visible');
      }
      this.iniciarContadores();
      return;
    }

    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-visible');
            if (entry.target.getAttribute('data-metrics') === 'true') {
              this.iniciarContadores();
            }
            this.observer?.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.1 }
    );

    for (const el of elements) {
      this.observer.observe(el.nativeElement);
    }
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.observer = null;
    if (this.counterTimer) {
      clearInterval(this.counterTimer);
      this.counterTimer = null;
    }
  }

  scrollASeccion(id: string): void {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }

  formatearSoles(monto: number): string {
    return `S/ ${monto.toFixed(2)}`;
  }

  agregarComboAlCarrito(combo: ComboItem): void {
    this.experienciaService.agregarCombo({
      id: combo.id,
      nombre: combo.nombre,
      categoria: combo.categoria,
      precio: combo.precio,
      detalle: combo.incluye.join(' + '),
    });
  }

  seleccionarMembresia(plan: PlanMembresia): void {
    if (!this.authService.isAuthenticated()) {
      void this.router.navigate(['/register'], {
        queryParams: plan !== 'FREE' ? { plan: plan.toLowerCase() } : undefined,
      });
      return;
    }
    if (this.experienciaService.membresiaActiva().plan === plan) {
      this.avisoMembresia.set(`Ya cuentas con el plan TicketFast ${plan} activo.`);
      return;
    }
    this.planPorConfirmar.set(plan);
  }

  confirmarMembresia(): void {
    const plan = this.planPorConfirmar();
    if (!plan) return;
    this.experienciaService.activarMembresia(plan, this.planAnual() ? 'ANUAL' : 'MENSUAL');
    this.planPorConfirmar.set(null);
    this.avisoMembresia.set(
      `¡Membresía TicketFast ${plan} activada! Tus beneficios ya aplican en dulcería y reservas.`
    );
  }

  toggleAlertaPreventa(estreno: ProximoEstreno): void {
    this.experienciaService.toggleAlerta({
      id: estreno.id,
      titulo: estreno.titulo,
      fecha: estreno.fecha,
      formatos: estreno.formatos,
    });
  }

  toggleFaq(index: number): void {
    this.faqAbierto.update((actual) => (actual === index ? null : index));
  }

  abrirModalCotizacion(): void {
    this.cotizacionEnviada.set(false);
    this.cotizError.set(null);
    this.modalCotizacionAbierto.set(true);
  }

  enviarCotizacion(): void {
    const nombre = this.cotizNombre().trim();
    const email = this.cotizEmail().trim();
    if (nombre.length < 3) {
      this.cotizError.set('Ingresa el nombre o empresa de contacto.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.cotizError.set('Ingresa un correo de contacto válido.');
      return;
    }
    const creada = this.experienciaService.registrarEvento({
      empresa: nombre,
      email,
      sede: this.cotizSede(),
      tipoEvento: this.cotizTipo(),
    });
    this.codigoEventoCreado.set(creada.codigo);
    this.cotizError.set(null);
    this.cotizacionEnviada.set(true);
  }

  suscribirBoletin(): void {
    const email = this.boletinEmail().trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.boletinError.set('Ingresa un correo electrónico válido.');
      return;
    }
    this.boletinError.set(null);
    this.boletinConfirmado.set(true);
  }

  private iniciarContadores(): void {
    if (this.counterAnimated) return;
    this.counterAnimated = true;

    const totalPasos = 24;
    let paso = 0;

    this.counterTimer = setInterval(() => {
      paso++;
      const progreso = Math.min(paso / totalPasos, 1);
      this.entradasCounter.set(Math.round(250 * progreso));
      this.segundosCounter.set(Math.round(30 * progreso));
      this.ratingCounter.set((4.9 * progreso).toFixed(1));

      if (progreso >= 1 && this.counterTimer) {
        clearInterval(this.counterTimer);
        this.counterTimer = null;
      }
    }, 30);
  }
}

function generarQrDecorativo(seedText: string): { key: string; x: number; y: number }[] {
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
