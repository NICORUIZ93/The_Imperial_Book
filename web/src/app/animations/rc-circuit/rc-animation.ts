import {
  ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, signal,
} from '@angular/core';
import {
  DEFAULT_RC, RcMode, RcSimulation, formatMilliamps, formatSeconds, formatVolts, ledBrightness,
} from './rc-simulation';

/** Ventana de la gráfica: cinco constantes de tiempo (el capacitor llega a más del 99 %). */
const WINDOW_TAUS = 5;

/** Área de dibujo de la gráfica, en coordenadas del viewBox (0 0 320 170). */
const PLOT = { left: 42, right: 306, top: 14, bottom: 140 };

/**
 * Animación educativa de carga y descarga de un capacitor (circuito RC serie).
 * Presenta lo que calcula RcSimulation: no hace cálculos propios.
 */
@Component({
  selector: 'app-rc-animation',
  templateUrl: './rc-animation.html',
  styleUrl: './rc-animation.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'rc-animation',
    '(keydown)': 'onKey($event)',
  },
})
export class RcAnimationComponent {
  /** Empieza a reproducirse sola al aparecer. */
  readonly autoplay = input(false);

  readonly sim = new RcSimulation(DEFAULT_RC);
  readonly playing = signal(false);
  readonly autoAlternate = signal(true);
  /** Se incrementa en cada cambio de la simulación: todo lo derivado se recalcula a la vez. */
  private readonly version = signal(0);
  /** Avance acumulado de los puntos de corriente sobre el cable (solo visual). */
  readonly flowOffset = signal(0);

  readonly snapshot = computed(() => {
    this.version();
    return this.sim.snapshot();
  });
  readonly charging = computed(() => this.snapshot().mode === 'carga');
  readonly statusLabel = computed(() => (this.charging() ? 'CARGANDO' : 'DESCARGANDO'));
  readonly timeText = computed(() => formatSeconds(this.snapshot().t));
  readonly voltageText = computed(() => formatVolts(this.snapshot().voltage));
  readonly currentText = computed(() => formatMilliamps(Math.abs(this.snapshot().current)));
  readonly currentDirection = computed(() => (this.snapshot().current >= 0 ? 'entra al capacitor' : 'sale del capacitor'));
  readonly level = computed(() => this.snapshot().voltage / this.sim.params.vs);
  readonly brightness = computed(() => ledBrightness(this.snapshot().current, this.sim.maxCurrent));
  readonly leverAngle = computed(() => (this.charging() ? 17.5 : -17.5));
  readonly tau = this.sim.tau;

  /** Curva trazada (fase actual, de 0 al instante actual) como `points` de un polyline. */
  readonly tracePoints = computed(() => {
    this.version();
    const end = Math.min(this.sim.time, WINDOW_TAUS * this.tau);
    return this.toPoints(this.sim.curve(160, end));
  });
  /** Curva completa de la fase actual, tenue, para ver hacia dónde va. */
  readonly guidePoints = computed(() => {
    this.version();
    return this.toPoints(this.sim.curve(160, WINDOW_TAUS * this.tau));
  });
  readonly marker = computed(() => {
    const s = this.snapshot();
    return { x: this.xOf(Math.min(s.t, WINDOW_TAUS * this.tau)), y: this.yOf(s.voltage) };
  });
  readonly tauX = this.xOf(this.tau);
  readonly xTicks = Array.from({ length: WINDOW_TAUS + 1 }, (_, i) => ({ x: this.xOf(i * this.tau), label: i === 0 ? '0' : `${i}τ` }));
  readonly yTicks = [0, 3, 6, 9].map(v => ({ y: this.yOf(v), label: `${v} V` }));
  readonly plot = PLOT;

  /** Descripción para lectores de pantalla (se lee al cambiar de estado, no en cada cuadro). */
  readonly announcement = signal('');

  private readonly reducedMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  private frame = 0;
  private last = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => this.stopLoop());
    queueMicrotask(() => {
      if (this.autoplay()) this.play();
    });
  }

  play(): void {
    if (this.playing()) return;
    this.playing.set(true);
    this.announce();
    this.last = 0;
    this.frame = requestAnimationFrame(t => this.tick(t));
  }

  pause(): void {
    if (!this.playing()) return;
    this.playing.set(false);
    this.stopLoop();
    this.announce();
  }

  togglePlay(): void {
    if (this.playing()) this.pause();
    else this.play();
  }

  reset(): void {
    this.sim.reset('carga');
    this.flowOffset.set(0);
    this.refresh();
    this.announce();
  }

  toggleMode(): void {
    this.sim.toggleMode();
    this.refresh();
    this.announce();
  }

  setMode(mode: RcMode): void {
    this.sim.setMode(mode);
    this.refresh();
    this.announce();
  }

  setAutoAlternate(value: boolean): void {
    this.autoAlternate.set(value);
  }

  /**
   * Avanza la simulación `dt` segundos. La usa el bucle de animación y también
   * las pruebas, así que todo lo que se ve depende solo de este método.
   */
  step(dt: number): void {
    this.sim.advance(dt);
    if (!this.reducedMotion) {
      const speed = Math.abs(this.sim.current) / this.sim.maxCurrent;
      this.flowOffset.update(v => (v - speed * dt * 60) % 1000);
    }
    if (this.autoAlternate() && this.sim.time >= WINDOW_TAUS * this.tau) {
      this.sim.toggleMode();
      this.announce();
    }
    this.refresh();
  }

  onKey(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
    if (target?.tagName === 'BUTTON' && (event.key === ' ' || event.key === 'Enter')) return;
    const key = event.key.toLowerCase();
    if (key === ' ' || key === 'k') { event.preventDefault(); this.togglePlay(); }
    else if (key === 'r') { event.preventDefault(); this.reset(); }
    else if (key === 'c') { event.preventDefault(); this.toggleMode(); }
  }

  private tick(now: number): void {
    if (!this.playing()) return;
    if (this.last) this.step(Math.min(0.1, (now - this.last) / 1000));
    this.last = now;
    this.frame = requestAnimationFrame(t => this.tick(t));
  }

  private stopLoop(): void {
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private refresh(): void {
    this.version.update(v => v + 1);
  }

  private announce(): void {
    const s = this.sim.snapshot();
    this.announcement.set(`${s.mode === 'carga' ? 'Cargando' : 'Descargando'}${this.playing() ? '' : ', en pausa'}. Voltaje del capacitor ${formatVolts(s.voltage)}.`);
  }

  private xOf(t: number): number {
    return PLOT.left + (t / (WINDOW_TAUS * this.sim.tau)) * (PLOT.right - PLOT.left);
  }

  private yOf(v: number): number {
    return PLOT.bottom - (v / this.sim.params.vs) * (PLOT.bottom - PLOT.top);
  }

  private toPoints(points: { t: number; v: number }[]): string {
    return points.map(p => `${this.xOf(p.t).toFixed(1)},${this.yOf(p.v).toFixed(1)}`).join(' ');
  }
}
