let katexStylesheetRequested = false;

/**
 * La hoja de estilos de KaTeX (y sus fuentes) se copia a /katex en el build y
 * solo se carga cuando una lección tiene fórmulas, para no inflar el bundle inicial.
 */
export function ensureKatexStylesheet(doc: Document = document): void {
  if (katexStylesheetRequested && doc.getElementById('katex-stylesheet')) return;
  if (doc.getElementById('katex-stylesheet')) {
    katexStylesheetRequested = true;
    return;
  }
  const link = doc.createElement('link');
  link.id = 'katex-stylesheet';
  link.rel = 'stylesheet';
  link.href = new URL('katex/katex.min.css', doc.baseURI).href;
  doc.head.appendChild(link);
  katexStylesheetRequested = true;
}

/**
 * Renderiza las fórmulas TeX marcadas por content.service.ts. KaTeX se carga
 * solo cuando la lección tiene fórmulas; si una expresión falla, se muestra el
 * TeX original en rojo (throwOnError: false) en lugar de romper la lección.
 */
export async function renderMathInContainer(container: HTMLElement): Promise<number> {
  const nodes = Array.from(container.querySelectorAll<HTMLElement>('.math:not(.math-rendered)'));
  if (!nodes.length) return 0;
  ensureKatexStylesheet(container.ownerDocument);
  const { default: katex } = await import('katex');
  for (const node of nodes) {
    const tex = node.textContent ?? '';
    katex.render(tex, node, {
      displayMode: node.classList.contains('math-display'),
      throwOnError: false,
      strict: false,
      output: 'htmlAndMathml',
    });
    node.classList.add('math-rendered');
  }
  return nodes.length;
}
