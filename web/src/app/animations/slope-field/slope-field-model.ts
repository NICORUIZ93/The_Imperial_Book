/**
 * Campo de direcciones de una ecuación dy/dx = f(x, y) y sus curvas solución.
 * Lógica pura (sin DOM): la usa slope-field.ts para dibujar.
 *
 * Campo de direcciones (Zill 2.1): en cada punto de una malla se dibuja un segmento corto
 * con la pendiente f(x, y). Una solución es una curva que en cada punto sigue esa pendiente.
 */

export interface Range {
  min: number;
  max: number;
}

export interface SlopeFieldConfig {
  /** Título visible. */
  title: string;
  /** Ecuación en texto plano, por ejemplo «dy/dx = x·y». */
  equation: string;
  /** Lado derecho de la ecuación. */
  f: (x: number, y: number) => number;
  /** Solución exacta que pasa por (x0, y0), evaluada en x. */
  solution: (x0: number, y0: number) => (x: number) => number;
  /** Fórmula de esa solución en texto, para mostrarla. */
  solutionText: (x0: number, y0: number) => string;
  /** Soluciones constantes que conviene poder mostrar (por ejemplo y = 0). */
  constantSolutions: number[];
  x: Range;
  y: Range;
  /** De dónde sale. */
  source: string;
}

export interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/**
 * Segmentos del campo: uno por punto de la malla, todos del mismo largo `length`
 * (en unidades de x e y), centrados en el punto y con la pendiente f(x, y).
 */
export function fieldSegments(cfg: SlopeFieldConfig, steps = 13, length = 0.32): Segment[] {
  const out: Segment[] = [];
  const dx = (cfg.x.max - cfg.x.min) / (steps - 1);
  const dy = (cfg.y.max - cfg.y.min) / (steps - 1);
  for (let i = 0; i < steps; i++) {
    for (let j = 0; j < steps; j++) {
      const x = cfg.x.min + i * dx;
      const y = cfg.y.min + j * dy;
      const m = cfg.f(x, y);
      if (!Number.isFinite(m)) continue;
      // Vector unitario en la dirección (1, m), escalado a la mitad del largo.
      const norm = Math.hypot(1, m);
      const hx = (length / 2) / norm;
      const hy = (length / 2) * m / norm;
      out.push({ x1: x - hx, y1: y - hy, x2: x + hx, y2: y + hy });
    }
  }
  return out;
}

/**
 * Puntos de la solución que pasa por (x0, y0), solo dentro de la ventana.
 * Devuelve tramos separados: si la curva sale de la ventana y vuelve, son dos tramos.
 */
export function solutionPolylines(cfg: SlopeFieldConfig, x0: number, y0: number, samples = 240): { x: number; y: number }[][] {
  const sol = cfg.solution(x0, y0);
  const margin = (cfg.y.max - cfg.y.min) * 0.02;
  const lines: { x: number; y: number }[][] = [];
  let current: { x: number; y: number }[] = [];
  for (let k = 0; k < samples; k++) {
    const x = cfg.x.min + ((cfg.x.max - cfg.x.min) * k) / (samples - 1);
    const y = sol(x);
    const inside = Number.isFinite(y) && y >= cfg.y.min - margin && y <= cfg.y.max + margin;
    if (inside) current.push({ x, y });
    else if (current.length) {
      lines.push(current);
      current = [];
    }
  }
  if (current.length) lines.push(current);
  return lines.filter(line => line.length > 1);
}

/** Lleva un valor al rango y lo redondea al paso dado (para el cursor con teclado). */
export function snap(value: number, range: Range, step: number): number {
  const clamped = Math.min(range.max, Math.max(range.min, value));
  return Math.round(clamped / step) * step;
}

const fmt = (n: number): string => new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 }).format(Object.is(n, -0) ? 0 : n);

/** dy/dx = x·y. Solución por (x0, y0): y = A·e^(x²/2), con A = y0·e^(−x0²/2). */
export const CAMPO_XY: SlopeFieldConfig = {
  title: 'Campo de direcciones de dy/dx = x·y',
  equation: 'dy/dx = x·y',
  f: (x, y) => x * y,
  solution: (x0, y0) => x => y0 * Math.exp((x * x - x0 * x0) / 2),
  solutionText: (x0, y0) => `y = A·e^(x²/2), con A = ${fmt(y0 * Math.exp(-(x0 * x0) / 2))}`,
  constantSolutions: [0],
  x: { min: -3, max: 3 },
  y: { min: -3, max: 3 },
  source: 'Campos de direcciones: Zill 2.1. Solución por separación de variables: Zill 2.2.',
};

export const formatNumber = fmt;
