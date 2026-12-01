import {
  AfterViewInit,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  ViewChild,
} from '@angular/core';
import { PeliculaDto } from '../../core/models/ticketfast.models';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

@Component({
  selector: 'app-poster-canvas',
  standalone: true,
  template: `
    @if (fallbackActivo()) {
      <div class="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-charcoal via-obsidian to-crimson/20 p-6 text-center">
        <span class="text-xs font-semibold uppercase tracking-widest text-amber-gold">
          {{ pelicula().genero }}
        </span>
        <span class="mt-2 text-lg font-bold text-white">{{ pelicula().titulo }}</span>
      </div>
    } @else {
      <canvas
        #canvasEl
        class="block h-full w-full"
        [attr.aria-label]="pelicula().titulo"
      ></canvas>
    }
  `,
})
export class PosterCanvasComponent implements AfterViewInit {
  readonly pelicula = input.required<PeliculaDto>();
  readonly fallbackActivo = signal(false);

  @ViewChild('canvasEl')
  private readonly canvasRef?: ElementRef<HTMLCanvasElement>;

  private readonly destroyRef = inject(DestroyRef);
  private readonly vistaLista = signal(false);
  private rafId: number | null = null;
  private grainPattern: CanvasPattern | null = null;

  constructor() {
    effect(() => {
      const p = this.pelicula();
      if (this.vistaLista()) {
        this.iniciarRender(p);
      }
    });

    this.destroyRef.onDestroy(() => {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
      }
    });
  }

  ngAfterViewInit(): void {
    this.vistaLista.set(true);
    this.iniciarRender(this.pelicula());
  }

  private iniciarRender(pelicula: PeliculaDto): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    const canvas = this.canvasRef?.nativeElement;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) {
      this.fallbackActivo.set(true);
      return;
    }

    const width = 800;
    const height = 1200;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (!this.grainPattern) {
      this.grainPattern = createFilmGrainPattern(ctx);
    }

    const sceneIndex = resolveSceneIndex(pelicula);
    const particles = createParticles(sceneIndex, 54, width, height);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const startTime = performance.now();

    const render = (now: number): void => {
      const t = (now - startTime) * 0.001;
      ctx.clearRect(0, 0, width, height);

      drawScene(ctx, sceneIndex, t, width, height, particles);
      drawCinematicFinish(ctx, width, height, this.grainPattern);

      if (!reducedMotion) {
        this.rafId = requestAnimationFrame(render);
      }
    };

    render(startTime);
  }
}

function resolveSceneIndex(pelicula: PeliculaDto): number {
  const match = /pelicula-(\d+)\.svg/i.exec(pelicula.posterUrl ?? '');
  if (match) {
    const n = Number(match[1]);
    if (n >= 1 && n <= 10) return n;
  }
  const genero = (pelicula.genero ?? '').toLowerCase();
  if (genero.includes('ciencia') || genero.includes('sci')) return 1;
  if (genero.includes('thriller') && genero.includes('super')) return 7;
  if (genero.includes('drama') && genero.includes('romance')) return 8;
  if (genero.includes('animación') || genero.includes('fantasía')) return 9;
  if (genero.includes('acción')) return 10;
  if (genero.includes('suspenso')) return 5;
  if (genero.includes('comedia')) return 6;
  return ((pelicula.id - 1) % 10) + 1;
}

function createParticles(
  scene: number,
  count: number,
  w: number,
  h: number
): Particle[] {
  const list: Particle[] = [];
  let seed = scene * 9973 + 131;
  const rand = (): number => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < count; i++) {
    list.push({
      x: rand() * w,
      y: rand() * h,
      vx: (rand() - 0.5) * 18,
      vy: scene === 10 || scene === 7 ? 35 + rand() * 55 : -8 - rand() * 14,
      size: 1 + rand() * 2.8,
      alpha: 0.25 + rand() * 0.7,
      phase: rand() * Math.PI * 2,
    });
  }
  return list;
}

function createFilmGrainPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  const off = document.createElement('canvas');
  off.width = 128;
  off.height = 128;
  const octx = off.getContext('2d');
  if (!octx) return null;

  const img = octx.createImageData(128, 128);
  let seed = 424242;
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const v = (seed >>> 24) & 0xff;
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 11;
  }
  octx.putImageData(img, 0, 0);
  return ctx.createPattern(off, 'repeat');
}

