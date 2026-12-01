import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { AuthService } from './auth.service';

export type PlanMembresia = 'FREE' | 'PLUS' | 'BLACK';
export type CicloMembresia = 'MENSUAL' | 'ANUAL';
export type CategoriaDulceria = 'Combos' | 'Popcorn' | 'Bebidas' | 'Snacks Calientes' | 'Dulces y Café';
export type IconoDulceria = 'combo' | 'popcorn' | 'bebida' | 'nachos' | 'hotdog' | 'dulce' | 'cafe';

export interface ProductoDulceria {
  id: string;
  nombre: string;
  categoria: CategoriaDulceria;
  descripcion: string;
  incluye: string[];
  precio: number;
  ahorro?: number;
  badge?: string;
  icono: IconoDulceria;
}

export const CATEGORIAS_DULCERIA: readonly CategoriaDulceria[] = [
  'Combos',
  'Popcorn',
  'Bebidas',
  'Snacks Calientes',
  'Dulces y Café',
];

export const CATALOGO_DULCERIA: readonly ProductoDulceria[] = [
  {
    id: 'combo-estreno-duo',
    nombre: 'Combo Estreno Dúo',
    categoria: 'Combos',
    descripcion: 'La dupla clásica para compartir en cualquier función con ahorro inmediato.',
    incluye: ['1 Popcorn gigante', '2 Gaseosas grandes'],
    precio: 39.9,
    ahorro: 8.0,
    badge: 'Más vendido',
    icono: 'combo',
  },
  {
    id: 'pack-imax-familiar',
    nombre: 'Pack IMAX Familiar',
    categoria: 'Combos',
    descripcion: 'Pensado para grupos y salidas familiares completas sin recargos en sala.',
    incluye: ['2 Popcorn grandes', '4 Gaseosas medianas', '1 Nachos con queso'],
    precio: 68.0,
    ahorro: 14.0,
    badge: 'Ideal grupo',
    icono: 'combo',
  },
  {
    id: 'combo-pareja-dulce',
    nombre: 'Combo Pareja Dulce',
    categoria: 'Combos',
    descripcion: 'Equilibrio entre salado, caramelo y chocolate para una cita de película.',
    incluye: ['1 Popcorn mixto', '2 Bebidas grandes', '2 Chocolates'],
    precio: 44.5,
    ahorro: 7.5,
    icono: 'combo',
  },
  {
    id: 'combo-individual-pro',
    nombre: 'Combo Individual Pro',
    categoria: 'Combos',
    descripcion: 'Combo completo personal con snack caliente y bebida de 32 oz.',
    incluye: ['1 Popcorn grande', '1 Gaseosa grande', '1 Hot Dog'],
    precio: 34.9,
    ahorro: 6.0,
    icono: 'combo',
  },
  {
    id: 'popcorn-gigante-salado',
    nombre: 'Popcorn Gigante Salado',
    categoria: 'Popcorn',
    descripcion: 'Cancha recién reventada con mantequilla dorada y punto exacto de sal.',
    incluye: ['Balde gigante 170 oz'],
    precio: 21.0,
    icono: 'popcorn',
  },
  {
    id: 'popcorn-gigante-mixto',
    nombre: 'Popcorn Gigante Mixto (Salado / Dulce)',
    categoria: 'Popcorn',
    descripcion: 'Mitad salado clásico y mitad caramelo crocante en un solo balde.',
    incluye: ['Balde gigante mixto 170 oz'],
    precio: 23.0,
    badge: 'Favorito',
    icono: 'popcorn',
  },
  {
    id: 'popcorn-caramelo-artesanal',
    nombre: 'Popcorn Caramelo Artesanal',
    categoria: 'Popcorn',
    descripcion: 'Bañado lentamente en caramelo tostado artesanal de textura crujiente.',
    incluye: ['Balde gourmet 150 oz'],
    precio: 24.5,
    badge: 'Gourmet',
    icono: 'popcorn',
  },
  {
    id: 'gaseosa-grande-32oz',
    nombre: 'Gaseosa Grande 32 oz',
    categoria: 'Bebidas',
    descripcion: 'Vaso térmico de 32 oz bien helado. Elige Coca-Cola, Inca Kola o Sprite.',
    incluye: ['Vaso 32 oz con tapa y sorbete'],
    precio: 12.5,
    icono: 'bebida',
  },
  {
    id: 'frozen-maracuya-frutos-rojos',
    nombre: 'Frozen de Maracuyá / Frutos Rojos',
    categoria: 'Bebidas',
    descripcion: 'Granizado frutal intenso preparado al momento para refrescar tu función.',
    incluye: ['Vaso frozen 24 oz'],
    precio: 15.0,
    badge: 'Refrescante',
    icono: 'bebida',
  },
  {
    id: 'agua-mineral-te-helado',
    nombre: 'Agua Mineral / Té Helado',
    categoria: 'Bebidas',
    descripcion: 'Opción ligera sin gas, con gas o té helado sabor durazno/limón.',
    incluye: ['Botella 600 ml'],
    precio: 8.5,
    icono: 'bebida',
  },
  {
    id: 'nachos-queso-jalapenos',
    nombre: 'Nachos con Queso Cheddar y Jalapeños',
    categoria: 'Snacks Calientes',
    descripcion: 'Totopos de maíz crocantes con doble salsa cheddar tibia y jalapeños aparte.',
    incluye: ['Bandeja de nachos', 'Salsa cheddar tibia', 'Jalapeños'],
    precio: 19.5,
    badge: 'Más pedido',
    icono: 'nachos',
  },
  {
    id: 'hot-dog-artesanal-clasico',
    nombre: 'Hot Dog Artesanal Clásico',
    categoria: 'Snacks Calientes',
    descripcion: 'Salchicha frankfurter a la plancha en pan brioche tibio con cremas al gusto.',
    incluye: ['Pan brioche', 'Salchicha 100% artesanal', 'Cremas'],
    precio: 16.0,
    icono: 'hotdog',
  },
  {
    id: 'tequenos-guacamole-x6',
    nombre: 'Tequeños con Guacamole (x6)',
    categoria: 'Snacks Calientes',
    descripcion: 'Seis tequeños dorados rellenos de queso andino acompañados de guacamole fresco.',
    incluye: ['6 tequeños de queso', 'Dip de guacamole'],
    precio: 18.5,
    icono: 'nachos',
  },
  {
    id: 'chocolate-premium-gomitas',
    nombre: 'Chocolate Premium / Gomitas Mix',
    categoria: 'Dulces y Café',
    descripcion: 'Selección de chocolate bitter/leche o mix de gomitas frutales para disfrutar en sala.',
    incluye: ['Empaque sellado 120 g'],
    precio: 11.0,
    icono: 'dulce',
  },
  {
    id: 'brownie-tibio-cafe-americano',
    nombre: 'Brownie Tibio + Café Americano',
    categoria: 'Dulces y Café',
    descripcion: 'Brownie húmedo de cacao peruano servido tibio junto a café americano pasado.',
    incluye: ['1 Brownie de cacao', '1 Café americano 12 oz'],
    precio: 17.5,
    badge: 'Sala VIP',
    icono: 'cafe',
  },
];

