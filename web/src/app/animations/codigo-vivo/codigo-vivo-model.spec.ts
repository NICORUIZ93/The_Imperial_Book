import { describe, expect, it } from 'vitest';
import { applyControl, changedLines, fillPreview, shownLines } from './codigo-vivo-model';
import * as CAP0 from './angular-ejemplos';
import * as CAP1 from './angular-cap1';
import * as CAP2 from './angular-cap2';
import * as CAP3 from './angular-cap3';
import * as CAP4 from './angular-cap4';
import * as CAP5 from './angular-cap5';
import * as CAP6 from './angular-cap6';
import * as CAP7 from './angular-cap7';
import * as CAP8 from './angular-cap8';
import * as CAP9 from './angular-cap9';
import * as CAP10 from './angular-cap10';
import * as CAP11 from './angular-cap11';
import * as CAP12 from './angular-cap12';
import * as CAP13 from './angular-cap13';
import * as CAP14 from './angular-cap14';
import * as CAPfundamentos from './angular-fundamentos';
import * as CAPts from './angular-ts';
import * as CAPjs from './angular-js';
import { NG_COMPONER, NG_INTERPOLACION } from './angular-ejemplos';
import { LiveCodeConfig } from './codigo-vivo-model';

const ALL = [...Object.values(CAP0), ...Object.values(CAP1), ...Object.values(CAP2), ...Object.values(CAP3), ...Object.values(CAP4), ...Object.values(CAP5), ...Object.values(CAP6), ...Object.values(CAP7), ...Object.values(CAP8), ...Object.values(CAP9), ...Object.values(CAP10), ...Object.values(CAP11), ...Object.values(CAP12), ...Object.values(CAP13), ...Object.values(CAP14), ...Object.values(CAPjs), ...Object.values(CAPts), ...Object.values(CAPfundamentos)] as LiveCodeConfig[];

describe('código vivo: modelo', () => {
  it('resalta solo las líneas nuevas respecto al paso anterior', () => {
    expect(changedLines(undefined, 'a\nb')).toEqual([]);
    expect(changedLines('a\nb', 'a\nx\nb')).toEqual([1]);
    expect(changedLines('a', 'a\na')).toEqual([1]);
    expect(changedLines('a', 'a\n\n')).toEqual([]);
  });

  it('escapa lo que escribe el estudiante antes de ponerlo en la página', () => {
    expect(fillPreview('<h1>%valor%</h1>', '<img src=x onerror=alert(1)>')).toBe('<div class="cv-h1">&lt;img src=x onerror=alert(1)&gt;</div>');
    expect(fillPreview('<p>%valor% y %valor%</p>', 'Ana')).toBe('<p>Ana y Ana</p>');
    expect(fillPreview('<p>%n% y %n*2%</p>', '', 3)).toBe('<p>3 y 6</p>');
    expect(fillPreview('<p>%n*10%</p>', '', 4)).toBe('<p>40</p>');
    expect(fillPreview('<p class="%n<2?rojo%">x</p>', '', 1)).toBe('<p class="rojo">x</p>');
    expect(fillPreview('<p class="%n<2?rojo%">x</p>', '', 2)).toBe('<p class="">x</p>');
    expect(fillPreview('<p class="%n===1?on%">x</p>', '', 1)).toBe('<p class="on">x</p>');
    expect(fillPreview('<p class="%n!==2?oculto%">x</p>', '', 2)).toBe('<p class="">x</p>');
    expect(fillPreview('<ul>%items:Tarea <b>%</ul>', '', 2)).toBe('<ul><li>Tarea &lt;b&gt; 1</li><li>Tarea &lt;b&gt; 2</li></ul>');
    expect(fillPreview('<ul>%items:Tarea%</ul>', '', 0)).toBe('<ul></ul>');
    expect(fillPreview('<p class="%vacio?x%">a</p>', '')).toBe('<p class="x">a</p>');
    expect(fillPreview('<p class="%lleno?x%">a</p>', '')).toBe('<p class="">a</p>');
    expect(fillPreview('<p class="%email-mal?x%">a</p>', 'ana@')).toBe('<p class="x">a</p>');
    expect(fillPreview('<p class="%email-mal?x%">a</p>', 'ana@correo.com')).toBe('<p class="">a</p>');
    expect(fillPreview('<p class="%email-mal?x%">a</p>', '')).toBe('<p class="">a</p>');
  });

  it('los botones de la página respetan el paso, el mínimo y el máximo', () => {
    expect(applyControl(16, { kind: 'boton', text: 'A+', op: 'sumar', paso: 4, max: 32 })).toBe(20);
    expect(applyControl(32, { kind: 'boton', text: 'A+', op: 'sumar', paso: 4, max: 32 })).toBe(32);
    expect(applyControl(0, { kind: 'boton', text: '-', op: 'restar' })).toBe(0);
    expect(applyControl(0, { kind: 'boton', text: 'x', op: 'alternar' })).toBe(1);
    expect(applyControl(1, { kind: 'boton', text: 'x', op: 'alternar' })).toBe(0);
    expect(applyControl(0, { kind: 'boton', text: 'Listo', op: 'poner', valor: 2 })).toBe(2);
  });

  it('marca la línea editable con lo que va antes y después del campo', () => {
    const steps = NG_INTERPOLACION.steps;
    const lines = shownLines(steps, steps.length - 1);
    const editable = lines.filter(l => l.edit);
    expect(editable).toHaveLength(1);
    expect(editable[0].edit).toEqual({ prefix: "  nombre = '", suffix: "';" });
    expect(editable[0].text).toBe("  nombre = 'Ana';");
  });

  it('en cada ejemplo el archivo activo existe y lo resaltado está dentro del archivo', () => {
    for (const config of ALL) {
      config.steps.forEach((step, i) => {
        const file = step.files.find(f => f.name === step.active);
        expect(file, `${config.title}, paso ${i + 1}`).toBeTruthy();
        const count = file!.code.split('\n').length;
        for (const n of step.highlight ?? []) expect(n).toBeLessThan(count);
        if (step.edit) {
          const line = step.files.find(f => f.name === step.edit!.file)!.code.split('\n')[step.edit.line];
          expect(line).toBe(`${step.edit.prefix}${step.edit.initial}${step.edit.suffix}`);
        }
      });
    }
  });

  it('compara con la última vez que apareció el archivo, aunque el paso anterior no lo mostrara', () => {
    const steps = NG_COMPONER.steps;
    const i = steps.findIndex(s => s.active === 'app.html');
    const changed = shownLines(steps, i).filter(l => l.changed).map(l => l.text);
    expect(changed).toEqual(['<app-saludo />']);
  });

  it('al importar Saludo se resalta exactamente la línea del import', () => {
    const steps = NG_COMPONER.steps;
    const i = steps.findIndex(s => s.caption.includes('primero se importa'));
    const changed = shownLines(steps, i).filter(l => l.changed).map(l => l.text);
    expect(changed).toEqual(["import { Saludo } from './saludo/saludo';"]);
  });
});
