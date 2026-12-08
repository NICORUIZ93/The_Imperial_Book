import { ChangeDetectionStrategy, Component, ElementRef, computed, input, signal, viewChild } from '@angular/core';
import { CAMPO_XY, SlopeFieldConfig, fieldSegments, formatNumber, snap, solutionPolylines } from './slope-field-model';

/** Ventana de dibujo dentro del viewBox 0 0 320 320. */
const BOX = { left: 28, right: 308, top: 12, bottom: 292 };
const COLORS = ['#4ade80', '#fbbf24', '#f472b6', '#a78bfa', '#38bdf8'];
const MAX_CURVES = 5;
const KEY_STEP = 0.25;

interface DrawnCurve {
  id: number;
  x0: number;
  y0: number;
  color: string;
  paths: string[];
  text: string;
}

/**
 * Campo de direcciones interactivo: se toca un punto (o se mueve el cursor con las flechas
 * y se pulsa Enter) y se dibuja, animada, la solución que pasa por él.
 */
@Component({
  selector: 'app-slope-field',
  templateUrl: './slope-field.html',
  styleUrl: './slope-field.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'slope-field' },
})
export class SlopeFieldComponent {
  readonly config = input<SlopeFieldConfig>(CAMPO_XY);

  readonly box = BOX;
  readonly cursor = signal({ x: 1, y: 1 });
  readonly curves = signal<DrawnCurve[]>([]);
  readonly showConstant = signal(true);
  readonly announcement = signal('');
  private nextId = 1;
  private readonly svg = viewChild<ElementRef<SVGSVGElement>>('plot');

  readonly segments = computed(() => fieldSegments(this.config()).map(s => ({
    x1: this.sx(s.x1), y1: this.sy(s.y1), x2: this.sx(s.x2), y2: this.sy(s.y2),
  })));
  readonly axes = computed(() => ({ x0: this.sx(0), y0: this.sy(0) }));
  readonly ticks = computed(() => {
    const c = this.config();
    const xs: number[] = [];
    for (let v = Math.ceil(c.x.min); v <= c.x.max; v++) if (v !== 0) xs.push(v);
    const ys: number[] = [];
    for (let v = Math.ceil(c.y.min); v <= c.y.max; v++) if (v !== 0) ys.push(v);
    return { xs: xs.map(v => ({ v, p: this.sx(v) })), ys: ys.map(v => ({ v, p: this.sy(v) })) };
  });
  readonly constantLines = computed(() => this.config().constantSolutions.map(c => this.sy(c)));
  readonly cursorPoint = computed(() => ({ x: this.sx(this.cursor().x), y: this.sy(this.cursor().y) }));
  readonly cursorText = computed(() => `(${formatNumber(this.cursor().x)}, ${formatNumber(this.cursor().y)})`);
  readonly cursorSlope = computed(() => formatNumber(this.config().f(this.cursor().x, this.cursor().y)));
  readonly lastCurve = computed(() => this.curves().at(-1) ?? null);

  /** Dibuja la solución que pasa por el cursor. */
  draw(): void {
    const { x, y } = this.cursor();
    const cfg = this.config();
    const lines = solutionPolylines(cfg, x, y);
    const curve: DrawnCurve = {
      id: this.nextId++,
      x0: x,
      y0: y,
      color: COLORS[(this.nextId - 2) % COLORS.length],
      paths: lines.map(line => line.map((p, i) => `${i ? 'L' : 'M'}${this.sx(p.x).toFixed(1)},${this.sy(p.y).toFixed(1)}`).join(' ')),
      text: cfg.solutionText(x, y),
    };
    this.curves.update(list => [...list, curve].slice(-MAX_CURVES));
    this.announcement.set(`Solución por ${this.cursorText()}: ${curve.text}.`);
  }

  /** Coloca el cursor donde se tocó y dibuja la solución. */
  pick(event: MouseEvent): void {
    const svg = this.svg()?.nativeElement;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return;
    const pt = new DOMPoint(event.clientX, event.clientY).matrixTransform(ctm.inverse());
    this.setCursor(this.ux(pt.x), this.uy(pt.y));
    this.draw();
  }

  setCursor(x: number, y: number): void {
    const cfg = this.config();
    this.cursor.set({ x: snap(x, cfg.x, KEY_STEP / 5), y: snap(y, cfg.y, KEY_STEP / 5) });
  }

  clear(): void {
    this.curves.set([]);
    this.announcement.set('Se borraron las curvas.');
  }

  toggleConstant(): void {
    this.showConstant.update(v => !v);
  }

  /** Cuatro soluciones de ejemplo, una tras otra. */
  examples(): void {
    this.clear();
    const points = [[0, 1], [0, -1], [0, 0.3], [-1.5, 2]];
    points.forEach(([x, y], i) => setTimeout(() => {
      this.cursor.set({ x, y });
      this.draw();
    }, i * 700));
  }

  onKey(event: KeyboardEvent): void {
    const cfg = this.config();
    const { x, y } = this.cursor();
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-KEY_STEP, 0], ArrowRight: [KEY_STEP, 0], ArrowUp: [0, KEY_STEP], ArrowDown: [0, -KEY_STEP],
    };
    const move = moves[event.key];
    if (move) {
      event.preventDefault();
      this.cursor.set({ x: snap(x + move[0], cfg.x, KEY_STEP), y: snap(y + move[1], cfg.y, KEY_STEP) });
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.draw();
    }
  }

  private sx(x: number): number {
    const c = this.config().x;
    return BOX.left + ((x - c.min) / (c.max - c.min)) * (BOX.right - BOX.left);
  }

  private sy(y: number): number {
    const c = this.config().y;
    return BOX.bottom - ((y - c.min) / (c.max - c.min)) * (BOX.bottom - BOX.top);
  }

  private ux(px: number): number {
    const c = this.config().x;
    return c.min + ((px - BOX.left) / (BOX.right - BOX.left)) * (c.max - c.min);
  }

  private uy(py: number): number {
    const c = this.config().y;
    return c.min + ((BOX.bottom - py) / (BOX.bottom - BOX.top)) * (c.max - c.min);
  }
}