export interface ComboCarrito {
  id: string;
  nombre: string;
  categoria: string;
  precio: number;
  cantidad: number;
  detalle: string;
}

export interface MembresiaEstado {
  plan: PlanMembresia;
  ciclo: CicloMembresia;
  fechaActivacion: string;
}

export interface AlertaPreventa {
  id: number;
  titulo: string;
  fecha: string;
  formatos: string[];
}

export interface SolicitudEvento {
  codigo: string;
  empresa: string;
  email: string;
  sede: string;
  tipoEvento: string;
  fecha: string;
}

export interface ValeDulceria {
  combos: ComboCarrito[];
  subtotal: number;
  descuento: number;
  total: number;
}

export type CategoriaNotificacion = 'EVENTO' | 'ANUNCIO' | 'PROMO' | 'CLUB' | 'AVISO';

export interface NotificacionCentro {
  id: string;
  categoria: CategoriaNotificacion;
  titulo: string;
  mensaje: string;
  tiempo: string;
  leida: boolean;
  ruta?: string;
  queryParams?: Record<string, string>;
}

interface EstadoPersistido {
  combos: ComboCarrito[];
  membresia: MembresiaEstado;
  alertas: AlertaPreventa[];
  eventos: SolicitudEvento[];
  vales: Record<string, ValeDulceria>;
  notificaciones: NotificacionCentro[];
}

