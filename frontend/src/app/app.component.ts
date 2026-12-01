import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { NavbarComponent } from './shared/components/navbar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  template: `
    <div class="flex min-h-screen flex-col bg-obsidian text-zinc-100">
      <app-navbar />
      <main class="flex-1">
        <router-outlet />
      </main>
      @if (mostrarFooter()) {
        <footer class="no-print border-t border-white/[0.07] bg-[#07080c]/80 py-6">
          <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-zinc-400 sm:px-6 lg:px-8">
            <div class="flex items-center gap-2.5">
              <span class="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-crimson to-amber-gold font-display text-[10px] font-black text-white">
                TF
              </span>
              <span class="font-display font-bold text-zinc-200">TicketFast</span>
            </div>
            <p class="text-zinc-400">
              Reserva de entradas de cine en tiempo real · Entradas digitales con código QR
            </p>
          </div>
        </footer>
      }
    </div>
  `,
})
export class AppComponent {
  private readonly router = inject(Router);

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects)
    ),
    { initialValue: this.router.url }
  );

  readonly mostrarFooter = computed(() => {
    const url = this.currentUrl();
    return !url.startsWith('/login') && !url.startsWith('/register');
  });
}
