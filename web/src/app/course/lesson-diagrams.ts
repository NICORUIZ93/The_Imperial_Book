import { ANATOMY_SLUG_CLASS_PREFIX } from '../content.service';
import { escapeHtml } from './code-highlight';
import { parseYouTubeEmbed } from './lesson-text';

export function prepareMermaidDiagrams(container: HTMLElement): void {
  container.querySelectorAll<HTMLElement>('pre.mermaid').forEach((diagram, index) => {
    if (diagram.parentElement?.classList.contains('visual-diagram')) return;
    let cursor: Element | null = diagram;
    let headingText = '';
    while (cursor && cursor !== container && !headingText) {
      let previous: Element | null = cursor.previousElementSibling;
      while (previous) {
        if (previous.tagName === 'H3' || previous.tagName === 'H2') {
          headingText = previous.textContent?.trim() ?? '';
          break;
        }
        previous = previous.previousElementSibling;
      }
      cursor = cursor.parentElement;
    }
    const rawContext = diagram.closest('.topic-card')?.querySelector('.topic-heading')?.textContent?.trim()
      ?? (headingText || `Diagrama ${index + 1}`);
    const context = rawContext
      .replace(/^Tema\s+\d+\s*:\s*/i, '')
      .replace(/\s+·\s+(?:Básico|Intermedio|Avanzado|Experto)\s+·\s+.*$/i, '')
      .trim() || `Diagrama ${index + 1}`;
    const figure = document.createElement('figure');
    figure.className = 'visual-diagram';
    figure.setAttribute('aria-label', `Diagrama técnico: ${context}`);
    const caption = document.createElement('figcaption');
    caption.innerHTML = `<span aria-hidden="true">◇</span><div><small>Diagrama</small><strong>${escapeHtml(context)}</strong></div>`;
    diagram.parentNode?.insertBefore(figure, diagram);
    figure.append(caption, diagram);
    diagram.setAttribute('role', 'img');
    diagram.setAttribute('aria-label', `Relaciones y flujo de ${context}`);
    diagram.tabIndex = 0;
  });
}

/**
 * Flechas animadas (técnica de Dashmotion, https://github.com/csthink/dashmotion):
 * en diagramas de flujo y de estados, el trazo discontinuo avanza en el sentido
 * de la ejecución y un punto recorre cada conexión como una petición en vuelo.
 * Con «reducir movimiento» activo no se anima nada y queda el diagrama estático.
 */
export function animateFlowDiagrams(container: HTMLElement): void {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const svgNs = 'http://www.w3.org/2000/svg';
  container.querySelectorAll<HTMLElement>('.visual-diagram').forEach((figure, figureIndex) => {
    const svg = figure.querySelector<SVGSVGElement>('pre.mermaid svg');
    if (!svg || svg.dataset['flowAnimated'] === 'true') return;
    const edges = Array.from(svg.querySelectorAll<SVGPathElement>('path.flowchart-link, g.edgePaths path, path.transition'))
      .filter((edge, index, all) => all.indexOf(edge) === index);
    if (!edges.length) return;
    svg.dataset['flowAnimated'] = 'true';
    svg.classList.add('flow-animated');
    edges.forEach((edge, edgeIndex) => {
      edge.classList.add('flow-edge');
      const length = typeof edge.getTotalLength === 'function' ? edge.getTotalLength() : 0;
      if (!length || !edge.parentNode) return;
      if (!edge.id) edge.id = `flow-edge-${figureIndex}-${edgeIndex}`;
      const dot = document.createElementNS(svgNs, 'circle');
      dot.setAttribute('r', '3');
      dot.setAttribute('class', 'flow-dot');
      const motion = document.createElementNS(svgNs, 'animateMotion');
      motion.setAttribute('dur', `${Math.min(4, Math.max(1.4, length / 70)).toFixed(2)}s`);
      motion.setAttribute('begin', `${((edgeIndex % 6) * 0.25).toFixed(2)}s`);
      motion.setAttribute('repeatCount', 'indefinite');
      const path = document.createElementNS(svgNs, 'mpath');
      path.setAttribute('href', `#${edge.id}`);
      motion.append(path);
      dot.append(motion);
      edge.parentNode.insertBefore(dot, edge.nextSibling);
    });
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'diagram-motion-toggle';
    const sync = (paused: boolean) => {
      toggle.textContent = paused ? 'Animar' : 'Pausar';
      toggle.setAttribute('aria-pressed', String(paused));
      toggle.setAttribute('aria-label', paused ? 'Reanudar la animación del diagrama' : 'Pausar la animación del diagrama');
    };
    sync(false);
    toggle.addEventListener('click', event => {
      event.stopPropagation();
      const paused = !svg.classList.contains('flow-paused');
      svg.classList.toggle('flow-paused', paused);
      if (paused) svg.pauseAnimations?.(); else svg.unpauseAnimations?.();
      sync(paused);
    });
    const zoom = figure.querySelector('.diagram-zoom-open');
    (zoom?.parentElement ?? figure.querySelector('figcaption') ?? figure).insertBefore(toggle, zoom ?? null);
  });
}