function drawScene(
  ctx: CanvasRenderingContext2D,
  scene: number,
  t: number,
  w: number,
  h: number,
  particles: Particle[]
): void {
  switch (scene) {
    case 1:
      drawArrakis(ctx, t, w, h, particles);
      break;
    case 2:
      drawNocturno(ctx, t, w, h, particles);
      break;
    case 3:
      drawHorizonte(ctx, t, w, h, particles);
      break;
    case 4:
      drawBosque(ctx, t, w, h, particles);
      break;
    case 5:
      drawCodigoSombra(ctx, t, w, h, particles);
      break;
    case 6:
      drawValparaiso(ctx, t, w, h, particles);
      break;
    case 7:
      drawAntartida(ctx, t, w, h, particles);
      break;
    case 8:
      drawLisboa(ctx, t, w, h, particles);
      break;
    case 9:
      drawRelojes(ctx, t, w, h, particles);
      break;
    default:
      drawNemesis(ctx, t, w, h, particles);
      break;
  }
}

function drawArrakis(
  ctx: CanvasRenderingContext2D,
  t: number,
  w: number,
  h: number,
  particles: Particle[]
): void {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#04040a');
  sky.addColorStop(0.45, '#1d0d08');
  sky.addColorStop(0.75, '#421a09');
  sky.addColorStop(1, '#09090b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  drawStars(ctx, particles, t, '#fef3c7');

  const cx = 400;
  const cy = 410;
  const corona = ctx.createRadialGradient(cx, cy, 70, cx, cy, 340 + Math.sin(t * 1.4) * 14);
  corona.addColorStop(0, 'rgba(254, 243, 199, 0.95)');
  corona.addColorStop(0.28, 'rgba(245, 158, 11, 0.68)');
  corona.addColorStop(0.6, 'rgba(220, 38, 38, 0.25)');
  corona.addColorStop(1, 'rgba(9, 9, 11, 0)');
  ctx.fillStyle = corona;
  ctx.beginPath();
  ctx.arc(cx, cy, 360, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.24 + Math.sin(t * 0.2) * 0.03);
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.38)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 310, 72, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const planetGrad = ctx.createRadialGradient(cx - 40, cy - 45, 10, cx, cy, 130);
  planetGrad.addColorStop(0, '#1e1b18');
  planetGrad.addColorStop(0.75, '#09090b');
  planetGrad.addColorStop(1, '#451a03');
  ctx.fillStyle = planetGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 126, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(253, 230, 138, 0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 127, -Math.PI * 0.78, -Math.PI * 0.12);
  ctx.stroke();

  const meteorX = ((t * 170) % (w + 300)) - 150;
  const meteorY = 90 + ((t * 95) % 260);
  const mGrad = ctx.createLinearGradient(meteorX, meteorY, meteorX - 110, meteorY - 60);
  mGrad.addColorStop(0, 'rgba(254, 243, 199, 0.95)');
  mGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.strokeStyle = mGrad;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(meteorX, meteorY);
  ctx.lineTo(meteorX - 110, meteorY - 60);
  ctx.stroke();

  drawDuneLayer(ctx, w, h, 720, 65, '#291108', '#451a08');
  drawDuneLayer(ctx, w, h, 815, 55, '#190b06', '#2b1208');
  drawDuneLayer(ctx, w, h, 910, 45, '#0c0807', '#160b07');
}

