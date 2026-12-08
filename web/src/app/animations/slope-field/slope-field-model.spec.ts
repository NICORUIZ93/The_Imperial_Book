import { describe, expect, it } from 'vitest';
import { CAMPO_XY, fieldSegments, snap, solutionPolylines } from './slope-field-model';

describe('campo de direcciones', () => {
  it('cada segmento tiene la pendiente f(x, y) en su punto medio', () => {
    const segs = fieldSegments(CAMPO_XY, 7);
    expect(segs).toHaveLength(49);
    for (const s of segs) {
      const xm = (s.x1 + s.x2) / 2;
      const ym = (s.y1 + s.y2) / 2;
      const slope = (s.y2 - s.y1) / (s.x2 - s.x1);
      expect(slope).toBeCloseTo(CAMPO_XY.f(xm, ym), 9);
    }
  });

  it('la solución pasa por el punto elegido y cumple dy/dx = x·y', () => {
    const sol = CAMPO_XY.solution(1, 0.5);
    expect(sol(1)).toBeCloseTo(0.5, 12);
    for (const x of [-2, -0.5, 0, 0.7, 1.8]) {
      const h = 1e-5;
      const derivative = (sol(x + h) - sol(x - h)) / (2 * h);
      expect(derivative).toBeCloseTo(x * sol(x), 5);
    }
  });

  it('A = y0·e^(−x0²/2) en el texto de la solución', () => {
    expect(CAMPO_XY.solutionText(0, 2)).toBe('y = A·e^(x²/2), con A = 2');
  });

  it('recorta la curva a la ventana y la parte en tramos', () => {
    const lines = solutionPolylines(CAMPO_XY, 0, 1);
    expect(lines.length).toBe(1);
    for (const p of lines[0]) expect(p.y).toBeLessThanOrEqual(3.2);
    expect(solutionPolylines(CAMPO_XY, 0, 0)[0].every(p => p.y === 0)).toBe(true);
  });

  it('snap limita al rango y redondea al paso', () => {
    expect(snap(5, CAMPO_XY.x, 0.25)).toBe(3);
    expect(snap(0.37, CAMPO_XY.x, 0.25)).toBe(0.25);
  });
});
