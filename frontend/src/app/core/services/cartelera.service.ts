import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  CalificacionRequest,
  CalificacionResponse,
  FuncionDto,
  MapaAsientosFuncionDto,
  PeliculaDto,
  ResumenCalificacionFuncionDto,
  SalaDto,
} from '../models/ticketfast.models';

@Injectable({ providedIn: 'root' })
export class CarteleraService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api';

  listarPeliculasActivas(): Observable<PeliculaDto[]> {
    return this.http.get<PeliculaDto[]>(`${this.baseUrl}/peliculas`);
  }

  obtenerPelicula(id: number): Observable<PeliculaDto> {
    return this.http.get<PeliculaDto>(`${this.baseUrl}/peliculas/${id}`);
  }

  listarFunciones(peliculaId?: number): Observable<FuncionDto[]> {
    let params = new HttpParams();
    if (peliculaId !== undefined) {
      params = params.set('peliculaId', peliculaId);
    }
    return this.http.get<FuncionDto[]>(`${this.baseUrl}/funciones`, { params });
  }

  obtenerFuncion(id: number): Observable<FuncionDto> {
    return this.http.get<FuncionDto>(`${this.baseUrl}/funciones/${id}`);
  }

  obtenerMapaAsientos(funcionId: number): Observable<MapaAsientosFuncionDto> {
    return this.http.get<MapaAsientosFuncionDto>(`${this.baseUrl}/funciones/${funcionId}/asientos`);
  }

  listarSalasActivas(): Observable<SalaDto[]> {
    return this.http.get<SalaDto[]>(`${this.baseUrl}/salas`);
  }

  obtenerCalificacionesFuncion(funcionId: number): Observable<ResumenCalificacionFuncionDto> {
    return this.http.get<ResumenCalificacionFuncionDto>(
      `${this.baseUrl}/calificaciones/funcion/${funcionId}`
    );
  }

  registrarCalificacion(request: CalificacionRequest): Observable<CalificacionResponse> {
    return this.http.post<CalificacionResponse>(`${this.baseUrl}/calificaciones`, request);
  }
}
