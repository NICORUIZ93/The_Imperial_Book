import { describe, expect, it } from 'vitest';
import { ensureKatexStylesheet, renderMathInContainer } from './lesson-math';

describe('lesson-math', () => {
  it('inyecta la hoja de estilos de KaTeX una sola vez', () => {
    document.getElementById('katex-stylesheet')?.remove();
    ensureKatexStylesheet(document);
    ensureKatexStylesheet(document);
    const links = document.querySelectorAll('#katex-stylesheet');
    expect(links.length).toBe(1);
    expect((links[0] as HTMLLinkElement).rel).toBe('stylesheet');
  });

  it('no importa KaTeX ni modifica el DOM si no hay nodos .math pendientes', async () => {
    const container = document.createElement('div');
    container.innerHTML = '<p>Texto sin fórmulas</p>';
    const rendered = await renderMathInContainer(container);
    expect(rendered).toBe(0);
  });

  it('renderiza nodos .math en línea y en bloque y los marca como .math-rendered', async () => {
    const container = document.createElement('div');
    container.innerHTML = '<span class="math math-inline">x^2</span><div class="math math-display">\\frac{1}{2}</div>';
    const rendered = await renderMathInContainer(container);
    expect(rendered).toBe(2);
    expect(container.querySelectorAll('.math-rendered').length).toBe(2);
    expect(container.querySelector('.katex')).not.toBeNull();
  });
});
