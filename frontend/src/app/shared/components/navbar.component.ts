import { Component, computed, ElementRef, HostListener, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationStart, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import {
  ExperienciaService,
  NotificacionCentro,
} from '../../core/services/experiencia.service';

type FiltroNotificacion = 'TODAS' | 'ANUNCIOS' | 'EVENTOS';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="no-print sticky top-0 z-50 border-b border-white/[0.07] bg-[#07080c]/75 backdrop-blur-xl">
      <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <a routerLink="/" class="group flex items-center gap-3">
          <span
            class="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-crimson via-red-700 to-amber-gold font-display text-sm font-black tracking-tight text-white shadow-crimson-glow transition duration-300 group-hover:scale-105"
          >
            TF
          </span>
          <span class="font-display text-xl font-extrabold tracking-tight text-white">
            Ticket<span class="text-crimson-glow">Fast</span>
          </span>
        </a>

        <nav class="hidden items-center gap-7 md:flex">
          <a
            routerLink="/"
            routerLinkActive="!text-white after:scale-x-100"
            [routerLinkActiveOptions]="{ exact: true }"
            class="relative py-1 text-sm font-medium text-zinc-300 transition hover:text-white after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:origin-center after:scale-x-0 after:rounded-full after:bg-crimson after:transition-transform after:duration-300"
          >
            Inicio
          </a>

          <a
            routerLink="/cartelera"
            routerLinkActive="!text-white after:scale-x-100"
            [routerLinkActiveOptions]="{ exact: false }"
            class="relative py-1 text-sm font-medium text-zinc-300 transition hover:text-white after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:origin-center after:scale-x-0 after:rounded-full after:bg-crimson after:transition-transform after:duration-300"
          >
            Cartelera
          </a>

          <a
            routerLink="/dulceria"
            routerLinkActive="!text-white after:scale-x-100"
            class="relative inline-flex items-center gap-1.5 py-1 text-sm font-medium text-zinc-300 transition hover:text-white after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:origin-center after:scale-x-0 after:rounded-full after:bg-crimson after:transition-transform after:duration-300"
          >
            <span>Dulcería</span>
            @if (experienciaService.cantidadTotalDulceria() > 0) {
              <span class="flex h-5 min-w-[20px] items-center justify-center rounded-full border border-amber-gold/45 bg-gradient-to-r from-crimson/85 to-amber-gold/80 px-1.5 font-mono text-[10px] font-black text-white">
                {{ experienciaService.cantidadTotalDulceria() }}
              </span>
            }
          </a>

          <a
            routerLink="/planificador"
            routerLinkActive="!text-white after:scale-x-100"
            class="relative py-1 text-sm font-medium text-zinc-300 transition hover:text-white after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:origin-center after:scale-x-0 after:rounded-full after:bg-crimson after:transition-transform after:duration-300"
          >
            Planificador
          </a>

          @if (authService.isAuthenticated()) {
            <a
              routerLink="/mis-reservas"
              routerLinkActive="!text-white after:scale-x-100"
              class="relative py-1 text-sm font-medium text-zinc-300 transition hover:text-white after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:origin-center after:scale-x-0 after:rounded-full after:bg-crimson after:transition-transform after:duration-300"
            >
              Mis Reservas
            </a>
          }

          @if (authService.isAdmin()) {
            <a
              routerLink="/admin"
              routerLinkActive="!text-amber-gold after:scale-x-100"
              class="relative py-1 text-sm font-medium text-amber-gold/85 transition hover:text-amber-gold after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:origin-center after:scale-x-0 after:rounded-full after:bg-amber-gold after:transition-transform after:duration-300"
            >
              Panel Admin
            </a>
          }
        </nav>

        <div class="hidden items-center gap-3 md:flex">
          <div class="relative">
            <button
              type="button"
              (click)="toggleNotificaciones()"
              aria-label="Centro de notificaciones"
              class="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-zinc-200 transition hover:border-amber-gold/40 hover:text-amber-gold"
            >
              <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              @if (experienciaService.notificacionesNoLeidas() > 0) {
                <span class="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-crimson px-1 font-mono text-[10px] font-black text-white shadow-crimson-glow">
                  {{ experienciaService.notificacionesNoLeidas() }}
                </span>
              }
            </button>

            @if (panelNotiAbierto()) {
              <div class="glass-card absolute right-0 top-12 z-50 w-96 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0b0c12]/95 shadow-cinema backdrop-blur-xl">
                <div class="flex items-center justify-between border-b border-white/10 px-4 py-3">
                  <div>
                    <p class="font-display text-sm font-bold text-white">Avisos y Eventos</p>
                    <p class="text-[11px] text-zinc-400">
                      {{ experienciaService.notificacionesNoLeidas() }} sin leer
                    </p>
                  </div>
                  <button
                    type="button"
                    (click)="experienciaService.marcarTodasLeidas()"
                    class="text-[11px] font-semibold text-amber-gold hover:text-amber-gold-soft"
                  >
                    Marcar todo como leído
                  </button>
                </div>

                <div class="flex gap-1.5 border-b border-white/[0.06] px-4 py-2">
                  @for (tab of ['TODAS', 'ANUNCIOS', 'EVENTOS']; track tab) {
                    <button
                      type="button"
                      (click)="filtroNoti.set($any(tab))"
                      class="rounded-lg px-2.5 py-1 text-[11px] font-semibold transition"
                      [class]="
                        filtroNoti() === tab
                          ? 'bg-crimson text-white'
                          : 'text-zinc-300 hover:bg-white/5 hover:text-white'
                      "
                    >
                      {{ tab === 'TODAS' ? 'Todas' : tab === 'ANUNCIOS' ? 'Anuncios' : 'Eventos' }}
                    </button>
                  }
                </div>

                <div class="max-h-80 divide-y divide-white/[0.06] overflow-y-auto">
                  @for (noti of notificacionesFiltradas(); track noti.id) {
                    <button
                      type="button"
                      (click)="abrirNotificacion(noti)"
                      class="flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-white/[0.04]"
                    >
                      <span
                        class="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                        [class]="noti.leida ? 'bg-zinc-700' : 'bg-amber-gold'"
                      ></span>
                      <div class="min-w-0 flex-1">
                        <div class="flex items-center justify-between gap-2">
                          <span class="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-gold">
                            {{ noti.categoria }}
                          </span>
                          <span class="font-mono text-[10px] text-zinc-400">{{ noti.tiempo }}</span>
                        </div>
                        <p class="mt-1 text-xs font-bold text-white">{{ noti.titulo }}</p>
                        <p class="mt-0.5 text-[11px] leading-snug text-zinc-300">{{ noti.mensaje }}</p>
                      </div>
                    </button>
                  }
                </div>
              </div>
            }
          </div>

          @if (authService.currentUser(); as user) {
            <div class="flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] py-1 pl-1.5 pr-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
              <span
                class="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold"
                [class]="
                  authService.isAdmin()
                    ? 'bg-amber-gold/20 text-amber-gold ring-1 ring-amber-gold/40'
                    : 'bg-crimson/20 text-red-200 ring-1 ring-crimson/40'
                "
              >
                {{ obtenerIniciales(user.nombreCompleto) }}
              </span>
              <div class="flex flex-col leading-tight">
                <div class="flex items-center gap-1.5">
                  <span class="text-xs font-semibold text-zinc-100">{{ user.nombreCompleto }}</span>
                  @if (experienciaService.membresiaActiva().plan !== 'FREE') {
                    <span
                      class="rounded px-1.5 py-0.5 font-mono text-[9px] font-black uppercase tracking-wider"
                      [class]="
                        experienciaService.membresiaActiva().plan === 'BLACK'
                          ? 'bg-amber-gold/20 text-amber-gold border border-amber-gold/40'
                          : 'bg-crimson/25 text-red-200 border border-crimson/40'
                      "
                    >
                      {{ experienciaService.membresiaActiva().plan }}
                    </span>
                  }
                </div>
                <span
                  class="text-[9px] font-bold uppercase tracking-wider"
                  [class]="authService.isAdmin() ? 'text-amber-gold' : 'text-zinc-300'"
                >
                  {{ authService.isAdmin() ? 'Administrador' : 'Cliente' }}
                </span>
              </div>
              <button
                type="button"
                (click)="authService.logout()"
                class="ml-1 rounded-full border border-white/10 bg-charcoal px-2.5 py-1 text-[11px] font-medium text-zinc-200 transition hover:border-crimson/60 hover:text-white"
              >
                Salir
              </button>
            </div>
          } @else {
            <a
              routerLink="/login"
              class="rounded-xl px-3.5 py-2 text-sm font-medium text-zinc-200 transition hover:bg-white/5 hover:text-white"
            >
              Iniciar sesión
            </a>
            <a routerLink="/register" class="btn-crimson py-2">
              Crear cuenta
            </a>
          }
        </div>

        <button
          type="button"
          (click)="toggleMenu()"
          aria-label="Abrir menú"
          class="inline-flex items-center justify-center rounded-xl border border-white/10 p-2 text-zinc-200 hover:bg-white/5 md:hidden"
        >
          <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            @if (menuAbierto()) {
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            } @else {
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            }
          </svg>
        </button>
      </div>

      @if (menuAbierto()) {
        <div class="border-t border-white/10 bg-charcoal/95 px-4 py-4 backdrop-blur-xl md:hidden">
          <div class="flex flex-col gap-2">
            <a
              routerLink="/"
              (click)="cerrarMenu()"
              class="rounded-xl px-3 py-2 text-sm font-medium text-zinc-200 hover:bg-white/5"
            >
              Inicio
            </a>

            <a
              routerLink="/cartelera"
              (click)="cerrarMenu()"
              class="rounded-xl px-3 py-2 text-sm font-medium text-zinc-200 hover:bg-white/5"
            >
              Cartelera
            </a>

            <a
              routerLink="/dulceria"
              (click)="cerrarMenu()"
              class="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-zinc-200 hover:bg-white/5"
            >
              <span>Dulcería</span>
              @if (experienciaService.cantidadTotalDulceria() > 0) {
                <span class="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-crimson px-1.5 font-mono text-[10px] font-black text-white">
                  {{ experienciaService.cantidadTotalDulceria() }}
                </span>
              }
            </a>

            <a
              routerLink="/planificador"
              (click)="cerrarMenu()"
              class="rounded-xl px-3 py-2 text-sm font-medium text-zinc-200 hover:bg-white/5"
            >
              Planificador
            </a>

            @if (authService.isAuthenticated()) {
              <a
                routerLink="/mis-reservas"
                (click)="cerrarMenu()"
                class="rounded-xl px-3 py-2 text-sm font-medium text-zinc-200 hover:bg-white/5"
              >
                Mis Reservas
              </a>
            }

            @if (authService.isAdmin()) {
              <a
                routerLink="/admin"
                (click)="cerrarMenu()"
                class="rounded-xl px-3 py-2 text-sm font-medium text-amber-gold hover:bg-white/5"
              >
                Panel Admin
              </a>
            }

            <div class="mt-2 border-t border-white/10 pt-3">
              @if (authService.currentUser(); as user) {
                <div class="mb-3 flex items-center gap-3 px-2">
                  <span class="flex h-8 w-8 items-center justify-center rounded-full bg-crimson/20 text-xs font-bold text-red-200">
                    {{ obtenerIniciales(user.nombreCompleto) }}
                  </span>
                  <div class="min-w-0 flex-1">
                    <p class="truncate text-sm font-semibold text-white">{{ user.nombreCompleto }}</p>
                    <p class="truncate text-xs text-zinc-400">{{ user.email }}</p>
                  </div>
                </div>
                <button
                  type="button"
                  (click)="cerrarMenu(); authService.logout()"
                  class="btn-crimson w-full"
                >
                  Cerrar sesión
                </button>
              } @else {
                <div class="flex flex-col gap-2">
                  <a
                    routerLink="/login"
                    (click)="cerrarMenu()"
                    class="rounded-xl border border-white/10 px-4 py-2 text-center text-sm font-medium text-zinc-200"
                  >
                    Iniciar sesión
                  </a>
                  <a routerLink="/register" (click)="cerrarMenu()" class="btn-crimson w-full">
                    Crear cuenta
                  </a>
                </div>
              }
            </div>
          </div>
        </div>
      }
    </header>
  `,
})
export class NavbarComponent {
  readonly authService = inject(AuthService);
  readonly experienciaService = inject(ExperienciaService);
  private readonly router = inject(Router);
  private readonly elementRef = inject(ElementRef<HTMLElement>);

  readonly menuAbierto = signal(false);
  readonly panelNotiAbierto = signal(false);
  readonly filtroNoti = signal<FiltroNotificacion>('TODAS');

  constructor() {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationStart),
        takeUntilDestroyed()
      )
      .subscribe(() => {
        this.panelNotiAbierto.set(false);
        this.menuAbierto.set(false);
      });
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as Node | null;
    if (target && !this.elementRef.nativeElement.contains(target)) {
      this.panelNotiAbierto.set(false);
      this.menuAbierto.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    this.panelNotiAbierto.set(false);
    this.menuAbierto.set(false);
  }

  readonly notificacionesFiltradas = computed(() => {
    const lista = this.experienciaService.notificaciones();
    const filtro = this.filtroNoti();
    if (filtro === 'EVENTOS') return lista.filter((n) => n.categoria === 'EVENTO');
    if (filtro === 'ANUNCIOS') return lista.filter((n) => n.categoria !== 'EVENTO');
    return lista;
  });

  toggleMenu(): void {
    this.menuAbierto.update((v) => !v);
  }

  cerrarMenu(): void {
    this.menuAbierto.set(false);
  }

  toggleNotificaciones(): void {
    this.panelNotiAbierto.update((v) => !v);
  }

  abrirNotificacion(noti: NotificacionCentro): void {
    this.experienciaService.marcarNotificacionLeida(noti.id);
    this.panelNotiAbierto.set(false);
    if (noti.ruta) {
      void this.router.navigate([noti.ruta], { queryParams: noti.queryParams });
    }
  }

  obtenerIniciales(nombre: string): string {
    const partes = nombre.trim().split(/\s+/).filter(Boolean);
    if (partes.length === 0) return 'TF';
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
  }
}
