import { describe, it, expect } from 'vitest';
import { escapeHtml, highlightCodeLine } from './code-highlight';

describe('escapeHtml', () => {
  it('escapa los caracteres peligrosos de HTML', () => {
    expect(escapeHtml('<a href="x">&\'</a>')).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;');
  });
});

describe('highlightCodeLine', () => {
  it('resalta palabra clave, función, cadena, número y comentario', () => {
    const out = highlightCodeLine('const x = greet("Hola", 42); // saludo');
    expect(out).toContain('<span class="tok-keyword">const</span>');
    expect(out).toContain('<span class="tok-fn">greet</span>');
    expect(out).toContain('<span class="tok-string">&quot;Hola&quot;</span>');
    expect(out).toContain('<span class="tok-number">42</span>');
    expect(out).toContain('<span class="tok-comment">// saludo</span>');
  });

  it('trata "if" como palabra clave, no como función, aunque la siga un paréntesis', () => {
    const out = highlightCodeLine('if (x) return;');
    expect(out).toContain('<span class="tok-keyword">if</span>');
    expect(out).not.toContain('<span class="tok-fn">if</span>');
  });

  it('no corrompe los números al restaurar los marcadores (bug de colisión)', () => {
    const out = highlightCodeLine('a(1); b(2); c(3); d(42);');
    expect(out).toContain('<span class="tok-number">1</span>');
    expect(out).toContain('<span class="tok-number">42</span>');
    // No debe quedar ningún marcador sin restaurar.
    expect(out).not.toContain('\u0000');
  });

  it('escapa los operadores < y & dentro del código', () => {
    const out = highlightCodeLine('if (x < 3 && y > 1) return;');
    expect(out).toContain('&lt;');
    expect(out).toContain('&amp;&amp;');
    expect(out).toContain('&gt;');
  });

  it('preserva las cadenas con comillas simples', () => {
    const out = highlightCodeLine("import { A } from './a';");
    expect(out).toContain('<span class="tok-string">&#39;./a&#39;</span>');
    expect(out).toContain('<span class="tok-keyword">import</span>');
    expect(out).toContain('<span class="tok-keyword">from</span>');
  });

  it('no parte cadenas con # ni corrompe apóstrofes sueltos (&#39;)', () => {
    const withHash = highlightCodeLine("{ id: 'RF-4471', direccion: 'Calle 10 # 5-20' },");
    expect(withHash).toContain('<span class="tok-string">&#39;Calle 10 # 5-20&#39;</span>');
    expect(withHash).not.toContain('&#<span');

    const singleApostrophe = highlightCodeLine("donde F'(x) = f(x)");
    expect(singleApostrophe).toContain('F&#39;(x)');
    expect(singleApostrophe).not.toContain('&#<span');
  });
});
