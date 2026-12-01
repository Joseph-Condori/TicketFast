import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { AdminPanelComponent } from './features/admin/admin-panel.component';
import { LoginComponent } from './features/auth/login.component';
import { RegisterComponent } from './features/auth/register.component';
import { CarteleraComponent } from './features/cartelera/cartelera.component';
import { DulceriaComponent } from './features/dulceria/dulceria.component';
import { InicioComponent } from './features/inicio/inicio.component';
import { MisReservasComponent } from './features/mis-reservas/mis-reservas.component';
import { PlanificadorComponent } from './features/planificador/planificador.component';
import { MapaButacasComponent } from './features/reservas/mapa-butacas.component';

export const routes: Routes = [
  { path: '', component: InicioComponent, pathMatch: 'full' },
  { path: 'cartelera', component: CarteleraComponent },
  { path: 'dulceria', component: DulceriaComponent },
  { path: 'planificador', component: PlanificadorComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'reservar/:funcionId', component: MapaButacasComponent, canActivate: [authGuard] },
  { path: 'mis-reservas', component: MisReservasComponent, canActivate: [authGuard] },
  {
    path: 'admin',
    component: AdminPanelComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ROLE_ADMIN'] },
  },
  { path: '**', redirectTo: '' },
];
