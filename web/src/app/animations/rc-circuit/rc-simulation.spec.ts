import { describe, expect, it } from 'vitest';
import {
  DEFAULT_RC, RcSimulation, chargeVoltage, circuitCurrent, dischargeVoltage, formatMilliamps, formatVolts,
  ledBrightness, timeConstant,
} from './rc-simulation';

describe('fórmulas del circuito RC', () => {
  it('τ = R·C = 10 kΩ · 100 µF = 1 s', () => {
    expect(timeConstant(DEFAULT_RC)).toBeCloseTo(1, 12);
  });

  it('carga: Vc(t) = Vs·(1 − e^(−t/RC))', () => {
    expect(chargeVoltage(0, DEFAULT_RC)).toBe(0);
    expect(chargeVoltage(1, DEFAULT_RC)).toBeCloseTo(9 * (1 - Math.exp(-1)), 12); // ≈ 63,2 % de 9 V
    expect(chargeVoltage(5, DEFAULT_RC)).toBeCloseTo(9 * (1 - Math.exp(-5)), 12); // > 99 %
    expect(chargeVoltage(-3, DEFAULT_RC)).toBe(0); // el tiempo negativo no existe
  });

  it('descarga: Vc(t) = V0·e^(−t/RC)', () => {
    expect(dischargeVoltage(0, DEFAULT_RC, 9)).toBe(9);
    expect(dischargeVoltage(1, DEFAULT_RC, 9)).toBeCloseTo(9 * Math.exp(-1), 12); // ≈ 36,8 %
    expect(dischargeVoltage(2, DEFAULT_RC, 4)).toBeCloseTo(4 * Math.exp(-2), 12);
  });

  it('corriente: (Vs − Vc)/R al cargar y −Vc/R al descargar', () => {
    expect(circuitCurrent('carga', 0, DEFAULT_RC)).toBeCloseTo(9 / 10_000, 15); // 0,9 mA
    expect(circuitCurrent('carga', 9, DEFAULT_RC)).toBe(0);
    expect(circuitCurrent('descarga', 9, DEFAULT_RC)).toBeCloseTo(-9 / 10_000, 15);
  });

  it('brillo del LED proporcional a |i| y limitado a [0, 1]', () => {
    expect(ledBrightness(0.0009, 0.0009)).toBe(1);
    expect(ledBrightness(-0.00045, 0.0009)).toBeCloseTo(0.5, 12);
    expect(ledBrightness(0.002, 0.0009)).toBe(1);
    expect(ledBrightness(0.001, 0)).toBe(0);
  });

  it('formatea con coma decimal', () => {
    expect(formatVolts(5.6891)).toBe('5,69 V');
    expect(formatMilliamps(0.0009)).toBe('0,900 mA');
  });
});

describe('RcSimulation', () => {
  it('empieza cargando, en 0 V y t = 0', () => {
    const sim = new RcSimulation();
    expect(sim.snapshot()).toEqual({ mode: 'carga', t: 0, voltage: 0, current: 9 / 10_000, v0: 0 });
  });

  it('avanza el tiempo y sigue la fórmula de carga', () => {
    const sim = new RcSimulation();
    sim.advance(0.5);
    sim.advance(0.5);
    expect(sim.time).toBeCloseTo(1, 12);
    expect(sim.voltage).toBeCloseTo(chargeVoltage(1, DEFAULT_RC), 12);
    sim.advance(-2);
    sim.advance(Number.NaN);
    expect(sim.time).toBeCloseTo(1, 12);
  });

  it('al cambiar a descarga, V0 es el voltaje que tenía y el tiempo vuelve a 0', () => {
    const sim = new RcSimulation();
    sim.advance(1);
    const vBefore = sim.voltage;
    expect(sim.toggleMode()).toBe('descarga');
    expect(sim.time).toBe(0);
    expect(sim.v0).toBeCloseTo(vBefore, 12);
    expect(sim.voltage).toBeCloseTo(vBefore, 12); // el voltaje no salta
    sim.advance(1);
    expect(sim.voltage).toBeCloseTo(vBefore * Math.exp(-1), 12);
    expect(sim.current).toBeLessThan(0);
  });

  it('cargar a mitad de camino continúa desde el voltaje actual', () => {
    const sim = new RcSimulation();
    sim.reset('descarga');
    sim.advance(1); // 9·e^(−1)
    const v = sim.voltage;
    sim.setMode('carga');
    expect(sim.voltage).toBeCloseTo(v, 12);
    sim.advance(1);
    expect(sim.voltage).toBeCloseTo(9 - (9 - v) * Math.exp(-1), 12);
  });

  it('reiniciar vuelve a 0 V en carga (o a 9 V en descarga)', () => {
    const sim = new RcSimulation();
    sim.advance(3);
    sim.reset();
    expect(sim.snapshot()).toMatchObject({ mode: 'carga', t: 0, voltage: 0 });
    sim.reset('descarga');
    expect(sim.snapshot()).toMatchObject({ mode: 'descarga', t: 0, voltage: 9 });
  });

  it('la curva va de 0 al instante actual y coincide con el voltaje', () => {
    const sim = new RcSimulation();
    sim.advance(2);
    const pts = sim.curve(50);
    expect(pts).toHaveLength(50);
    expect(pts[0]).toEqual({ t: 0, v: 0 });
    expect(pts[49].t).toBeCloseTo(2, 12);
    expect(pts[49].v).toBeCloseTo(sim.voltage, 12);
  });
});