function drawNocturno(
  ctx: CanvasRenderingContext2D,
  t: number,
  w: number,
  h: number,
  particles: Particle[]
): void {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#04050b');
  bg.addColorStop(0.55, '#111324');
  bg.addColorStop(1, '#08080c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const curtainL = ctx.createLinearGradient(0, 0, 170, 0);
  curtainL.addColorStop(0, '#450a0a');
  curtainL.addColorStop(1, 'rgba(69, 10, 10, 0)');
  ctx.fillStyle = curtainL;
  ctx.fillRect(0, 0, 170, 920);

  const curtainR = ctx.createLinearGradient(w - 170, 0, w, 0);
  curtainR.addColorStop(0, 'rgba(69, 10, 10, 0)');
  curtainR.addColorStop(1, '#450a0a');
  ctx.fillStyle = curtainR;
  ctx.fillRect(w - 170, 0, 170, 920);

  const beam = ctx.createRadialGradient(400, 90, 10, 400, 560, 520);
  const pulse = 0.42 + Math.sin(t * 1.1) * 0.08;
  beam.addColorStop(0, `rgba(253, 230, 138, ${pulse})`);
  beam.addColorStop(0.5, 'rgba(220, 38, 38, 0.12)');
  beam.addColorStop(1, 'rgba(9, 9, 11, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(400, 75);
  ctx.lineTo(105, 890);
  ctx.lineTo(695, 890);
  ctx.closePath();
  ctx.fill();

  const floor = ctx.createLinearGradient(0, 760, 0, h);
  floor.addColorStop(0, '#18141f');
  floor.addColorStop(1, '#09090b');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 760, w, h - 760);

  ctx.save();
  ctx.shadowColor = 'rgba(251, 191, 36, 0.28)';
  ctx.shadowBlur = 30;
  ctx.fillStyle = '#0d0e15';
  ctx.beginPath();
  ctx.moveTo(210, 725);
  ctx.bezierCurveTo(230, 535, 440, 520, 585, 625);
  ctx.lineTo(585, 735);
  ctx.lineTo(210, 755);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#f4f4f5';
  ctx.fillRect(235, 706, 260, 18);
  ctx.fillStyle = '#09090b';
  for (let x = 248; x < 485; x += 22) {
    ctx.fillRect(x, 706, 9, 11);
  }

  drawFloatingMotes(ctx, particles, t, w, h, 'rgba(253, 230, 138, 0.65)');
}

function drawHorizonte(
  ctx: CanvasRenderingContext2D,
  t: number,
  w: number,
  h: number,
  particles: Particle[]
): void {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#05050a');
  bg.addColorStop(0.55, '#220911');
  bg.addColorStop(1, '#09090b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  drawStars(ctx, particles, t, '#fed7aa');

  const planet = ctx.createRadialGradient(400, 990, 120, 400, 990, 560);
  planet.addColorStop(0, '#18090c');
  planet.addColorStop(0.65, '#450a0a');
  planet.addColorStop(0.84, '#ef4444');
  planet.addColorStop(0.92, 'rgba(251, 191, 36, 0.45)');
  planet.addColorStop(1, 'rgba(9, 9, 11, 0)');
  ctx.fillStyle = planet;
  ctx.beginPath();
  ctx.arc(400, 990, 560, Math.PI, Math.PI * 2);
  ctx.fill();

  const driftY = Math.sin(t * 0.9) * 10;
  ctx.save();
  ctx.translate(400, 395 + driftY);
  ctx.rotate(-0.34);

  ctx.shadowColor = 'rgba(239, 68, 68, 0.45)';
  ctx.shadowBlur = 24;

  ctx.fillStyle = '#d4d4d8';
  ctx.fillRect(-190, -10, 380, 20);
  ctx.fillStyle = '#27272a';
  ctx.fillRect(-230, -68, 28, 136);
  ctx.fillRect(202, -68, 28, 136);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  ctx.strokeRect(-48, -82, 96, 164);
  ctx.fillStyle = '#18181b';
  ctx.fillRect(-46, -80, 92, 160);

  const pulse = 0.75 + Math.sin(t * 3.5) * 0.25;
  ctx.fillStyle = `rgba(239, 68, 68, ${pulse})`;
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBosque(
  ctx: CanvasRenderingContext2D,
  t: number,
  w: number,
  h: number,
  particles: Particle[]
): void {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#040a11');
  bg.addColorStop(0.5, '#0c202e');
  bg.addColorStop(1, '#09090b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const moonGlow = ctx.createRadialGradient(400, 320, 40, 400, 320, 320);
  moonGlow.addColorStop(0, 'rgba(254, 243, 199, 0.9)');
  moonGlow.addColorStop(0.35, 'rgba(45, 212, 191, 0.25)');
  moonGlow.addColorStop(1, 'rgba(9, 9, 11, 0)');
  ctx.fillStyle = moonGlow;
  ctx.beginPath();
  ctx.arc(400, 320, 320, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.arc(400, 320, 74, 0, Math.PI * 2);
  ctx.fill();

  drawPineLayer(ctx, w, 860, '#0a1924', 95, 290);
  drawPineLayer(ctx, w, 900, '#07121a', 120, 340);

  const mist = ctx.createLinearGradient(0, 680, 0, 880);
  mist.addColorStop(0, 'rgba(153, 246, 228, 0)');
  mist.addColorStop(0.5, `rgba(153, 246, 228, ${0.14 + Math.sin(t * 0.8) * 0.04})`);
  mist.addColorStop(1, 'rgba(9, 9, 11, 0)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, 680, w, 200);

  ctx.save();
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 24;
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(332, 740);
  ctx.lineTo(368, 650);
  ctx.lineTo(400, 690);
  ctx.lineTo(432, 650);
  ctx.lineTo(468, 740);
  ctx.lineTo(400, 810);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  drawFloatingMotes(ctx, particles, t, w, h, 'rgba(253, 224, 71, 0.9)');
}

function drawCodigoSombra(
  ctx: CanvasRenderingContext2D,
  t: number,
  w: number,
  h: number,
  particles: Particle[]
): void {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#040408');
  bg.addColorStop(0.55, '#140c1f');
  bg.addColorStop(1, '#09090b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(220, 38, 38, 0.16)';
  ctx.lineWidth = 1.2;
  const cx = 400;
  const cy = 430;
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * 650, cy + Math.sin(angle) * 650);
    ctx.stroke();
  }

  for (let r = 80; r <= 440; r += 72) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const core = ctx.createRadialGradient(cx, cy, 12, cx, cy, 240);
  core.addColorStop(0, 'rgba(239, 68, 68, 0.85)');
  core.addColorStop(0.45, 'rgba(220, 38, 38, 0.25)');
  core.addColorStop(1, 'rgba(9, 9, 11, 0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(cx, cy, 240, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(t * 0.45);
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
  ctx.lineWidth = 3;
  ctx.setLineDash([28, 18]);
  ctx.beginPath();
  ctx.arc(0, 0, 145, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  drawFloatingMotes(ctx, particles, t, w, h, 'rgba(248, 113, 113, 0.75)');
}

function drawValparaiso(
  ctx: CanvasRenderingContext2D,
  t: number,
  w: number,
  h: number,
  particles: Particle[]
): void {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#090c18');
  bg.addColorStop(0.55, '#251d36');
  bg.addColorStop(1, '#09090b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(400, 410, 30, 400, 410, 310);
  glow.addColorStop(0, 'rgba(253, 230, 138, 0.85)');
  glow.addColorStop(0.45, 'rgba(245, 158, 11, 0.3)');
  glow.addColorStop(1, 'rgba(9, 9, 11, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(400, 410, 310, 0, Math.PI * 2);
  ctx.fill();

  drawDuneLayer(ctx, w, h, 590, 90, '#17192b', '#23263d');
  drawDuneLayer(ctx, w, h, 680, 65, '#101220', '#191c30');

  ctx.fillStyle = '#fbbf24';
  for (let i = 0; i < 24; i++) {
    const wx = 55 + ((i * 73) % 690);
    const wy = 560 + ((i * 41) % 165);
    ctx.globalAlpha = 0.45 + 0.45 * Math.sin(t * 2 + i);
    ctx.fillRect(wx, wy, 10, 12);
  }
  ctx.globalAlpha = 1;

  const sea = ctx.createLinearGradient(0, 770, 0, h);
  sea.addColorStop(0, '#0b1020');
  sea.addColorStop(1, '#09090b');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 770, w, h - 770);

  drawFloatingMotes(ctx, particles, t, w, h, 'rgba(251, 191, 36, 0.7)');
}

function drawAntartida(
  ctx: CanvasRenderingContext2D,
  t: number,
  w: number,
  h: number,
  particles: Particle[]
): void {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#03070e');
  bg.addColorStop(0.5, '#0b1e32');
  bg.addColorStop(1, '#09090b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.filter = 'blur(18px)';
  const aurora = ctx.createLinearGradient(100, 160, 700, 340);
  aurora.addColorStop(0, 'rgba(52, 211, 153, 0.55)');
  aurora.addColorStop(0.5, 'rgba(56, 189, 248, 0.45)');
  aurora.addColorStop(1, 'rgba(16, 185, 129, 0.2)');
  ctx.strokeStyle = aurora;
  ctx.lineWidth = 42;
  ctx.beginPath();
  ctx.moveTo(40, 290 + Math.sin(t * 0.9) * 18);
  ctx.bezierCurveTo(260, 150, 520, 360, 760, 210 + Math.cos(t * 0.8) * 18);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#0d1f33';
  ctx.beginPath();
  ctx.moveTo(0, 860);
  ctx.lineTo(190, 520);
  ctx.lineTo(380, 760);
  ctx.lineTo(585, 490);
  ctx.lineTo(800, 780);
  ctx.lineTo(800, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(186, 230, 253, 0.2)';
  ctx.beginPath();
  ctx.moveTo(190, 520);
  ctx.lineTo(270, 665);
  ctx.lineTo(135, 680);
  ctx.closePath();
  ctx.fill();

  const ping = 0.4 + Math.abs(Math.sin(t * 2.5)) * 0.6;
  ctx.fillStyle = `rgba(239, 68, 68, ${ping})`;
  ctx.beginPath();
  ctx.arc(400, 728, 12, 0, Math.PI * 2);
  ctx.fill();

  drawRainOrSnow(ctx, particles, t, w, h, 'rgba(224, 242, 254, 0.75)', false);
}

function drawLisboa(
  ctx: CanvasRenderingContext2D,
  t: number,
  w: number,
  h: number,
  particles: Particle[]
): void {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#140a0e');
  bg.addColorStop(0.5, '#3b1817');
  bg.addColorStop(1, '#09090b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const sun = ctx.createRadialGradient(400, 460, 30, 400, 460, 320);
  sun.addColorStop(0, 'rgba(254, 243, 199, 0.92)');
  sun.addColorStop(0.42, 'rgba(245, 158, 11, 0.45)');
  sun.addColorStop(1, 'rgba(9, 9, 11, 0)');
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(400, 460, 320, 0, Math.PI * 2);
  ctx.fill();

  drawDuneLayer(ctx, w, h, 640, 55, '#1d0e11', '#2d1519');

  const tramX = 310 + Math.sin(t * 0.6) * 14;
  ctx.fillStyle = '#271419';
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(tramX, 610, 180, 110, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(253, 230, 138, 0.88)';
  ctx.fillRect(tramX + 22, 634, 38, 42);
  ctx.fillRect(tramX + 71, 634, 38, 42);
  ctx.fillRect(tramX + 120, 634, 38, 42);

  drawFloatingMotes(ctx, particles, t, w, h, 'rgba(253, 224, 71, 0.72)');
}

function drawRelojes(
  ctx: CanvasRenderingContext2D,
  t: number,
  w: number,
  h: number,
  particles: Particle[]
): void {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#050816');
  bg.addColorStop(0.55, '#111d42');
  bg.addColorStop(1, '#09090b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(400, 460, 20, 400, 460, 330);
  glow.addColorStop(0, 'rgba(251, 191, 36, 0.52)');
  glow.addColorStop(0.5, 'rgba(59, 130, 246, 0.24)');
  glow.addColorStop(1, 'rgba(9, 9, 11, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(400, 460, 330, 0, Math.PI * 2);
  ctx.fill();

  drawGear(ctx, 210, 285, 76, 12, t * 0.35, 'rgba(245, 158, 11, 0.45)');
  drawGear(ctx, 590, 650, 88, 14, -t * 0.28, 'rgba(96, 165, 250, 0.4)');
  drawGear(ctx, 400, 460, 195, 24, t * 0.16, 'rgba(251, 191, 36, 0.78)');

  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(400, 460);
  ctx.lineTo(
    400 + Math.cos(t * 0.3 - Math.PI / 2) * 125,
    460 + Math.sin(t * 0.3 - Math.PI / 2) * 125
  );
  ctx.stroke();

  drawFloatingMotes(ctx, particles, t, w, h, 'rgba(253, 230, 138, 0.8)');
}

function drawNemesis(
  ctx: CanvasRenderingContext2D,
  t: number,
  w: number,
  h: number,
  particles: Particle[]
): void {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#04050a');
  bg.addColorStop(0.55, '#1d0917');
  bg.addColorStop(1, '#09090b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const neon = ctx.createRadialGradient(400, 420, 20, 400, 420, 340);
  neon.addColorStop(0, 'rgba(220, 38, 38, 0.58)');
  neon.addColorStop(0.55, 'rgba(6, 182, 212, 0.22)');
  neon.addColorStop(1, 'rgba(9, 9, 11, 0)');
  ctx.fillStyle = neon;
  ctx.beginPath();
  ctx.arc(400, 420, 340, 0, Math.PI * 2);
  ctx.fill();

  const buildings = [
    { x: 50, y: 450, bw: 110, bh: 480 },
    { x: 180, y: 345, bw: 120, bh: 585 },
    { x: 325, y: 265, bw: 150, bh: 665 },
    { x: 500, y: 375, bw: 115, bh: 555 },
    { x: 635, y: 470, bw: 115, bh: 460 },
  ];
  for (const b of buildings) {
    ctx.fillStyle = '#0b0c13';
    ctx.fillRect(b.x, b.y, b.bw, b.bh);
    ctx.fillStyle = 'rgba(34, 211, 238, 0.24)';
    ctx.fillRect(b.x + 12, b.y + 18, b.bw - 24, 3);
  }

  ctx.save();
  ctx.translate(400, 420);
  ctx.rotate(t * 0.35);
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.78)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.arc(0, 0, 120, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = 'rgba(239, 68, 68, 0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(400, 420, 165, 0, Math.PI * 2);
  ctx.stroke();

  drawRainOrSnow(ctx, particles, t, w, h, 'rgba(34, 211, 238, 0.45)', true);
}

function drawStars(
  ctx: CanvasRenderingContext2D,
  particles: Particle[],
  t: number,
  color: string
): void {
  ctx.fillStyle = color;
  for (const p of particles) {
    const a = 0.25 + 0.65 * Math.abs(Math.sin(t * 1.2 + p.phase));
    ctx.globalAlpha = a * p.alpha;
    ctx.beginPath();
    ctx.arc(p.x, p.y * 0.68, p.size * 0.75, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawFloatingMotes(
  ctx: CanvasRenderingContext2D,
  particles: Particle[],
  t: number,
  w: number,
  h: number,
  color: string
): void {
  ctx.fillStyle = color;
  for (const p of particles) {
    const x = (p.x + Math.sin(t * 0.7 + p.phase) * 18 + w) % w;
    const y = ((p.y + t * p.vy) % h + h) % h;
    ctx.globalAlpha = p.alpha * (0.5 + 0.5 * Math.sin(t * 1.8 + p.phase));
    ctx.beginPath();
    ctx.arc(x, y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawRainOrSnow(
  ctx: CanvasRenderingContext2D,
  particles: Particle[],
  t: number,
  w: number,
  h: number,
  color: string,
  isRain: boolean
): void {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  for (const p of particles) {
    const x = (p.x + t * (isRain ? -24 : p.vx) + w) % w;
    const y = (p.y + t * p.vy * 1.6) % h;
    ctx.globalAlpha = p.alpha;
    if (isRain) {
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 6, y + 18);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function drawDuneLayer(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  baseY: number,
  amp: number,
  c1: string,
  c2: string
): void {
  const grad = ctx.createLinearGradient(0, baseY - amp, 0, h);
  grad.addColorStop(0, c2);
  grad.addColorStop(1, c1);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  ctx.bezierCurveTo(w * 0.28, baseY - amp, w * 0.62, baseY + amp * 0.7, w, baseY - amp * 0.35);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
}

function drawPineLayer(
  ctx: CanvasRenderingContext2D,
  w: number,
  baseY: number,
  color: string,
  step: number,
  treeHeight: number
): void {
  ctx.fillStyle = color;
  for (let x = 20; x < w + step; x += step) {
    ctx.beginPath();
    ctx.moveTo(x - step * 0.65, baseY);
    ctx.lineTo(x, baseY - treeHeight);
    ctx.lineTo(x + step * 0.65, baseY);
    ctx.closePath();
    ctx.fill();
  }
}

function drawGear(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  teeth: number,
  angle: number,
  color: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a1 = (i / teeth) * Math.PI * 2;
    const a2 = ((i + 0.45) / teeth) * Math.PI * 2;
    ctx.lineTo(Math.cos(a1) * (radius + 12), Math.sin(a1) * (radius + 12));
    ctx.lineTo(Math.cos(a2) * (radius + 12), Math.sin(a2) * (radius + 12));
    ctx.lineTo(Math.cos(a2) * radius, Math.sin(a2) * radius);
  }
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawCinematicFinish(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  grain: CanvasPattern | null
): void {
  const vignette = ctx.createRadialGradient(w / 2, h * 0.45, w * 0.25, w / 2, h * 0.5, h * 0.72);
  vignette.addColorStop(0, 'rgba(9, 9, 11, 0)');
  vignette.addColorStop(1, 'rgba(9, 9, 11, 0.76)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);

  const bottomFade = ctx.createLinearGradient(0, h * 0.68, 0, h);
  bottomFade.addColorStop(0, 'rgba(9, 9, 11, 0)');
  bottomFade.addColorStop(1, 'rgba(9, 9, 11, 0.96)');
  ctx.fillStyle = bottomFade;
  ctx.fillRect(0, h * 0.68, w, h * 0.32);

  if (grain) {
    ctx.fillStyle = grain;
    ctx.fillRect(0, 0, w, h);
  }
}
