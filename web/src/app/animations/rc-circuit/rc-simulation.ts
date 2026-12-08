/**
 * Simulación de la carga y descarga de un capacitor en un circuito RC serie.
 *
 * Lógica pura, sin DOM ni Angular: la animación (rc-animation.ts) solo la lee.
 *
 *   Carga:     Vc(t) = Vs − (Vs − V0)·e^(−t/RC)   → con V0 = 0 es Vc(t) = Vs·(1 − e^(−t/RC))
 *   Descarga:  Vc(t) = V0·e^(−t/RC)
 *   Corriente: carga  i = (Vs − Vc)/R   (sentido positivo, entra al capacitor)
 *              descarga i = −Vc/R        (sentido contrario, sale del capacitor)
 *
 * El tiempo `t` de cada fórmula se cuenta desde el último cambio del interruptor;
 * V0 es el voltaje que tenía el capacitor en ese momento.
 */

export type RcMode = 'carga' | 'descarga';

export interface RcParams {
  /** Voltaje de la batería, en voltios. */
  vs: number;
  /** Resistencia, en ohmios. */
  r: number;
  /** Capacitancia, en faradios. */
  c: number;
}

export const DEFAULT_RC: RcParams = { vs: 9, r: 10_000, c: 100e-6 };

/** Constante de tiempo τ = R·C, en segundos. */
export const timeConstant = (p: RcParams): number => p.r * p.c;

/** Voltaje del capacitor al cargar desde V0 (por defecto 0 V). */
export function chargeVoltage(t: number, p: RcParams, v0 = 0): number {
  const tt = Math.max(0, t);
  return p.vs - (p.vs - v0) * Math.exp(-tt / timeConstant(p));
}

/** Voltaje del capacitor al descargar desde V0. */
export function dischargeVoltage(t: number, p: RcParams, v0: number): number {
  return v0 * Math.exp(-Math.max(0, t) / timeConstant(p));
}

/** Corriente del circuito (A). Positiva al cargar, negativa al descargar. */
export function circuitCurrent(mode: RcMode, vc: number, p: RcParams): number {
  return mode === 'carga' ? (p.vs - vc) / p.r : -vc / p.r;
}

export interface RcPoint {
  t: number;
  v: number;
}

export interface RcSnapshot {
  mode: RcMode;
  /** Tiempo desde el último cambio del interruptor (s). */
  t: number;
  /** Voltaje del capacitor (V). */
  voltage: number;
  /** Corriente (A), con signo. */
  current: number;
  /** Voltaje del capacitor al empezar la fase actual (V). */
  v0: number;
}

export class RcSimulation {
  private modeValue: RcMode = 'carga';
  private phaseTime = 0;
  private startVoltage = 0;

  constructor(readonly params: RcParams = DEFAULT_RC) {}

  get tau(): number {
    return timeConstant(this.params);
  }

  get mode(): RcMode {
    return this.modeValue;
  }

  get time(): number {
    return this.phaseTime;
  }

  get v0(): number {
    return this.startVoltage;
  }

  /** Voltaje del capacitor en el instante actual. */
  get voltage(): number {
    return this.voltageAt(this.phaseTime);
  }

  get current(): number {
    return circuitCurrent(this.modeValue, this.voltage, this.params);
  }

  /** Corriente máxima posible (Vs/R): sirve para normalizar el brillo del LED. */
  get maxCurrent(): number {
    return this.params.vs / this.params.r;
  }

  voltageAt(t: number): number {
    return this.modeValue === 'carga'
      ? chargeVoltage(t, this.params, this.startVoltage)
      : dischargeVoltage(t, this.params, this.startVoltage);
  }

  /** Avanza el tiempo de la fase actual. Ignora pasos negativos o no numéricos. */
  advance(dt: number): void {
    if (Number.isFinite(dt) && dt > 0) this.phaseTime += dt;
  }

  /** Mueve el interruptor: la nueva fase empieza con el voltaje que tiene el capacitor ahora. */
  setMode(mode: RcMode): void {
    if (mode === this.modeValue) return;
    this.startVoltage = this.voltage;
    this.modeValue = mode;
    this.phaseTime = 0;
  }

  toggleMode(): RcMode {
    this.setMode(this.modeValue === 'carga' ? 'descarga' : 'carga');
    return this.modeValue;
  }

  /** Vuelve al inicio: capacitor descargado (0 V), t = 0, en la fase pedida. */
  reset(mode: RcMode = 'carga'): void {
    this.modeValue = mode;
    this.phaseTime = 0;
    this.startVoltage = mode === 'carga' ? 0 : this.params.vs;
  }

  snapshot(): RcSnapshot {
    const voltage = this.voltage;
    return {
      mode: this.modeValue,
      t: this.phaseTime,
      voltage,
      current: circuitCurrent(this.modeValue, voltage, this.params),
      v0: this.startVoltage,
    };
  }

  /** Puntos de la curva de la fase actual desde 0 hasta `until` (por defecto, el instante actual). */
  curve(samples = 120, until = this.phaseTime): RcPoint[] {
    const n = Math.max(2, Math.floor(samples));
    const end = Math.max(0, until);
    return Array.from({ length: n }, (_, i) => {
      const t = (end * i) / (n - 1);
      return { t, v: this.voltageAt(t) };
    });
  }
}

/** Brillo del LED entre 0 y 1, proporcional a |i| / (Vs/R). Representación visual. */
export function ledBrightness(current: number, maxCurrent: number): number {
  if (!(maxCurrent > 0)) return 0;
  return Math.min(1, Math.abs(current) / maxCurrent);
}

const nf = (digits: number) => new Intl.NumberFormat('es-CO', { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** «2,35 s», «7,98 V», «0,90 mA». */
export const formatSeconds = (t: number): string => `${nf(2).format(t)} s`;
export const formatVolts = (v: number): string => `${nf(2).format(v)} V`;
export const formatMilliamps = (i: number): string => `${nf(3).format(i * 1000)} mA`;