const NOTIFICACIONES_INICIALES: NotificacionCentro[] = [
  {
    id: 'noti-1',
    categoria: 'EVENTO',
    titulo: 'Maratón Nocturna IMAX Laser',
    mensaje: 'Este viernes desde las 22:00 en TicketFast Miraflores y Surco.',
    tiempo: 'Hace 15 min',
    leida: false,
    ruta: '/cartelera',
    queryParams: { formato: 'IMAX' },
  },
  {
    id: 'noti-2',
    categoria: 'ANUNCIO',
    titulo: 'Preventa abierta de temporada',
    mensaje: 'Ya puedes reservar tus asientos con bloqueo instantáneo y S/ 0.00 comisión.',
    tiempo: 'Hace 1 h',
    leida: false,
    ruta: '/cartelera',
  },
  {
    id: 'noti-3',
    categoria: 'PROMO',
    titulo: 'Martes de Yape y Plin sin recargos',
    mensaje: 'Paga con código de aprobación y recibe tu e-Ticket QR al instante.',
    tiempo: 'Hace 3 h',
    leida: false,
    ruta: '/cartelera',
  },
  {
    id: 'noti-4',
    categoria: 'CLUB',
    titulo: 'Beneficio Club TicketFast activo',
    mensaje: 'Hasta 25% de descuento automático en dulcería para socios Plus y Black.',
    tiempo: 'Hoy',
    leida: true,
    ruta: '/',
  },
  {
    id: 'noti-5',
    categoria: 'EVENTO',
    titulo: 'Avant-Première Exclusiva Socios',
    mensaje: 'Próximo jueves 20:00 en Sala VIP San Isidro. Cupos limitados.',
    tiempo: 'Ayer',
    leida: true,
    ruta: '/mis-reservas',
  },
  {
    id: 'noti-6',
    categoria: 'AVISO',
    titulo: 'Nuevo ingreso 100% sin papel',
    mensaje: 'Muestra tu código QR directo desde Mis Reservas sin pasar por boletería.',
    tiempo: 'Hace 2 días',
    leida: true,
    ruta: '/mis-reservas',
  },
];

const STORAGE_PREFIX = 'ticketfast_exp_';

@Injectable({ providedIn: 'root' })
export class ExperienciaService {
  private readonly authService = inject(AuthService);
  private previousKey: string | null = null;

  private readonly storageKey = computed(() => {
    const email = this.authService.currentUser()?.email?.toLowerCase() ?? 'visitante';
    return `${STORAGE_PREFIX}${email}`;
  });

  readonly catalogoDulceria = CATALOGO_DULCERIA;
  readonly categoriasDulceria = CATEGORIAS_DULCERIA;

  readonly combosSeleccionados = signal<ComboCarrito[]>([]);
  readonly membresiaActiva = signal<MembresiaEstado>({
    plan: 'FREE',
    ciclo: 'MENSUAL',
    fechaActivacion: new Date().toISOString(),
  });
  readonly alertasPreventa = signal<AlertaPreventa[]>([]);
  readonly solicitudesEventos = signal<SolicitudEvento[]>([]);
  readonly valesPorReserva = signal<Record<string, ValeDulceria>>({});
  readonly notificaciones = signal<NotificacionCentro[]>(NOTIFICACIONES_INICIALES);

  readonly notificacionesNoLeidas = computed(
    () => this.notificaciones().filter((n) => !n.leida).length
  );

  readonly cantidadCombos = computed(() =>
    this.combosSeleccionados().reduce((acc, c) => acc + c.cantidad, 0)
  );

  readonly subtotalCombos = computed(() =>
    Math.round(
      this.combosSeleccionados().reduce((acc, c) => acc + c.precio * c.cantidad, 0) * 100
    ) / 100
  );

  readonly descuentoDulceria = computed(() => {
    const plan = this.membresiaActiva().plan;
    if (plan === 'PLUS') return 0.15;
    if (plan === 'BLACK') return 0.25;
    return 0;
  });

  readonly descuentoDulceriaMonto = computed(
    () => Math.round(this.subtotalCombos() * this.descuentoDulceria() * 100) / 100
  );

  readonly totalCombos = computed(
    () => Math.max(0, Math.round((this.subtotalCombos() - this.descuentoDulceriaMonto()) * 100) / 100)
  );

  readonly cantidadTotalDulceria = this.cantidadCombos;
  readonly subtotalDulceria = this.subtotalCombos;
  readonly montoDescuentoDulceria = this.descuentoDulceriaMonto;
  readonly totalDulceria = this.totalCombos;

