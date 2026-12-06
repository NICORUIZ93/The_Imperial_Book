// Resaltado de sintaxis ligero, sin dependencias, y escape de HTML.
// Extraído de lesson-viewer.ts para poder cubrirlo con tests y reutilizarlo.
// Tokeniza una línea YA escapada en comentarios, cadenas, números, palabras
// clave y funciones, y las envuelve en <span class="tok-*">, cuyos colores
// define el tema en el SCSS. No es un parser completo: busca legibilidad.

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);
}

export const CODE_KEYWORDS = new Set([
  // comunes a varios lenguajes (JS/TS, Java, Kotlin, Swift, Dart, Python, Go, Rust…)
  'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'break',
  'continue', 'class', 'interface', 'enum', 'struct', 'extends', 'implements', 'import', 'export', 'from', 'as',
  'new', 'this', 'super', 'static', 'public', 'private', 'protected', 'final', 'abstract', 'void', 'int', 'long',
  'double', 'float', 'boolean', 'bool', 'char', 'string', 'String', 'true', 'false', 'null', 'nil', 'none', 'None',
  'True', 'False', 'async', 'await', 'yield', 'try', 'catch', 'finally', 'throw', 'throws', 'package', 'fun', 'val',
  'def', 'lambda', 'elif', 'in', 'is', 'not', 'and', 'or', 'func', 'type', 'defer', 'go', 'map', 'range',
  'mut', 'impl', 'trait', 'pub', 'use', 'fn', 'match', 'self', 'override', 'open', 'data', 'when', 'suspend',
  'typealias', 'guard', 'where', 'extension', 'protocol', 'default', 'with', 'print', 'println',
]);

/** Resalta una línea de código (ya en texto plano) devolviendo HTML seguro. */
export function highlightCodeLine(line: string): string {
  // Marcador temporal sin dígitos (para que el paso de "números" no lo toque)
  // y con delimitadores que no aparecen en el código escapado.
  const placeholders: string[] = [];
  const stash = (html: string): string => {
    placeholders.push(html);
    // Índice codificado en letras: 0→'a', 1→'b', … evita colisión con \d.
    const token = String(placeholders.length - 1).replace(/\d/g, d => String.fromCharCode(97 + Number(d)));
    return `\u0000${token}\u0000`;
  };
  let out = escapeHtml(line);

  // 1) Comentarios de línea y cadenas en una sola pasada de izquierda a derecha:
  //    así un '#' o '//' dentro de una cadena ('Calle 10 # 5-20', 'https://...')
  //    nunca corta la cadena ni abre un comentario falso.
  out = out.replace(
    /(&quot;[^]*?&quot;|&#39;[^]*?&#39;|`[^`]*`)|(\/\/[^\n]*)|((?:^|\s)#[^\n]*)/g,
    (_m, str: string | undefined, slashComment: string | undefined, hashComment: string | undefined) => {
      if (str !== undefined) return stash(`<span class="tok-string">${str}</span>`);
      if (slashComment !== undefined) return stash(`<span class="tok-comment">${slashComment}</span>`);
      if (hashComment !== undefined) {
        const lead = hashComment.startsWith('#') ? '' : hashComment[0];
        const body = hashComment.slice(lead.length);
        return `${lead}${stash(`<span class="tok-comment">${body}</span>`)}`;
      }
      return _m;
    },
  );
  // 2) Números (sin tocar entidades HTML numéricas como &#39; de apóstrofes sueltos).
  out = out.replace(/(?<!&#)\b(\d[\d_.]*)\b/g, m => stash(`<span class="tok-number">${m}</span>`));
  // 4) Palabras clave (antes que funciones: 'if (' es palabra clave, no función).
  out = out.replace(/\b([A-Za-z_]\w*)\b/g, m => CODE_KEYWORDS.has(m) ? stash(`<span class="tok-keyword">${m}</span>`) : m);
  // 5) Llamadas a función: identificador restante seguido de '('.
  out = out.replace(/\b([A-Za-z_]\w*)(\s*\()/g, (_m, name, paren) => `${stash(`<span class="tok-fn">${name}</span>`)}${paren}`);

  // Restaurar los marcadores (índice en letras → número).
  return out.replace(/\u0000([a-j]+)\u0000/g, (_m, token: string) => {
    const index = Number([...token].map(c => c.charCodeAt(0) - 97).join(''));
    return placeholders[index];
  });
}
