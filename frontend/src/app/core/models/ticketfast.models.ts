export type Rol = 'ROLE_ADMIN' | 'ROLE_CLIENTE';
export type TipoSala = 'ESTANDAR' | 'VIP' | 'IMAX';
export type TipoAsiento = 'NORMAL' | 'PREFERENTE' | 'VIP';
export type EstadoReserva = 'CONFIRMADA' | 'CANCELADA';

export interface UsuarioDto {
  id: number;
  nombreCompleto: string;
  email: string;
  rol: Rol;
  activo: boolean;
  creadoEn: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  nombreCompleto: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  tipo: string;
  expiraEnMs: number;
  usuario: UsuarioDto;
}

export interface PeliculaDto {
  id: number;
  titulo: string;
  sinopsis: string;
  genero: string;
  duracionMin: number;
  clasificacion: string;
  director: string;
  posterUrl: string;
  fechaEstreno: string;
  destacada: boolean;
  activa: boolean;
}

export interface PeliculaRequest {
  titulo: string;
  sinopsis: string;
  genero: string;
  duracionMin: number;
  clasificacion: string;
  director: string;
  posterUrl: string;
  fechaEstreno: string;
  destacada?: boolean;
  activa?: boolean;
}

export interface SalaDto {
  id: number;
  nombre: string;
  tipo: TipoSala;
  filas: number;
  columnas: number;
  capacidadTotal: number;
  activa: boolean;
}

export interface SalaRequest {
  nombre: string;
  tipo: TipoSala;
  filas: number;
  columnas: number;
  activa?: boolean;
}

export interface FuncionDto {
  id: number;
  peliculaId: number;
  peliculaTitulo: string;
  peliculaPosterUrl: string;
  peliculaDuracionMin: number;
  peliculaClasificacion: string;
  salaId: number;
  salaNombre: string;
  salaTipo: TipoSala;
  fechaHora: string;
  precio: number;
  idioma: string;
  formato: string;
  activa: boolean;
  asientosDisponibles: number;
  asientosTotales: number;
  promedioCalificacion: number | null;
}

export interface FuncionRequest {
  peliculaId: number;
  salaId: number;
  fechaHora: string;
  precio: number;
  idioma: string;
  formato: string;
  activa?: boolean;
}

export interface AsientoMapaDto {
  id: number;
  fila: string;
  numero: number;
  codigo: string;
  tipoAsiento: TipoAsiento;
  estado: string;
}

export interface MapaAsientosFuncionDto {
  funcion: FuncionDto;
  sala: SalaDto;
  maxAsientosPorReserva: number;
  asientos: AsientoMapaDto[];
}

export interface CrearReservaRequest {
  funcionId: number;
  asientoIds: number[];
  metodoPago: string;
}

export interface ReservaAsientoDto {
  asientoId: number;
  codigo: string;
  fila: string;
  numero: number;
  precioUnitario: number;
  estado: EstadoReserva;
}

export interface ReservaResponse {
  id: number;
  codigoReserva: string;
  funcionId: number;
  peliculaTitulo: string;
  peliculaPosterUrl: string;
  salaNombre: string;
  formato: string;
  idioma: string;
  fechaHoraFuncion: string;
  total: number;
  metodoPago: string;
  estado: EstadoReserva;
  fechaReserva: string;
  fechaCancelacion: string | null;
  asientos: ReservaAsientoDto[];
}

export interface CalificacionRequest {
  funcionId: number;
  notaAudio: number;
  notaProyeccion: number;
  notaAtencion: number;
  comentario?: string;
}

export interface CalificacionResponse {
  id: number;
  funcionId: number;
  usuarioId: number;
  usuarioNombre: string;
  notaAudio: number;
  notaProyeccion: number;
  notaAtencion: number;
  promedio: number;
  comentario: string | null;
  fechaRegistro: string;
}

export interface ResumenCalificacionFuncionDto {
  funcionId: number;
  promedioGeneral: number | null;
  totalCalificaciones: number;
  calificaciones: CalificacionResponse[];
}

export interface ActualizarUsuarioRequest {
  nombreCompleto: string;
  rol: Rol;
  activo: boolean;
}

export interface ReporteFuncionDto {
  funcionId: number;
  peliculaTitulo: string;
  salaNombre: string;
  fechaHora: string;
  capacidadTotal: number;
  asientosVendidos: number;
  porcentajeOcupacion: number;
  ingresosSimulados: number;
  promedioCalificacion: number | null;
  totalCalificaciones: number;
}

export interface DashboardAdminDto {
  ocupacionPromedioPorcentaje: number;
  entradasVendidas: number;
  ingresosSimuladosTotales: number;
  funcionesActivas: number;
  peliculasActivas: number;
  usuariosRegistrados: number;
  reportesPorFuncion: ReporteFuncionDto[];
}

export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  details: string[];
}
