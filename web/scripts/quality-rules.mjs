// Reglas de calidad para los capítulos con el formato nuevo (docs/FORMATO_CAPITULO.md).
// Se aplican solo a los capítulos cuyo primer tema es «Antes necesitas»; los
// capítulos viejos se irán convirtiendo y entonces quedarán cubiertos.

export const PARTES = ['Antes necesitas', 'Explicación', 'Subir de nivel', 'Tu práctica', '¿Qué método es?', 'Del libro'];
/** En los cursos de programación la fuente es la documentación oficial, no un libro. */
const ULTIMA_PARTE = ['Del libro', 'De la documentación'];
/** Una fuente es un libro de la biblioteca (libro:<id>#<página>) o una página oficial (https). */
const FUENTE = /\]\((?:libro:|https:\/\/)/;

/** Máximo de palabras de un párrafo de texto corrido: más que eso es texto inflado. */
export const MAX_PALABRAS_PARRAFO = 90;

const VERBOS = 'despej|integr|simplific|elev|separ|renombr|deriv|factoriz|sustitu|multiplic|divid|reemplaz|aplic|sum|rest|cancel';
/** «despejar e integrar», «elevar y simplificar»: dos operaciones en un mismo paso. */
const DOBLE_OPERACION = new RegExp(`\\b(?:${VERBOS})\\w*\\s+(?:y|e)\\s+(?:se\\s+)?(?:${VERBOS})\\w*`, 'i');

export function esFormatoNuevo(md) {
  return /^### Tema 1:\s*Antes necesitas\b/m.test(md);
}

/**
 * Formato «tema → explicación → ejemplos → ejercicios» (decidido el 8 dic 2026):
 * cada tema tiene esas tres partes, todo se explica dentro de la página (funciona sin
 * conexión) y los enlaces externos solo van en «Para ir más allá».
 */
export function esFormatoTemas(md) {
  return /^#### Explicación\s*$/m.test(md);
}

// Sin preguntas ni retos: cada tema se aprende con su explicación y ejemplos que suben de a un escalón.
// Cada tema cierra con «Comprueba que funciona»: lo que el estudiante hace y lo que debe ver.
const PARTES_TEMA = ['Explicación', 'Ejemplos', 'Comprueba que funciona'];

/** Divide el capítulo en temas: [{ nombre, cuerpo }]. */
export function temas(md) {
  const partes = md.split(/^### Tema \d+:\s*/m).slice(1);
  return partes.map(parte => {
    const salto = parte.indexOf('\n');
    const titulo = salto < 0 ? parte : parte.slice(0, salto);
    return { nombre: titulo.split(/\s+·\s+/)[0].trim(), cuerpo: salto < 0 ? '' : parte.slice(salto + 1) };
  });
}

const bloques = (texto, tipo) => [...texto.matchAll(new RegExp('^```' + tipo + '[^\\n]*\\n([\\s\\S]*?)^```', 'gm'))].map(m => m[1]);

/** Párrafos de texto corrido (sin bloques de código, tablas, listas ni encabezados). */
export function parrafos(md) {
  const sinBloques = md.replace(/^```[\s\S]*?^```/gm, '\n');
  return sinBloques.split(/\n\s*\n/)
    .map(p => p.trim())
    .filter(p => p && !/^(#|\||[-*] |\d+\. |>|<)/.test(p));
}

const palabras = texto => texto.replace(/\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]/g, ' x ').split(/\s+/).filter(Boolean).length;

/** Devuelve la lista de problemas del capítulo (vacía si cumple el formato). */
export function revisarCapitulo(md) {
  if (esFormatoTemas(md)) return revisarTemas(md);
  if (!esFormatoNuevo(md)) return [];
  const problemas = [];
  const lista = temas(md);
  const nombres = lista.map(t => t.nombre);
  const ordenOk = nombres.length === PARTES.length
    && nombres.slice(0, -1).join('|') === PARTES.slice(0, -1).join('|')
    && ULTIMA_PARTE.includes(nombres.at(-1));
  if (!ordenOk) {
    problemas.push(`los temas deben ser, en orden: ${PARTES.slice(0, -1).join(', ')}, ${ULTIMA_PARTE.join(' o ')} (hay: ${nombres.join(', ')})`);
  }
  const tema = nombre => lista.find(t => t.nombre === nombre)?.cuerpo ?? '';
  const ultima = lista.at(-1)?.cuerpo ?? '';

  const explicacion = tema('Explicación');
  if (!bloques(explicacion, 'video').length) problemas.push('«Explicación» no tiene video');
  if (!FUENTE.test(explicacion)) problemas.push('«Explicación» no cita su fuente (enlace libro:<id>#<página> o página oficial https)');
  if (!bloques(explicacion, 'pasos').length && !bloques(explicacion, 'animacion').length) {
    problemas.push('«Explicación» no tiene un ejemplo (bloque ```pasos o ```animacion)');
  }

  // Un nivel es un ejemplo paso a paso o una animación (en programación, «código vivo»).
  const subir = tema('Subir de nivel');
  const niveles = bloques(subir, 'pasos').length + bloques(subir, 'animacion').length;
  if (niveles < 4 || niveles > 6) problemas.push(`«Subir de nivel» debe tener de 4 a 6 niveles (bloques \`\`\`pasos o \`\`\`animacion; tiene ${niveles})`);

  if (!bloques(tema('Tu práctica'), 'practica').length) problemas.push('«Tu práctica» no tiene prácticas');
  const mezclas = bloques(tema('¿Qué método es?'), 'practica');
  if (!mezclas.length) problemas.push('«¿Qué método es?» no tiene prácticas');
  if (mezclas.some(b => !/^tipo:\s*mezcla\s*$/m.test(b))) problemas.push('las prácticas de «¿Qué método es?» deben ser tipo: mezcla');
  if (!FUENTE.test(ultima)) problemas.push(`«${lista.at(-1)?.nombre ?? 'Del libro'}» no enlaza sus ejercicios (libro o documentación oficial)`);

  bloques(md, 'practica').forEach(b => {
    const id = /^id:\s*(\S+)/m.exec(b)?.[1] ?? '(sin id)';
    if ((b.match(/^paso:/gm) ?? []).length < 2) problemas.push(`la práctica ${id} no tiene solución paso a paso (mínimo 2 líneas paso:)`);
  });

  const pasos = [...md.matchAll(/^paso:\s*(.+)$/gm)].map(m => m[1]);
  pasos.forEach(paso => {
    const sinFormulas = paso.replace(/\\\([\s\S]*?\\\)/g, ' ');
    if (DOBLE_OPERACION.test(sinFormulas)) problemas.push(`paso con dos operaciones a la vez: «${paso.slice(0, 80)}»`);
  });

  const vistos = new Map();
  parrafos(md).forEach(p => {
    const n = palabras(p);
    if (n > MAX_PALABRAS_PARRAFO) problemas.push(`párrafo de ${n} palabras (máximo ${MAX_PALABRAS_PARRAFO}): «${p.slice(0, 60)}…»`);
    const clave = p.toLowerCase().replace(/\s+/g, ' ');
    if (clave.length > 60) {
      if (vistos.has(clave)) problemas.push(`párrafo repetido: «${p.slice(0, 60)}…»`);
      vistos.set(clave, true);
    }
  });
  return problemas;
}

/** Reglas comunes: soluciones paso a paso, una operación por paso, párrafos cortos y sin repetir. */
function revisarComun(md, problemas) {
  bloques(md, 'practica').forEach(b => {
    const id = /^id:\s*(\S+)/m.exec(b)?.[1] ?? '(sin id)';
    if ((b.match(/^paso:/gm) ?? []).length < 2) problemas.push(`la práctica ${id} no tiene solución paso a paso (mínimo 2 líneas paso:)`);
  });
  [...md.matchAll(/^paso:\s*(.+)$/gm)].map(m => m[1]).forEach(paso => {
    const sinFormulas = paso.replace(/\\\([\s\S]*?\\\)/g, ' ');
    if (DOBLE_OPERACION.test(sinFormulas)) problemas.push(`paso con dos operaciones a la vez: «${paso.slice(0, 80)}»`);
  });
  const vistos = new Map();
  parrafos(md).forEach(p => {
    const n = palabras(p);
    if (n > MAX_PALABRAS_PARRAFO) problemas.push(`párrafo de ${n} palabras (máximo ${MAX_PALABRAS_PARRAFO}): «${p.slice(0, 60)}…»`);
    const clave = p.toLowerCase().replace(/\s+/g, ' ');
    if (clave.length > 60) {
      if (vistos.has(clave)) problemas.push(`párrafo repetido: «${p.slice(0, 60)}…»`);
      vistos.set(clave, true);
    }
  });
}

function revisarTemas(md) {
  const problemas = [];
  const lista = temas(md);
  if (!lista.length) problemas.push('no tiene temas');
  lista.forEach(({ nombre, cuerpo }) => {
    const partes = [...cuerpo.matchAll(/^#### (.+?)\s*$/gm)].map(m => m[1]);
    if (partes.join('|') !== PARTES_TEMA.join('|')) {
      problemas.push(`el tema «${nombre}» debe tener, en orden: ${PARTES_TEMA.join(', ')} (tiene: ${partes.join(', ') || 'ninguna'})`);
      return;
    }
    const parte = titulo => cuerpo.split(/^#### /m).find(x => x.startsWith(titulo))?.slice(titulo.length) ?? '';
    const ejemplos = parte('Ejemplos');
    if (!bloques(ejemplos, 'animacion').length) problemas.push(`«${nombre}»: los ejemplos necesitan una animación de código vivo`);
    // Cada ejemplo escrito muestra el código completo y su resultado (```resultado o ```salida), no pedazos sueltos.
    if (bloques(ejemplos, 'pasos').length) problemas.push(`«${nombre}»: los ejemplos van con el código completo y su resultado, no en bloques \`\`\`pasos`);
    const codigos = [...ejemplos.matchAll(/^```([a-z]+)\s*$/gm)].map(m => m[1]).filter(l => !['animacion', 'resultado', 'salida', 'mermaid'].includes(l));
    const resultados = bloques(ejemplos, 'resultado').length + bloques(ejemplos, 'salida').length;
    if (codigos.length && !resultados) problemas.push(`«${nombre}»: los ejemplos con código necesitan su \`\`\`resultado o \`\`\`salida`);
  });
  // Todo debe estar en la página (funciona sin conexión): enlaces externos solo para ir más allá.
  md.split('\n').forEach(linea => {
    if (/\]\(https?:\/\//.test(linea) && !/^\*\*Para ir más allá:\*\*/.test(linea.trim())) {
      problemas.push(`enlace externo fuera de «Para ir más allá»: «${linea.trim().slice(0, 70)}»`);
    }
  });
  revisarComun(md, problemas);
  return problemas;
}
