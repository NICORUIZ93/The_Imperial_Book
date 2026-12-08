import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { RcAnimationComponent } from './rc-animation';
import { chargeVoltage, dischargeVoltage, DEFAULT_RC } from './rc-simulation';

function setup() {
  const fixture = TestBed.createComponent(RcAnimationComponent);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const button = (text: string) => Array.from(el.querySelectorAll('button')).find(b => b.textContent!.includes(text)) as HTMLButtonElement;
  const readout = (label: string) => Array.from(el.querySelectorAll('.rc-readouts > div')).find(d => d.querySelector('dt')!.textContent === label)!.querySelector('dd')!.textContent!.trim();
  return { fixture, comp: fixture.componentInstance, el, button, readout };
}

describe('RcAnimationComponent', () => {
  it('muestra el circuito, τ = 1 s y los valores iniciales', () => {
    const { el, readout } = setup();
    expect(el.querySelector('.rc-tau')!.textContent).toContain('τ = R × C = 10 kΩ × 100 µF = 1 s');
    expect(el.querySelector('svg.rc-circuit')!.getAttribute('aria-label')).toContain('9 V');
    expect(readout('Estado')).toBe('CARGANDO');
    expect(readout('Tiempo')).toBe('0,00 s');
    expect(readout('Voltaje del capacitor')).toBe('0,00 V');
    expect(readout('Corriente')).toContain('0,900 mA');
  });

  it('reproducir y pausar cambian el estado de los botones', () => {
    const { fixture, comp, button } = setup();
    button('Reproducir').click();
    fixture.detectChanges();
    expect(comp.playing()).toBe(true);
    expect(button('Reproducir').disabled).toBe(true);
    button('Pausar').click();
    fixture.detectChanges();
    expect(comp.playing()).toBe(false);
    expect(button('Pausar').disabled).toBe(true);
  });

  it('lecturas, nivel y gráfica siguen la fórmula de carga y se quedan quietos en pausa', () => {
    const { fixture, comp, readout, el } = setup();
    comp.step(1);
    fixture.detectChanges();
    const v1 = chargeVoltage(1, DEFAULT_RC);
    expect(readout('Tiempo')).toBe('1,00 s');
    expect(readout('Voltaje del capacitor')).toBe(`${v1.toFixed(2).replace('.', ',')} V`);
    expect(comp.level()).toBeCloseTo(v1 / 9, 12);
    const marker = el.querySelector('.marker')!;
    const cy = Number(marker.getAttribute('cy'));
    comp.pause();
    fixture.detectChanges();
    expect(readout('Tiempo')).toBe('1,00 s');
    expect(Number(el.querySelector('.marker')!.getAttribute('cy'))).toBe(cy);
  });

  it('cambiar a descarga conserva el voltaje y luego sigue V0·e^(−t/RC)', () => {
    const { fixture, comp, button, readout } = setup();
    comp.step(2);
    const v0 = comp.snapshot().voltage;
    button('Cambiar a descarga').click();
    fixture.detectChanges();
    expect(readout('Estado')).toBe('DESCARGANDO');
    expect(readout('Tiempo')).toBe('0,00 s');
    expect(comp.snapshot().voltage).toBeCloseTo(v0, 12);
    comp.step(1);
    fixture.detectChanges();
    expect(comp.snapshot().voltage).toBeCloseTo(dischargeVoltage(1, DEFAULT_RC, v0), 12);
    expect(readout('Corriente')).toContain('sale del capacitor');
  });

  it('reiniciar vuelve a carga, 0 s y 0 V', () => {
    const { fixture, comp, button, readout } = setup();
    comp.step(3);
    comp.toggleMode();
    button('Reiniciar').click();
    fixture.detectChanges();
    expect(readout('Estado')).toBe('CARGANDO');
    expect(readout('Tiempo')).toBe('0,00 s');
    expect(readout('Voltaje del capacitor')).toBe('0,00 V');
  });

  it('cambia solo de carga a descarga al llegar a 5τ, salvo que se desactive', () => {
    const { comp } = setup();
    comp.step(5.01);
    expect(comp.snapshot().mode).toBe('descarga');
    comp.reset();
    comp.setAutoAlternate(false);
    comp.step(6);
    expect(comp.snapshot().mode).toBe('carga');
  });

  it('atajos de teclado: espacio reproduce/pausa, R reinicia, C cambia de fase', () => {
    const { comp, el } = setup();
    const press = (key: string) => el.querySelector('.rc-stage')!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    press(' ');
    expect(comp.playing()).toBe(true);
    press(' ');
    expect(comp.playing()).toBe(false);
    press('c');
    expect(comp.snapshot().mode).toBe('descarga');
    press('r');
    expect(comp.snapshot()).toMatchObject({ mode: 'carga', t: 0, voltage: 0 });
  });

  it('el brillo del LED es proporcional a la corriente', () => {
    const { comp } = setup();
    expect(comp.brightness()).toBe(1);
    comp.step(1);
    expect(comp.brightness()).toBeCloseTo(Math.exp(-1), 12);
  });
});
