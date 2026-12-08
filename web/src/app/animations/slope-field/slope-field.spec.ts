import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { SlopeFieldComponent } from './slope-field';

function setup() {
  const fixture = TestBed.createComponent(SlopeFieldComponent);
  fixture.detectChanges();
  return { fixture, comp: fixture.componentInstance, el: fixture.nativeElement as HTMLElement };
}

describe('SlopeFieldComponent', () => {
  it('dibuja el campo (13 × 13 segmentos) y la recta y = 0', () => {
    const { el } = setup();
    expect(el.querySelectorAll('.sf-field line').length).toBe(169);
    expect(el.querySelectorAll('.sf-constant').length).toBe(1);
  });

  it('con el teclado mueve el cursor y Enter dibuja la solución que pasa por él', () => {
    const { fixture, comp, el } = setup();
    const plot = el.querySelector('.sf-plot')!;
    plot.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    plot.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(comp.cursor()).toEqual({ x: 0.75, y: 1.25 });
    plot.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();
    expect(el.querySelectorAll('.sf-curve').length).toBe(1);
    expect(el.querySelector('.sf-readouts .wide dd')!.textContent).toContain('y = A·e^(x²/2)');
  });

  it('guarda como máximo cinco curvas y Limpiar las borra', () => {
    const { fixture, comp, el } = setup();
    for (let i = 0; i < 7; i++) comp.draw();
    fixture.detectChanges();
    expect(el.querySelectorAll('.sf-curve').length).toBe(5);
    Array.from(el.querySelectorAll('button')).find(b => b.textContent!.includes('Limpiar'))!.click();
    fixture.detectChanges();
    expect(el.querySelectorAll('.sf-curve').length).toBe(0);
  });

  it('el botón de y = 0 la oculta y la muestra', () => {
    const { fixture, el } = setup();
    const btn = Array.from(el.querySelectorAll('button')).find(b => b.textContent!.includes('y = 0'))!;
    btn.click();
    fixture.detectChanges();
    expect(el.querySelectorAll('.sf-constant').length).toBe(0);
    expect(btn.getAttribute('aria-pressed')).toBe('false');
  });
});
