import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiErrorResponse } from '../../core/models/ticketfast.models';
import { AuthService } from '../../core/services/auth.service';
import { ExperienciaService } from '../../core/services/experiencia.service';

@Component({
  selector: 'app-register',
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
              Crea tu cuenta en segundos para elegir tus butacas favoritas, pagar sin comisiones y guardar tus entradas QR.
            </p>
          </div>

          <div class="relative space-y-3 pt-8 text-xs text-zinc-300">
            <p class="flex items-center gap-2"><span class="text-emerald-400">✓</span> Cero comisiones por compra online</p>
            <p class="flex items-center gap-2"><span class="text-emerald-400">✓</span> Tarjeta, Yape o Plin al instante</p>
            <p class="flex items-center gap-2"><span class="text-emerald-400">✓</span> e-Ticket QR listo para entrar a sala</p>
          </div>
        </div>

        <div class="p-6 sm:p-10">
          <div class="mb-6 grid grid-cols-2 rounded-xl border border-white/10 bg-[#07080c]/70 p-1">
            <a
              routerLink="/login"
              queryParamsHandling="merge"
              class="rounded-lg py-2 text-center text-xs font-semibold text-zinc-300 transition hover:text-white"
            >
              Iniciar sesión
            </a>
            <a
              routerLink="/register"
              queryParamsHandling="merge"
              class="rounded-lg bg-crimson py-2 text-center text-xs font-bold text-white shadow-crimson-glow"
            >
              Crear cuenta
            </a>
          </div>

          @if (planElegido()) {
            <div class="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-gold/35 bg-amber-gold/10 px-3.5 py-1 text-[11px] font-semibold text-amber-gold">
              Al crear tu cuenta podrás activar tu plan elegido ({{ planElegido() }})
            </div>
          }

          <div class="mb-6">
            <h2 class="font-display text-2xl font-extrabold tracking-tight text-white">
              Crear cuenta
            </h2>
            <p class="mt-1 text-sm text-zinc-300">
              Solo te tomará un momento.
            </p>
          </div>

          @if (errorMensaje()) {
            <div class="mb-5 rounded-xl border border-crimson/45 bg-crimson/15 px-4 py-3 text-sm text-red-200">
              {{ errorMensaje() }}
            </div>
          }

          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
            <div>
              <label for="nombreCompleto" class="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-200">
                Nombre completo
              </label>
              <input
                id="nombreCompleto"
                type="text"
                formControlName="nombreCompleto"
                placeholder="Carlos Mendoza"
                class="input-cinema py-3 text-zinc-100"
              />
              @if (form.controls.nombreCompleto.touched && form.controls.nombreCompleto.invalid) {
                <p class="mt-1 text-xs text-crimson-glow">
                  Ingresa tu nombre (mínimo 3 caracteres).
                </p>
              }
            </div>

            <div>
              <label for="email" class="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-200">
                Correo electrónico
              </label>
              <input
                id="email"
                type="email"
                formControlName="email"
                placeholder="correo@ejemplo.com"
                class="input-cinema py-3 text-zinc-100"
              />
              @if (form.controls.email.touched && form.controls.email.invalid) {
                <p class="mt-1 text-xs text-crimson-glow">Ingresa un correo electrónico válido.</p>
              }
            </div>

            <div>
              <label for="password" class="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-200">
                Contraseña
              </label>
              <div class="relative">
                <input
                  id="password"
                  [type]="mostrarPassword() ? 'text' : 'password'"
                  formControlName="password"
                  (input)="passwordTexto.set(form.controls.password.value)"
                  placeholder="••••••••"
                  class="input-cinema py-3 pr-11 text-zinc-100"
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
              <p
                class="mt-1.5 text-xs transition"
                [class]="passwordCumple() ? 'text-emerald-400 font-semibold' : 'text-zinc-400'"
              >
                {{ passwordCumple() ? '✓ Mínimo 6 caracteres' : 'Mínimo 6 caracteres' }}
              </p>
            </div>

            <button
              type="submit"
              [disabled]="cargando() || form.invalid"
              class="btn-crimson w-full py-3 text-sm"
            >
              {{ cargando() ? 'Creando cuenta...' : 'Crear mi cuenta gratis' }}
            </button>
          </form>

          <p class="mt-6 text-center text-xs text-zinc-400">
            Al registrarte aceptas el uso de tus entradas digitales en TicketFast.
          </p>
        </div>
      </div>
    </section>
  `,
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly experienciaService = inject(ExperienciaService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly cargando = signal(false);
  readonly errorMensaje = signal<string | null>(null);
  readonly mostrarPassword = signal(false);
  readonly passwordTexto = signal('');

  readonly planElegido = computed(() => {
    const plan = this.route.snapshot.queryParams['plan'] as string | undefined;
    if (plan === 'plus') return 'TicketFast Plus';
    if (plan === 'black') return 'TicketFast Black';
    return null;
  });

  readonly passwordCumple = computed(() => this.passwordTexto().length >= 6);

  readonly form = this.fb.nonNullable.group({
    nombreCompleto: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    password: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(100)]],
  });

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.cargando.set(true);
    this.errorMensaje.set(null);

    this.authService.register(this.form.getRawValue()).subscribe({
      next: () => {
        this.cargando.set(false);
        const queryMap = this.route.snapshot.queryParamMap;
        const plan = queryMap.get('plan')?.toLowerCase();
        const returnUrl = queryMap.get('returnUrl');

        if (plan === 'plus') {
          this.experienciaService.activarMembresia('PLUS', 'MENSUAL');
        } else if (plan === 'black') {
          this.experienciaService.activarMembresia('BLACK', 'MENSUAL');
        }

        if (returnUrl && returnUrl.startsWith('/') && !returnUrl.startsWith('//')) {
          void this.router.navigateByUrl(returnUrl);
          return;
        }

        if (plan === 'plus' || plan === 'black') {
          void this.router.navigate(['/'], { fragment: 'club-ticketfast' });
          return;
        }

        void this.router.navigate(['/cartelera']);
      },
      error: (err: HttpErrorResponse) => {
        this.cargando.set(false);
        const apiError = err.error as ApiErrorResponse | undefined;
        const detalle = apiError?.details?.length ? ` (${apiError.details.join(', ')})` : '';
        this.errorMensaje.set(
          `${apiError?.message ?? 'No se pudo completar el registro.'}${detalle}`
        );
      },
    });
  }
}
