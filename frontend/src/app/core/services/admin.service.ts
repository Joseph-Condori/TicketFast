import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ActualizarUsuarioRequest,
  DashboardAdminDto,
  FuncionDto,
  FuncionRequest,
  PeliculaDto,
  PeliculaRequest,
  ReporteFuncionDto,
  SalaDto,
  SalaRequest,
  UsuarioDto,
} from '../models/ticketfast.models';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/admin';

  obtenerDashboard(): Observable<DashboardAdminDto> {
    return this.http.get<DashboardAdminDto>(`${this.baseUrl}/dashboard`);
  }

  obtenerReportesOcupacion(): Observable<ReporteFuncionDto[]> {
    return this.http.get<ReporteFuncionDto[]>(`${this.baseUrl}/reportes/ocupacion`);
  }

  listarPeliculas(): Observable<PeliculaDto[]> {
    return this.http.get<PeliculaDto[]>(`${this.baseUrl}/peliculas`);
  }

  crearPelicula(request: PeliculaRequest): Observable<PeliculaDto> {
    return this.http.post<PeliculaDto>(`${this.baseUrl}/peliculas`, request);
  }

  actualizarPelicula(id: number, request: PeliculaRequest): Observable<PeliculaDto> {
    return this.http.put<PeliculaDto>(`${this.baseUrl}/peliculas/${id}`, request);
  }

  desactivarPelicula(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/peliculas/${id}`);
  }

  listarSalas(): Observable<SalaDto[]> {
    return this.http.get<SalaDto[]>(`${this.baseUrl}/salas`);
  }

  crearSala(request: SalaRequest): Observable<SalaDto> {
    return this.http.post<SalaDto>(`${this.baseUrl}/salas`, request);
  }

  actualizarSala(id: number, request: SalaRequest): Observable<SalaDto> {
    return this.http.put<SalaDto>(`${this.baseUrl}/salas/${id}`, request);
  }

  listarFunciones(): Observable<FuncionDto[]> {
    return this.http.get<FuncionDto[]>(`${this.baseUrl}/funciones`);
  }

  crearFuncion(request: FuncionRequest): Observable<FuncionDto> {
    return this.http.post<FuncionDto>(`${this.baseUrl}/funciones`, request);
  }

  actualizarFuncion(id: number, request: FuncionRequest): Observable<FuncionDto> {
    return this.http.put<FuncionDto>(`${this.baseUrl}/funciones/${id}`, request);
  }

  desactivarFuncion(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/funciones/${id}`);
  }

  listarUsuarios(): Observable<UsuarioDto[]> {
    return this.http.get<UsuarioDto[]>(`${this.baseUrl}/usuarios`);
  }

  actualizarUsuario(id: number, request: ActualizarUsuarioRequest): Observable<UsuarioDto> {
    return this.http.put<UsuarioDto>(`${this.baseUrl}/usuarios/${id}`, request);
  }
}