/**
 * Figuras animadas (SVG en bucle hechos con animdiagram): cada una tiene
 * variante oscura (`x.svg`) y clara (`x-light.svg`); se elige según el tema activo.
 */
export function prepareAnimatedFigures(container: HTMLElement, isDark: boolean): void {
  const light = !isDark;
  container.querySelectorAll<HTMLImageElement>('img[src*="figures/animados/"]').forEach(img => {
    img.classList.add('animated-figure');
    img.loading = 'lazy';
    const src = img.getAttribute('src') ?? '';
    if (light && !src.endsWith('-light.svg')) {
      img.setAttribute('src', src.replace(/\.svg$/, '-light.svg'));
    } else if (!light && src.endsWith('-light.svg')) {
      img.setAttribute('src', src.replace(/-light\.svg$/, '.svg'));
    }
  });
}

export function prepareAnatomyFigures(container: HTMLElement, isDark: boolean): void {
  container.querySelectorAll<HTMLElement>('.anatomy-figure').forEach(marker => {
    const slugClass = Array.from(marker.classList).find(cls => cls.startsWith(ANATOMY_SLUG_CLASS_PREFIX));
    const slug = slugClass ? slugClass.slice(ANATOMY_SLUG_CLASS_PREFIX.length) : '';
    if (!slug) return;
    const theme = isDark ? '' : '-light';
    const targetSrc = `/content/figures/${slug}/figure${theme}.html`;
    const existing = marker.querySelector<HTMLIFrameElement>('iframe.anatomy-figure-frame');
    if (existing) {
      if (existing.getAttribute('src') !== targetSrc) existing.src = targetSrc;
      return;
    }
    const iframe = document.createElement('iframe');
    iframe.src = targetSrc;
    iframe.className = 'anatomy-figure-frame';
    iframe.loading = 'lazy';
    iframe.title = `Figura interactiva: ${slug.replace(/-/g, ' ')}`;
    iframe.setAttribute('sandbox', 'allow-scripts');
    iframe.setAttribute('scrolling', 'no');
    marker.replaceChildren(iframe);
  });
}

