import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { CodigoVivoComponent } from './codigo-vivo';
import { NG_COMPONENTE, NG_COMPONER } from './angular-ejemplos';
import { NG_CAMPO, NG_COMPUTED } from './angular-cap1';

function setup(config = NG_COMPONENTE) {
  const fixture = TestBed.createComponent(CodigoVivoComponent);
  fixture.componentRef.setInput('config', config);
  fixture.detectChanges();
  return { fixture, comp: fixture.componentInstance, el: fixture.nativeElement as HTMLElement };
}
const button = (el: HTMLElement, text: string) => Array.from(el.querySelectorAll('button')).find(b => b.textContent!.trim() === text)!;

describe('CodigoVivoComponent', () => {
  it('muestra el primer paso: archivo, página y frase', () => {
    const { el } = setup();
    expect(el.querySelector('.cv-tab.active')!.textContent).toBe('app.ts');
    expect(el.querySelector('.cv-page .cv-h1')!.textContent).toBe('Hola, Angular');
    expect(el.querySelector('.cv-caption')!.textContent).toContain('Un componente es una clase');
    expect(button(el, 'Anterior').disabled).toBe(true);
  });

  it('Siguiente y las flechas avanzan; en el último paso Siguiente se desactiva', () => {
    const { fixture, el } = setup();
    button(el, 'Siguiente').click();
    fixture.detectChanges();
    expect(el.querySelector('.cv-count')!.textContent).toContain('Paso 2 de 4');
    el.querySelector('.cv')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    el.querySelector('.cv')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    expect(el.querySelector('.cv-count')!.textContent).toContain('Paso 4 de 4');
    expect(button(el, 'Siguiente').disabled).toBe(true);
  });

  it('en «Tu turno», lo que se escribe cambia la página al instante', () => {
    const { fixture, comp, el } = setup();
    comp.goTo(3);
    fixture.detectChanges();
    const input = el.querySelector<HTMLInputElement>('.cv-input')!;
    expect(input.value).toBe('Hola, Angular');
    input.value = 'Mi tienda';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(el.querySelector('.cv-page .cv-h1')!.textContent).toBe('Mi tienda');
  });

  it('muestra el error cuando falta agregar el componente a imports', () => {
    const { fixture, comp, el } = setup(NG_COMPONER);
    comp.goTo(3);
    fixture.detectChanges();
    expect(el.querySelector('.cv-error')!.textContent).toContain("NG8001: 'app-saludo' is not a known element");
    comp.goTo(5);
    fixture.detectChanges();
    expect(el.querySelector('.cv-error')).toBeNull();
    expect(el.querySelector('.cv-page p')!.textContent).toBe('Bienvenido a mi primera aplicación');
  });

  it('los botones de la página suman y el dato calculado sigue al contador', () => {
    const { fixture, comp, el } = setup(NG_COMPUTED);
    comp.goTo(2);
    fixture.detectChanges();
    const sumar = el.querySelector<HTMLButtonElement>('.cv-live-btn')!;
    sumar.click(); sumar.click();
    fixture.detectChanges();
    expect(el.querySelector('.cv-page')!.textContent).toContain('Clics: 2');
    expect(el.querySelector('.cv-page')!.textContent).toContain('El doble: 4');
  });

  it('el campo de la página muestra lo que se escribe', () => {
    const { fixture, comp, el } = setup(NG_CAMPO);
    comp.goTo(3);
    fixture.detectChanges();
    const input = el.querySelector<HTMLInputElement>('.cv-live-input')!;
    input.value = 'Nicolás';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(el.querySelector('.cv-page')!.textContent).toContain('Hola, Nicolás');
  });
});