  constructor() {
    effect(() => {
      const key = this.storageKey();
      const prev = this.previousKey;
      this.previousKey = key;

      const visitanteKey = `${STORAGE_PREFIX}visitante`;
      const pasandoDeVisitanteAUsuario = prev === visitanteKey && key !== visitanteKey;

      const combosVisitante = pasandoDeVisitanteAUsuario
        ? this.combosSeleccionados().map((c) => ({ ...c }))
        : [];
      const alertasVisitante = pasandoDeVisitanteAUsuario
        ? this.alertasPreventa().map((a) => ({ ...a }))
        : [];

      this.cargarDesdeStorage(key);

      if (
        pasandoDeVisitanteAUsuario &&
        (combosVisitante.length > 0 || alertasVisitante.length > 0)
      ) {
        if (combosVisitante.length > 0) {
          this.combosSeleccionados.update((actuales) => {
            const mapa = new Map<string, ComboCarrito>(
              actuales.map((c) => [c.id, { ...c }])
            );
            for (const item of combosVisitante) {
              const existente = mapa.get(item.id);
              if (existente) {
                mapa.set(item.id, {
                  ...existente,
                  cantidad: existente.cantidad + item.cantidad,
                });
              } else {
                mapa.set(item.id, { ...item });
              }
            }
            return Array.from(mapa.values());
          });
        }

        if (alertasVisitante.length > 0) {
          this.alertasPreventa.update((actuales) => {
            const ids = new Set(actuales.map((a) => a.id));
            const nuevas = alertasVisitante.filter((a) => !ids.has(a.id));
            return [...actuales, ...nuevas];
          });
        }

        this.guardarEnStorage();
        this.limpiarTemporalVisitante(visitanteKey);
      }
    });
  }

