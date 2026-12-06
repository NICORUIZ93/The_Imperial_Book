import { describe, expect, it } from 'vitest';
import {
  numberBookExhibits,
  prepareAnatomyFigures,
  prepareAnimatedFigures,
  prepareArchifyVisuals,
  prepareLazyVideos,
  prepareLivePreviews,
  prepareMermaidDiagrams,
} from './lesson-diagrams';

describe('lesson-diagrams', () => {
  it('envuelve pre.mermaid en figure.visual-diagram con contexto del tema', () => {
    const container = document.createElement('div');
    container.innerHTML = '<h3>Tema 1: Flujo HTTP</h3><pre class="mermaid">graph TD; A-->B;</pre>';
    prepareMermaidDiagrams(container);

    const figure = container.querySelector('figure.visual-diagram');
    expect(figure).not.toBeNull();
    expect(figure?.querySelector('figcaption strong')?.textContent).toBe('Flujo HTTP');
    expect(figure?.querySelector('pre.mermaid')?.getAttribute('role')).toBe('img');
  });

  it('selecciona la variante clara de figuras animadas cuando isDark es false y revierte en oscuro', () => {
    const container = document.createElement('div');
    container.innerHTML = '<img src="/content/figures/animados/cola.svg" alt="Cola">';
    prepareAnimatedFigures(container, false);
    const img = container.querySelector('img')!;
    expect(img.getAttribute('src')).toBe('/content/figures/animados/cola-light.svg');
    expect(img.classList.contains('animated-figure')).toBe(true);

    prepareAnimatedFigures(container, true);
    expect(img.getAttribute('src')).toBe('/content/figures/animados/cola.svg');
  });

  it('inyecta iframe sandboxed para marcadores .anatomy-figure y actualiza su tema', () => {
    const container = document.createElement('div');
    container.innerHTML = '<div class="anatomy-figure anatomy-figure--jvm-memoria"></div>';
    prepareAnatomyFigures(container, true);
    const iframe = container.querySelector('iframe.anatomy-figure-frame') as HTMLIFrameElement;
    expect(iframe).not.toBeNull();
    expect(iframe.getAttribute('src')).toBe('/content/figures/jvm-memoria/figure.html');
    expect(iframe.getAttribute('sandbox')).toBe('allow-scripts');

    prepareAnatomyFigures(container, false);
    expect(iframe.getAttribute('src')).toBe('/content/figures/jvm-memoria/figure-light.html');
  });

  it('convierte enlaces locales de /visuals/temas/ en figuras interactivas embebidas y sincroniza el tema', () => {
    const container = document.createElement('div');
    container.innerHTML = '<p><a href="http://localhost/visuals/temas/java/jvm.html">Memoria JVM</a></p>';
    prepareArchifyVisuals(container, 'http://localhost', 'light');
    const figure = container.querySelector('figure.archify-visual');
    const iframe = figure?.querySelector('iframe.archify-visual-frame') as HTMLIFrameElement;
    expect(figure).not.toBeNull();
    expect(iframe.src).toContain('embed=1');
    expect(iframe.src).toContain('theme=light');

    prepareArchifyVisuals(container, 'http://localhost', 'dark');
    expect(iframe.src).toContain('theme=dark');
  });

  it('numera figuras y listados de código por capítulo sin duplicar', () => {
    const container = document.createElement('div');
    container.innerHTML = `
      <figure><figcaption><small>Diagrama</small></figcaption></figure>
      <div class="code-example-bar"><span class="code-example-label">App.java</span></div>
    `;
    numberBookExhibits(container, 4);
    numberBookExhibits(container, 4);
    expect(container.querySelector('figcaption small')?.textContent).toBe('Figura 4.1 · Diagrama');
    expect(container.querySelectorAll('.code-example-number').length).toBe(1);
    expect(container.querySelector('.code-example-number')?.textContent).toBe('Listado 4.1');
  });

  it('convierte enlaces Video apoyo en tarjetas diferidas que cargan iframe solo al clic', () => {
    const container = document.createElement('div');
    container.innerHTML = '<p><a href="https://www.youtube.com/watch?v=dQw4w9WgXcQ">Video apoyo (02:15 - 04:30)</a></p>';
    prepareLazyVideos(container);
    expect(container.querySelector('iframe')).toBeNull();
    const btn = container.querySelector<HTMLButtonElement>('.lazy-video-load');
    expect(btn).not.toBeNull();
    btn!.click();
    const iframe = container.querySelector('iframe');
    expect(iframe?.getAttribute('src')).toContain('youtube-nocookie.com/embed/dQw4w9WgXcQ');
  });

  it('convierte bloques .live-preview-block en visor dividido con iframe srcdoc sincronizado al tema', () => {
    const container = document.createElement('div');
    container.innerHTML = '<div class="live-preview-block"><pre class="live-preview-source"><code>&lt;button&gt;Hola&lt;/button&gt;</code></pre></div>';
    prepareLivePreviews(container, 'light');
    const widget = container.querySelector<HTMLElement>('figure.live-preview-widget');
    const iframe = widget?.querySelector<HTMLIFrameElement>('iframe.live-preview-frame');
    expect(widget).not.toBeNull();
    expect(iframe?.getAttribute('sandbox')).toBe('allow-scripts');
    expect(iframe?.srcdoc).toContain('<button>Hola</button>');
    expect(iframe?.srcdoc).toContain('#ffffff');

    prepareLivePreviews(container, 'dark');
    expect(iframe?.srcdoc).toContain('#0f172a');
  });
});
