import { renderStepItem, splitStep } from './lesson-blocks';

describe('splitStep', () => {
  it('separa el texto, la regla y la fórmula final', () => {
    const parts = splitStep(String.raw`Se aplica la regla R1 con \(u = y\): \(\displaystyle\int \frac{dy}{y} = \ln\lvert y\rvert + C\).`);
    expect(parts.rule).toBe('R1');
    expect(parts.text).toBe(String.raw`Se aplica la regla R1 con \(u = y\).`);
    expect(parts.formula).toBe(String.raw`\int \frac{dy}{y} = \ln\lvert y\rvert + C`);
  });

  it('reconoce reglas con letra (R5b)', () => {
    expect(splitStep(String.raw`Por R5b: \(\int e^{2u}du = e^{2u}/2\).`).rule).toBe('R5b');
  });

  it('también separa cuando la fórmula va después de un punto', () => {
    const parts = splitStep(String.raw`Poner la integral a cada lado. \(\int \frac{dy}{y} = \int x\,dx.\)`);
    expect(parts.text).toBe('Poner la integral a cada lado.');
    expect(parts.formula).toBe(String.raw`\int \frac{dy}{y} = \int x\,dx.`);
  });

  it('deja el paso igual si no termina en una fórmula', () => {
    const raw = String.raw`Como \(y > 0\), el valor absoluto no cambia nada.`;
    expect(splitStep(raw)).toEqual({ text: raw, rule: null, formula: null });
  });

  it('no separa cuando la parte final tiene más de una fórmula', () => {
    const raw = String.raw`Queda: \(a\) y \(b\).`;
    expect(splitStep(raw).formula).toBeNull();
  });

  it('pone la fórmula en su recuadro como ecuación de bloque', () => {
    const html = renderStepItem(String.raw`Resultado: \(\ln y + C\).`, md => md);
    expect(html).toContain('<span class="paso-text">Resultado.</span>');
    expect(html).toContain(String.raw`<div class="paso-formula">\[\ln y + C\]</div>`);
    expect(html).not.toContain('paso-rule');
  });
});