  private limpiarTemporalVisitante(visitanteKey: string): void {
    const raw = localStorage.getItem(visitanteKey);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as Partial<EstadoPersistido>;
      localStorage.setItem(
        visitanteKey,
        JSON.stringify({
          ...parsed,
          combos: [],
          alertas: [],
        })
      );
    } catch {
      localStorage.removeItem(visitanteKey);
    }
  }

  agregarProducto(item: ProductoDulceria | Omit<ComboCarrito, 'cantidad'>): void {
    const detalle =
      'incluye' in item
        ? item.incluye.join(' + ')
        : item.detalle;
    this.agregarCombo({
      id: item.id,
      nombre: item.nombre,
      categoria: item.categoria,
      precio: item.precio,
      detalle,
    });
  }

  incrementar(id: string): void {
    this.incrementarCombo(id);
  }

  decrementar(id: string): void {
    this.reducirCombo(id);
  }

  quitar(id: string): void {
    this.quitarCombo(id);
  }

  limpiarDulceria(): void {
    this.vaciarCombos();
  }

  reemplazarDulceria(items: ComboCarrito[]): void {
    this.combosSeleccionados.set(
      items
        .filter((item) => item.cantidad > 0)
        .map((item) => ({ ...item }))
    );
    this.guardarEnStorage();
  }

  agregarCombo(item: Omit<ComboCarrito, 'cantidad'>): void {
    this.combosSeleccionados.update((lista) => {
      const idx = lista.findIndex((c) => c.id === item.id);
      if (idx >= 0) {
        return lista.map((c, i) => (i === idx ? { ...c, cantidad: c.cantidad + 1 } : c));
      }
      return [...lista, { ...item, cantidad: 1 }];
    });
    this.guardarEnStorage();
  }

  incrementarCombo(id: string): void {
    this.combosSeleccionados.update((lista) =>
      lista.map((c) => (c.id === id ? { ...c, cantidad: c.cantidad + 1 } : c))
    );
    this.guardarEnStorage();
  }

  reducirCombo(id: string): void {
    this.combosSeleccionados.update((lista) =>
      lista
        .map((c) => (c.id === id ? { ...c, cantidad: c.cantidad - 1 } : c))
        .filter((c) => c.cantidad > 0)
    );
    this.guardarEnStorage();
  }

  quitarCombo(id: string): void {
    this.combosSeleccionados.update((lista) => lista.filter((c) => c.id !== id));
    this.guardarEnStorage();
  }

  vaciarCombos(): void {
    this.combosSeleccionados.set([]);
    this.guardarEnStorage();
  }

  cantidadDeCombo(id: string): number {
    return this.combosSeleccionados().find((c) => c.id === id)?.cantidad ?? 0;
  }

  activarMembresia(plan: PlanMembresia, ciclo: CicloMembresia): void {
    this.membresiaActiva.set({
      plan,
      ciclo,
      fechaActivacion: new Date().toISOString(),
    });
    this.guardarEnStorage();
  }

  tieneAlerta(id: number): boolean {
    return this.alertasPreventa().some((a) => a.id === id);
  }

  toggleAlerta(alerta: AlertaPreventa): void {
    const yaExiste = this.alertasPreventa().some((a) => a.id === alerta.id);
    this.alertasPreventa.update((lista) =>
      yaExiste ? lista.filter((a) => a.id !== alerta.id) : [...lista, alerta]
    );
    if (!yaExiste) {
      this.agregarNotificacion({
        categoria: 'ANUNCIO',
        titulo: `Alerta activada: ${alerta.titulo}`,
        mensaje: `Te avisaremos al abrir la preventa (${alerta.fecha}).`,
        ruta: '/mis-reservas',
      });
    }
    this.guardarEnStorage();
  }

  quitarAlerta(id: number): void {
    this.alertasPreventa.update((lista) => lista.filter((a) => a.id !== id));
    this.guardarEnStorage();
  }

  registrarEvento(datos: {
    empresa: string;
    email: string;
    sede: string;
    tipoEvento: string;
  }): SolicitudEvento {
    const codigo = `EV-${String(Math.floor(100000 + Math.random() * 900000))}`;
    const nueva: SolicitudEvento = {
      codigo,
      empresa: datos.empresa,
      email: datos.email,
      sede: datos.sede,
      tipoEvento: datos.tipoEvento,
      fecha: new Date().toISOString(),
    };
    this.solicitudesEventos.update((lista) => [nueva, ...lista]);
    this.agregarNotificacion({
      categoria: 'EVENTO',
      titulo: `Cotización recibida (${codigo})`,
      mensaje: `${datos.tipoEvento} en TicketFast ${datos.sede}.`,
      ruta: '/mis-reservas',
    });
    this.guardarEnStorage();
    return nueva;
  }

  marcarNotificacionLeida(id: string): void {
    this.notificaciones.update((lista) =>
      lista.map((n) => (n.id === id ? { ...n, leida: true } : n))
    );
    this.guardarEnStorage();
  }

  marcarTodasLeidas(): void {
    this.notificaciones.update((lista) => lista.map((n) => ({ ...n, leida: true })));
    this.guardarEnStorage();
  }

  private agregarNotificacion(
    parcial: Omit<NotificacionCentro, 'id' | 'tiempo' | 'leida'>
  ): void {
    const nueva: NotificacionCentro = {
      id: `noti-${Date.now()}`,
      tiempo: 'Ahora',
      leida: false,
      ...parcial,
    };
    this.notificaciones.update((lista) => [nueva, ...lista]);
  }

  registrarValeDulceria(codigoReserva: string): ValeDulceria | null {
    const combos = this.combosSeleccionados();
    if (combos.length === 0) return null;

    const vale: ValeDulceria = {
      combos: combos.map((c) => ({ ...c })),
      subtotal: this.subtotalCombos(),
      descuento: this.descuentoDulceriaMonto(),
      total: this.totalCombos(),
    };

    this.valesPorReserva.update((mapa) => ({
      ...mapa,
      [codigoReserva]: vale,
    }));
    this.combosSeleccionados.set([]);
    this.guardarEnStorage();
    return vale;
  }

  obtenerVale(codigoReserva: string): ValeDulceria | null {
    return this.valesPorReserva()[codigoReserva] ?? null;
  }

  private cargarDesdeStorage(key: string): void {
    const raw = localStorage.getItem(key);
    if (!raw) {
      this.combosSeleccionados.set([]);
      this.membresiaActiva.set({
        plan: 'FREE',
        ciclo: 'MENSUAL',
        fechaActivacion: new Date().toISOString(),
      });
      this.alertasPreventa.set([]);
      this.solicitudesEventos.set([]);
      this.valesPorReserva.set({});
      this.notificaciones.set(NOTIFICACIONES_INICIALES);
      return;
    }

    try {
      const parsed = JSON.parse(raw) as Partial<EstadoPersistido>;
      this.combosSeleccionados.set(parsed.combos ?? []);
      this.membresiaActiva.set(
        parsed.membresia ?? {
          plan: 'FREE',
          ciclo: 'MENSUAL',
          fechaActivacion: new Date().toISOString(),
        }
      );
      this.alertasPreventa.set(parsed.alertas ?? []);
      this.solicitudesEventos.set(parsed.eventos ?? []);
      this.valesPorReserva.set(parsed.vales ?? {});
      this.notificaciones.set(
        parsed.notificaciones?.length ? parsed.notificaciones : NOTIFICACIONES_INICIALES
      );
    } catch {
      localStorage.removeItem(key);
    }
  }

  private guardarEnStorage(): void {
    const estado: EstadoPersistido = {
      combos: this.combosSeleccionados(),
      membresia: this.membresiaActiva(),
      alertas: this.alertasPreventa(),
      eventos: this.solicitudesEventos(),
      vales: this.valesPorReserva(),
      notificaciones: this.notificaciones(),
    };
    localStorage.setItem(this.storageKey(), JSON.stringify(estado));
  }
}
