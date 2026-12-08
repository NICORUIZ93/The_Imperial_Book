import { describe, expect, it } from 'vitest';
import { changedLines, fillPreview, shownLines } from './codigo-vivo-model';
import * as CAP0 from './angular-ejemplos';
import * as CAP1 from './angular-cap1';
import { NG_COMPONER, NG_INTERPOLACION } from './angular-ejemplos';
import { LiveCodeConfig } from './codigo-vivo-model';

const ALL = [...Object.values(CAP0), ...Object.values(CAP1)] as LiveCodeConfig[];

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