export function prepareArchifyVisuals(container: HTMLElement, origin: string = window.location.origin, theme: 'light' | 'sepia' | 'dark' = 'dark'): void {
  container.querySelectorAll<HTMLIFrameElement>('iframe.archify-visual-frame').forEach(frame => {
    try {
      const url = new URL(frame.src, origin);
      if (url.searchParams.get('theme') !== theme) {
        url.searchParams.set('theme', theme);
        frame.src = url.toString();
      }
    } catch {
      // ignore invalid URLs
    }
  });
  container.querySelectorAll<HTMLAnchorElement>('a[href]').forEach(link => {
    const paragraph = link.closest('p');
    if (!paragraph || paragraph.querySelectorAll('a').length !== 1) return;

    let visualUrl: URL;
    try {
      visualUrl = new URL(link.href, origin);
    } catch {
      return;
    }
    if (visualUrl.origin !== origin
      || !/^\/visuals\/temas\/[a-z0-9-]+\/[a-z0-9-]+\.html$/i.test(visualUrl.pathname)) return;

    const title = link.textContent?.trim();
    if (!title) return;

    const figure = document.createElement('figure');
    figure.className = 'archify-visual';
    figure.setAttribute('aria-label', `Laboratorio visual interactivo: ${title}`);

    const caption = document.createElement('figcaption');
    const icon = document.createElement('span');
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '◇';
    const heading = document.createElement('div');
    const label = document.createElement('small');
    label.textContent = 'Laboratorio visual interactivo';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    const strong = document.createElement('strong');
    strong.textContent = title;
    link.replaceChildren(strong);
    heading.append(label, link);
    caption.append(icon, heading);

    const frame = document.createElement('iframe');
    visualUrl.searchParams.set('embed', '1');
    visualUrl.searchParams.set('theme', theme);
    frame.src = visualUrl.toString();
    frame.className = 'archify-visual-frame';
    frame.loading = 'lazy';
    frame.title = `Laboratorio visual interactivo: ${title}`;
    frame.setAttribute('sandbox', 'allow-scripts');

    figure.append(caption, frame);
    paragraph.replaceWith(figure);
  });
}

/**
 * Numeración editorial "Figura N.M" / "Listado N.M" sobre lo que ya existe:
 * diagramas y bloques de código. No crea figuras ni códigos nuevos.
 */
export function numberBookExhibits(container: HTMLElement, chapter: number): void {
  let figureCount = 0;
  container.querySelectorAll<HTMLElement>('figure').forEach(figure => {
    const label = figure.querySelector<HTMLElement>('figcaption small');
    if (!label || label.dataset['numbered'] === 'true') return;
    figureCount += 1;
    label.dataset['numbered'] = 'true';
    label.textContent = `Figura ${chapter}.${figureCount} · ${label.textContent?.trim() ?? 'Diagrama'}`;
  });
  let listingCount = 0;
  container.querySelectorAll<HTMLElement>('.code-example-bar').forEach(bar => {
    if (bar.querySelector('.code-example-number')) return;
    const label = bar.querySelector<HTMLElement>('.code-example-label');
    if (!label) return;
    listingCount += 1;
    const number = document.createElement('span');
    number.className = 'code-example-number';
    number.textContent = `Listado ${chapter}.${listingCount}`;
    bar.insertBefore(number, label);
  });
}

/**
 * Convierte `[Video apoyo (mm:ss - mm:ss)](url)` en tarjetas ligeras que solo
 * insertan el iframe de YouTube al hacer clic.
 */
export function prepareLazyVideos(container: HTMLElement): void {
  container.querySelectorAll<HTMLAnchorElement>('a[href]').forEach(link => {
    if (link.closest('.lazy-video-card')) return;
    const info = parseYouTubeEmbed(link.href, link.textContent ?? '');
    if (!info) return;

    const card = document.createElement('aside');
    card.className = 'lazy-video-card';
    const meta = document.createElement('div');
    meta.className = 'lazy-video-meta';
    meta.innerHTML = `<strong>Video de apoyo</strong><span class="lazy-video-range">${escapeHtml(info.range)}</span>`;

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'lazy-video-load';
    trigger.textContent = 'Cargar reproductor bajo demanda';
    trigger.addEventListener('click', () => {
      const wrap = document.createElement('div');
      wrap.className = 'lazy-video-frame-wrap';
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(info.videoId)}`;
      iframe.title = `Video de apoyo (${info.range})`;
      iframe.loading = 'lazy';
      iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
      iframe.setAttribute('allowfullscreen', '');
      wrap.append(iframe);
      trigger.replaceWith(wrap);
    });

    card.append(meta, trigger);
    const parentP = link.closest('p');
    if (parentP && parentP.querySelectorAll('a').length === 1 && parentP.textContent?.trim() === link.textContent?.trim()) {
      parentP.replaceWith(card);
    } else {
      link.replaceWith(card);
    }
  });
}
