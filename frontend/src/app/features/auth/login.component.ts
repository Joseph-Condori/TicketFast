import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiErrorResponse } from '../../core/models/ticketfast.models';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="mx-auto flex min-h-[calc(100vh-4.1rem)] max-w-6xl items-center px-4 py-8 sm:px-6 lg:px-8">
      <div class="animate-fade-up glass-card grid w-full overflow-hidden rounded-3xl lg:grid-cols-2">
        <div class="relative hidden flex-col justify-between overflow-hidden border-r border-white/[0.08] bg-gradient-to-br from-[#0d0f17] via-[#140b12] to-[#09090b] p-10 lg:flex">
          <div class="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-crimson/20 blur-3xl"></div>
          <div class="pointer-events-none absolute -bottom-16 right-0 h-72 w-72 rounded-full bg-amber-gold/15 blur-3xl"></div>

          <div class="relative">
            <div class="flex items-center gap-3">
              <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-crimson to-amber-gold font-display text-sm font-black text-white shadow-crimson-glow">
                TF
              </span>
              <span class="font-display text-2xl font-extrabold tracking-tight text-white">
                Ticket<span class="text-crimson-glow">Fast</span>
              </span>
            </div>

            <h1 class="mt-10 font-display text-4xl font-black leading-tight tracking-tight text-white">
              Tu próxima película empieza aquí
            </h1>
            <p class="mt-4 max-w-md text-sm leading-relaxed text-zinc-300">
              Explora la cartelera actualizada, elige tus butacas favoritas en segundos y lleva tus entradas digitales siempre contigo.
            </p>
          </div>

          <div class="relative space-y-4 pt-8">
            <div class="flex items-start gap-3.5 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-crimson/20 text-crimson-glow">
                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 10h16M6 14h12M8 18h8" />
                </svg>
              </span>
              <div>
                <p class="text-sm font-bold text-white">Selección de butacas en tiempo real</p>
                <p class="text-xs text-zinc-300">Mapa interactivo por sala con bloqueo automático contra colisiones.</p>
              </div>
            </div>

            <div class="flex items-start gap-3.5 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-gold/15 text-amber-gold">
                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              </span>
              <div>
                <p class="text-sm font-bold text-white">Pago ágil con Tarjeta o Yape/Plin</p>
                <p class="text-xs text-zinc-300">Confirmación instantánea sin pasos innecesarios.</p>
              </div>
            </div>

            <div class="flex items-start gap-3.5 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                </svg>
              </span>
              <div>
                <p class="text-sm font-bold text-white">e-Ticket QR inmediato</p>
                <p class="text-xs text-zinc-300">Descarga o imprime tu boleto digital al instante.</p>
              </div>
            </div>
          </div>
        </div>

        <div class="p-6 sm:p-10">
          <div class="mb-6 grid grid-cols-2 rounded-xl border border-white/10 bg-[#07080c]/70 p-1">
            <a
              routerLink="/login"
              queryParamsHandling="merge"
              class="rounded-lg bg-crimson py-2 text-center text-xs font-bold text-white shadow-crimson-glow"
            >
              Iniciar sesión
            </a>
            <a
              routerLink="/register"
              queryParamsHandling="merge"
              class="rounded-lg py-2 text-center text-xs font-semibold text-zinc-300 transition hover:text-white"
            >
              Crear cuenta
            </a>
          </div>

          <div class="mb-6">
            <h2 class="font-display text-2xl font-extrabold tracking-tight text-white">
              Bienvenido de vuelta
            </h2>
            <p class="mt-1 text-sm text-zinc-300">
              Ingresa con tu cuenta de TicketFast para continuar.
            </p>
          </div>

          @if (errorMensaje()) {
            <div class="mb-5 rounded-xl border border-crimson/45 bg-crimson/15 px-4 py-3 text-sm text-red-200">
              {{ errorMensaje() }}
            </div>
          }

          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
            <div>
              <label for="email" class="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-200">
                Correo electrónico
              </label>
              <div class="relative">
                <svg
                  class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <input
                  id="email"
                  type="email"
                  formControlName="email"
                  placeholder="correo@ejemplo.com"
                  class="input-cinema py-3 pl-10 text-zinc-100"
                />
              </div>
              @if (form.controls.email.touched && form.controls.email.invalid) {
                <p class="mt-1 text-xs text-crimson-glow">Ingresa un correo electrónico válido.</p>
              }
            </div>

            <div>
              <label for="password" class="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-200">
                Contraseña
              </label>
              <div class="relative">
                <svg
                  class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <input
                  id="password"
                  [type]="mostrarPassword() ? 'text' : 'password'"
                  formControlName="password"
                  placeholder="••••••••"
                  class="input-cinema py-3 pl-10 pr-11 text-zinc-100"
                />
                <button
                  type="button"
                  (click)="mostrarPassword.set(!mostrarPassword())"
                  [attr.aria-label]="mostrarPassword() ? 'Ocultar contraseña' : 'Mostrar contraseña'"
                  class="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-zinc-400 transition hover:text-white"
                >
                  @if (mostrarPassword()) {
                    <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  } @else {
                    <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  }
                </button>
              </div>
              @if (form.controls.password.touched && form.controls.password.invalid) {
                <p class="mt-1 text-xs text-crimson-glow">La contraseña es obligatoria.</p>
              }
            </div>

            <button
              type="submit"
              [disabled]="cargando() || form.invalid"
              class="btn-crimson w-full py-3 text-sm"
            >
              {{ cargando() ? 'Ingresando...' : 'Entrar a TicketFast' }}
            </button>
          </form>

          <div class="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <p class="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
              Acceso rápido demo
            </p>
            <div class="mt-3 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                (click)="autocompletar('admin')"
                class="flex items-center justify-center gap-2 rounded-xl border border-amber-gold/35 bg-amber-gold/10 px-3 py-2.5 text-xs font-bold text-amber-gold transition hover:bg-amber-gold/20"
              >
                <svg class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <span>Entrar como Admin</span>
              </button>
              <button
                type="button"
                (click)="autocompletar('cliente')"
                class="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2.5 text-xs font-bold text-zinc-100 transition hover:bg-white/10"
              >
                <svg class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span>Entrar como Cliente</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly cargando = signal(false);
  readonly errorMensaje = signal<string | null>(null);
  readonly mostrarPassword = signal(false);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  autocompletar(tipo: 'admin' | 'cliente'): void {
    this.errorMensaje.set(null);
    if (tipo === 'admin') {
      this.form.setValue({
        email: 'admin@ticketfast.com',
        password: 'Admin123!',
      });
    } else {
      this.form.setValue({
        email: 'cliente@ticketfast.com',
        password: 'Cliente123!',
      });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.cargando.set(true);
    this.errorMensaje.set(null);

    this.authService.login(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.cargando.set(false);
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        if (returnUrl && returnUrl.startsWith('/') && !returnUrl.startsWith('//')) {
          void this.router.navigateByUrl(returnUrl);
          return;
        }
        const destino = res.usuario.rol === 'ROLE_ADMIN' ? '/admin' : '/cartelera';
        void this.router.navigate([destino]);
      },
      error: (err: HttpErrorResponse) => {
        this.cargando.set(false);
        const apiError = err.error as ApiErrorResponse | undefined;
        this.errorMensaje.set(
          apiError?.message ?? 'No se pudo iniciar sesión. Verifica tus credenciales.'
        );
      },
    });
  }
}
