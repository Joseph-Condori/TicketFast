import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  CATALOGO_DULCERIA,
  CATEGORIAS_DULCERIA,
  CategoriaDulceria,
  ExperienciaService,
  ProductoDulceria,
} from '../../core/services/experiencia.service';

type FiltroCategoria = 'Todos' | CategoriaDulceria;
type OrdenDulceria = 'DESTACADOS' | 'MENOR_PRECIO' | 'MAYOR_PRECIO';

@Component({
  selector: 'app-dulceria',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <!-- Cabecera Editorial -->
      <section class="glass-card relative overflow-hidden rounded-3xl border border-white/[0.08] p-6 sm:p-8">
        <div class="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-crimson/15 blur-3xl"></div>
        <div class="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-amber-gold/10 blur-3xl"></div>

        <div class="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div class="max-w-2xl">
            <span class="inline-flex items-center gap-2 rounded-full border border-amber-gold/35 bg-amber-gold/10 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-widest text-amber-gold">
              Confitería Digital · 15 opciones
            </span>
            <h1 class="mt-3 font-display text-3xl font-black tracking-tight text-white sm:text-4xl">
              Dulcería TicketFast — Pide online y recoge sin filas
            </h1>
            <p class="mt-2.5 text-sm leading-relaxed text-zinc-300">
              Combina combos, popcorn recién reventado, bebidas frías, snacks calientes y dulces artesanales. Todo se vincula directo a tu e-Ticket QR.
            </p>
          </div>

          <div class="shrink-0">
            @if (experienciaService.membresiaActiva().plan === 'PLUS') {
              <div class="rounded-2xl border border-amber-gold/40 bg-amber-gold/10 px-4 py-3">
                <p class="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-gold">
                  Beneficio Club Plus activo
                </p>
                <p class="mt-0.5 text-xs text-zinc-200">
                  15% de descuento automático aplicado en toda la dulcería.
                </p>
              </div>
            } @else if (experienciaService.membresiaActiva().plan === 'BLACK') {
              <div class="rounded-2xl border border-amber-gold/50 bg-gradient-to-br from-amber-gold/20 to-crimson/15 px-4 py-3">
                <p class="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-gold">
                  Beneficio Club Black activo
                </p>
                <p class="mt-0.5 text-xs text-zinc-100">
                  25% de descuento automático aplicado en toda la dulcería.
                </p>
              </div>
            } @else {
              <div class="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
                <div>
                  <p class="text-xs font-bold text-white">¿Quieres hasta 25% off en dulcería?</p>
                  <p class="text-[11px] text-zinc-400">Activa Club TicketFast Plus o Black en segundos.</p>
                </div>
                <a
                  routerLink="/"
                  fragment="club-ticketfast"
                  class="rounded-xl border border-amber-gold/45 bg-amber-gold/15 px-3 py-1.5 text-xs font-bold text-amber-gold transition hover:bg-amber-gold hover:text-obsidian"
                >
                  Ver Club →
                </a>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- Controles de filtrado y búsqueda -->
      <section class="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div class="flex flex-wrap gap-1.5 rounded-2xl border border-white/10 bg-white/[0.03] p-1.5">
          @for (cat of categoriasTab; track cat) {
            <button
              type="button"
              (click)="categoriaActiva.set(cat)"
              class="rounded-xl px-3.5 py-2 text-xs font-bold transition"
              [class]="
                categoriaActiva() === cat
                  ? 'bg-crimson text-white shadow-crimson-glow'
                  : 'text-zinc-300 hover:bg-white/5 hover:text-white'
              "
            >
              {{ cat }}
            </button>
          }
        </div>

        <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div class="relative">
            <svg
              class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="2"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />
            </svg>
            <input
              type="text"
              [ngModel]="busqueda()"
              (ngModelChange)="busqueda.set($event)"
              placeholder="Buscar combo, popcorn, nachos..."
              class="w-full rounded-xl border border-white/10 bg-charcoal/80 py-2 pl-9 pr-4 text-xs text-white placeholder-zinc-500 outline-none transition focus:border-amber-gold/50 sm:w-64"
            />
          </div>

          <select
            [ngModel]="orden()"
            (ngModelChange)="orden.set($event)"
            aria-label="Ordenar productos"
            class="rounded-xl border border-white/10 bg-charcoal/80 px-3.5 py-2 text-xs font-semibold text-zinc-200 outline-none transition focus:border-amber-gold/50"
          >
            <option value="DESTACADOS">Orden: Destacados</option>
            <option value="MENOR_PRECIO">Orden: Menor precio</option>
            <option value="MAYOR_PRECIO">Orden: Mayor precio</option>
          </select>
        </div>
      </section>

      <!-- Layout de 2 columnas en escritorio -->
      <section class="mt-8 grid gap-8 lg:grid-cols-12">
        <!-- Grilla de productos -->
        <div class="lg:col-span-8">
          @if (productosFiltrados().length === 0) {
            <div class="glass-card rounded-3xl border border-white/[0.08] p-10 text-center">
              <p class="font-display text-lg font-bold text-white">No encontramos productos con ese filtro</p>
              <p class="mt-1 text-xs text-zinc-400">Prueba otra categoría o limpia el término de búsqueda.</p>
              <button
                type="button"
                (click)="limpiarFiltros()"
                class="mt-4 rounded-xl border border-amber-gold/40 bg-amber-gold/15 px-4 py-2 text-xs font-bold text-amber-gold transition hover:bg-amber-gold hover:text-obsidian"
              >
                Mostrar los 15 productos
              </button>
            </div>
          } @else {
            <div class="grid gap-5 sm:grid-cols-2">
              @for (item of productosFiltrados(); track item.id) {
                <article class="glass-card flex flex-col justify-between rounded-2xl border border-white/[0.08] p-5 transition hover:border-amber-gold/35">
                  <div>
                    <div class="flex items-start justify-between gap-3">
                      <div class="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-obsidian/80">
                        @switch (item.icono) {
                          @case ('combo') {
                            <svg class="h-8 w-8" viewBox="0 0 36 36" fill="none">
                              <path d="M6 15h12l-1.5 14h-9L6 15z" fill="#dc2626" fill-opacity="0.85" stroke="#fbbf24" stroke-width="1.4" />
                              <path d="M8 15c0-3 2-4.5 4-4.5s4 1.5 4 4.5" stroke="#fde68a" stroke-width="1.4" />
                              <rect x="21" y="13" width="8" height="16" rx="2" fill="#18181b" stroke="#fbbf24" stroke-width="1.4" />
                              <path d="M25 13V8l3-2" stroke="#f59e0b" stroke-width="1.5" stroke-linecap="round" />
                            </svg>
                          }
                          @case ('popcorn') {
                            <svg class="h-8 w-8" viewBox="0 0 36 36" fill="none">
                              <path d="M10 14h16l-2 15H12l-2-15z" fill="#f59e0b" fill-opacity="0.25" stroke="#fbbf24" stroke-width="1.5" />
                              <path d="M14 14v15M22 14v15" stroke="#dc2626" stroke-width="1.5" />
                              <circle cx="14" cy="11" r="2.5" fill="#fde68a" />
                              <circle cx="18" cy="9.5" r="2.8" fill="#fef3c7" />
                              <circle cx="22" cy="11" r="2.5" fill="#fde68a" />
                            </svg>
                          }
                          @case ('bebida') {
                            <svg class="h-8 w-8" viewBox="0 0 36 36" fill="none">
                              <path d="M12 12h12l-1.5 17h-9L12 12z" fill="#dc2626" fill-opacity="0.25" stroke="#fbbf24" stroke-width="1.5" />
                              <path d="M10.5 12h15" stroke="#fde68a" stroke-width="1.5" stroke-linecap="round" />
                              <path d="M18 12V6l4-1.5" stroke="#f59e0b" stroke-width="1.6" stroke-linecap="round" />
                              <circle cx="18" cy="20" r="2.5" fill="#fbbf24" fill-opacity="0.65" />
                            </svg>
                          }
                          @case ('nachos') {
                            <svg class="h-8 w-8" viewBox="0 0 36 36" fill="none">
                              <path d="M7 22h22l-3 7H10l-3-7z" fill="#f59e0b" fill-opacity="0.25" stroke="#fbbf24" stroke-width="1.5" />
                              <polygon points="11,21 15,12 19,21" fill="#fbbf24" fill-opacity="0.85" />
                              <polygon points="17,21 21,11 25,21" fill="#f59e0b" fill-opacity="0.9" />
                              <circle cx="18" cy="16" r="1.5" fill="#dc2626" />
                            </svg>
                          }
                          @case ('hotdog') {
                            <svg class="h-8 w-8" viewBox="0 0 36 36" fill="none">
                              <rect x="6" y="14" width="24" height="9" rx="4.5" fill="#f59e0b" fill-opacity="0.25" stroke="#fbbf24" stroke-width="1.5" />
                              <rect x="8" y="16.5" width="20" height="4" rx="2" fill="#dc2626" fill-opacity="0.85" />
                              <path d="M10 18.5c2-1.5 4 1.5 6 0s4 1.5 6 0 3-1 4 0" stroke="#fde68a" stroke-width="1.3" stroke-linecap="round" />
                            </svg>
                          }
                          @case ('dulce') {
                            <svg class="h-8 w-8" viewBox="0 0 36 36" fill="none">
                              <rect x="9" y="10" width="18" height="16" rx="3" fill="#dc2626" fill-opacity="0.3" stroke="#fbbf24" stroke-width="1.5" />
                              <path d="M14 10v16M22 10v16M9 18h18" stroke="#fbbf24" stroke-opacity="0.6" stroke-width="1.2" />
                            </svg>
                          }
                          @case ('cafe') {
                            <svg class="h-8 w-8" viewBox="0 0 36 36" fill="none">
                              <path d="M9 15h14v7a6 6 0 01-6 6h-2a6 6 0 01-6-6v-7z" fill="#f59e0b" fill-opacity="0.25" stroke="#fbbf24" stroke-width="1.5" />
                              <path d="M23 17h2.5a2.5 2.5 0 010 5H23" stroke="#fbbf24" stroke-width="1.5" />
                              <path d="M13 11c0-1.5 1-2 1-3M18 11c0-1.5 1-2 1-3" stroke="#fde68a" stroke-width="1.4" stroke-linecap="round" />
                            </svg>
                          }
                        }
                      </div>

                      <div class="flex flex-wrap items-center justify-end gap-1.5">
                        <span class="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-zinc-300">
                          {{ item.categoria }}
                        </span>
                        @if (item.badge) {
                          <span class="rounded-full border border-crimson/40 bg-crimson/20 px-2.5 py-0.5 font-mono text-[10px] font-bold text-red-200">
                            {{ item.badge }}
                          </span>
                        }
                        @if (item.ahorro) {
                          <span class="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                            Ahorra {{ formatearSoles(item.ahorro) }}
                          </span>
                        }
                      </div>
                    </div>

                    <h2 class="mt-4 font-display text-lg font-bold text-white">{{ item.nombre }}</h2>
                    <p class="mt-1 text-xs leading-relaxed text-zinc-400">{{ item.descripcion }}</p>

                    <ul class="mt-3 space-y-1 text-xs text-zinc-300">
                      @for (inc of item.incluye; track inc) {
                        <li class="flex items-center gap-2">
                          <span class="h-1 w-1 rounded-full bg-amber-gold"></span>
                          <span>{{ inc }}</span>
                        </li>
                      }
                    </ul>
                  </div>

                  <div class="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                    <div>
                      <span class="block text-[10px] uppercase tracking-wider text-zinc-400">Precio online</span>
                      <span class="font-mono text-xl font-black tabular-nums text-amber-gold">
                        {{ formatearSoles(item.precio) }}
                      </span>
                    </div>

                    @if (experienciaService.cantidadDeCombo(item.id) === 0) {
                      <button
                        type="button"
                        (click)="experienciaService.agregarProducto(item)"
                        class="rounded-xl border border-crimson/50 bg-crimson/20 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-crimson"
                      >
                        + Agregar
                      </button>
                    } @else {
                      <div class="inline-flex items-center gap-2 rounded-xl border border-amber-gold/45 bg-amber-gold/15 px-2 py-1">
                        <button
                          type="button"
                          (click)="experienciaService.decrementar(item.id)"
                          aria-label="Reducir cantidad"
                          class="flex h-7 w-7 items-center justify-center rounded-lg bg-charcoal font-mono text-sm font-bold text-white transition hover:bg-crimson"
                        >
                          −
                        </button>
                        <span class="w-5 text-center font-mono text-xs font-black tabular-nums text-amber-gold">
                          {{ experienciaService.cantidadDeCombo(item.id) }}
                        </span>
                        <button
                          type="button"
                          (click)="experienciaService.incrementar(item.id)"
                          aria-label="Aumentar cantidad"
                          class="flex h-7 w-7 items-center justify-center rounded-lg bg-charcoal font-mono text-sm font-bold text-white transition hover:bg-crimson"
                        >
                          +
                        </button>
                      </div>
                    }
                  </div>
                </article>
              }
            </div>
          }
        </div>

        <!-- Panel Sticky "Tu Pedido de Dulcería" -->
        <aside class="lg:col-span-4">
          <div class="glass-card sticky top-24 rounded-3xl border border-white/[0.08] p-6">
            <div class="flex items-center justify-between gap-2 border-b border-white/10 pb-4">
              <div>
                <p class="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-gold">
                  Resumen en vivo
                </p>
                <h2 class="mt-0.5 font-display text-xl font-bold text-white">
                  Tu Pedido de Dulcería
                </h2>
              </div>
              @if (experienciaService.cantidadTotalDulceria() > 0) {
                <button
                  type="button"
                  (click)="experienciaService.limpiarDulceria()"
                  class="text-[11px] font-semibold text-zinc-400 transition hover:text-crimson-glow"
                >
                  Vaciar
                </button>
              }
            </div>

            @if (experienciaService.combosSeleccionados().length === 0) {
              <div class="py-8 text-center">
                <p class="text-sm font-semibold text-zinc-200">Aún no agregaste productos</p>
                <p class="mt-1 text-xs text-zinc-400">
                  Elige combos, popcorn o snacks de la carta para asociarlos a tu próxima entrada.
                </p>
              </div>
            } @else {
              <div class="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1">
                @for (item of experienciaService.combosSeleccionados(); track item.id) {
                  <div class="rounded-2xl border border-white/[0.07] bg-obsidian/60 p-3">
                    <div class="flex items-start justify-between gap-2">
                      <div class="min-w-0">
                        <p class="truncate text-xs font-bold text-white">{{ item.nombre }}</p>
                        <p class="mt-0.5 truncate text-[11px] text-zinc-400">{{ item.detalle }}</p>
                      </div>
                      <button
                        type="button"
                        (click)="experienciaService.quitar(item.id)"
                        aria-label="Quitar producto"
                        class="text-[11px] font-semibold text-zinc-500 transition hover:text-crimson-glow"
                      >
                        ✕
                      </button>
                    </div>

                    <div class="mt-2.5 flex items-center justify-between">
                      <div class="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-1.5 py-0.5">
                        <button
                          type="button"
                          (click)="experienciaService.decrementar(item.id)"
                          class="flex h-5 w-5 items-center justify-center rounded text-xs font-bold text-zinc-200 hover:bg-crimson hover:text-white"
                        >
                          −
                        </button>
                        <span class="w-4 text-center font-mono text-[11px] font-bold text-white">
                          {{ item.cantidad }}
                        </span>
                        <button
                          type="button"
                          (click)="experienciaService.incrementar(item.id)"
                          class="flex h-5 w-5 items-center justify-center rounded text-xs font-bold text-zinc-200 hover:bg-crimson hover:text-white"
                        >
                          +
                        </button>
                      </div>

                      <span class="font-mono text-xs font-bold tabular-nums text-amber-gold">
                        {{ formatearSoles(item.precio * item.cantidad) }}
                      </span>
                    </div>
                  </div>
                }
              </div>

              <div class="mt-5 space-y-2 border-t border-white/10 pt-4 text-xs">
                <div class="flex items-center justify-between text-zinc-300">
                  <span>Subtotal ({{ experienciaService.cantidadTotalDulceria() }} ítem{{ experienciaService.cantidadTotalDulceria() === 1 ? '' : 's' }})</span>
                  <span class="font-mono tabular-nums">{{ formatearSoles(experienciaService.subtotalDulceria()) }}</span>
                </div>

                @if (experienciaService.montoDescuentoDulceria() > 0) {
                  <div class="flex items-center justify-between text-emerald-300">
                    <span>Descuento Club {{ experienciaService.membresiaActiva().plan }}</span>
                    <span class="font-mono tabular-nums">−{{ formatearSoles(experienciaService.montoDescuentoDulceria()) }}</span>
                  </div>
                }

                <div class="flex items-center justify-between border-t border-white/10 pt-2.5 text-sm font-bold text-white">
                  <span>Total dulcería</span>
                  <span class="font-mono text-xl font-black tabular-nums text-amber-gold">
                    {{ formatearSoles(experienciaService.totalDulceria()) }}
                  </span>
                </div>
              </div>
            }

            <div class="mt-6 space-y-2.5">
              <a
                routerLink="/cartelera"
                class="btn-crimson flex w-full items-center justify-center py-3 text-center text-xs font-bold"
              >
                Elegir película y asientos →
              </a>
              <a
                routerLink="/planificador"
                class="flex w-full items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-zinc-200 transition hover:border-amber-gold/45 hover:text-amber-gold"
              >
                Armar presupuesto en Planificador
              </a>
            </div>
          </div>
        </aside>
      </section>
    </div>
  `,
})
export class DulceriaComponent {
  readonly experienciaService = inject(ExperienciaService);

  readonly categoriasTab: readonly FiltroCategoria[] = ['Todos', ...CATEGORIAS_DULCERIA];
  readonly categoriaActiva = signal<FiltroCategoria>('Todos');
  readonly busqueda = signal('');
  readonly orden = signal<OrdenDulceria>('DESTACADOS');

  readonly productosFiltrados = computed<ProductoDulceria[]>(() => {
    const cat = this.categoriaActiva();
    const termino = this.busqueda().trim().toLowerCase();
    const ord = this.orden();

    const filtrados = CATALOGO_DULCERIA.filter((item) => {
      if (cat !== 'Todos' && item.categoria !== cat) return false;
      if (!termino) return true;
      return (
        item.nombre.toLowerCase().includes(termino) ||
        item.descripcion.toLowerCase().includes(termino) ||
        item.categoria.toLowerCase().includes(termino) ||
        item.incluye.some((inc) => inc.toLowerCase().includes(termino))
      );
    });

    if (ord === 'MENOR_PRECIO') {
      return [...filtrados].sort((a, b) => a.precio - b.precio);
    }
    if (ord === 'MAYOR_PRECIO') {
      return [...filtrados].sort((a, b) => b.precio - a.precio);
    }
    return filtrados;
  });

  limpiarFiltros(): void {
    this.categoriaActiva.set('Todos');
    this.busqueda.set('');
    this.orden.set('DESTACADOS');
  }

  formatearSoles(monto: number): string {
    return `S/ ${monto.toFixed(2)}`;
  }
}
