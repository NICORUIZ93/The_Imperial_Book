/**
 * Libros de la biblioteca del NAS que el sitio puede abrir en una página exacta.
 *
 * En el Markdown se enlazan así:  [Zill 2.2 (PDF 60)](libro:zill-edo#60)
 * content.service convierte `libro:<id>#<página>` en `/libros/<ruta>#page=<página>`.
 * El proxy de la Orange Pi sirve /libros/ desde 53_Libros, solo lectura y solo en
 * la red de la casa o por Tailscale: los PDF nunca se publican en internet.
 */
export const LIBROS: Record<string, { titulo: string; ruta: string }> = {
  'zill-dewar': { titulo: 'Zill y Dewar, Álgebra, trigonometría y geometría analítica (3.ª ed.)', ruta: 'Matemáticas/Álgebra/Álgebra, trigonometría y geometría analítica (3ed) - Zill y Dewar.pdf' },
  'stewart-precalculo': { titulo: 'Stewart, Redlin y Watson, Precálculo (6.ª ed.)', ruta: 'Matemáticas/Cálculo/Precálculo, matemáticas para el cálculo (6ed) - Stewart, Redlin y Watson.pdf' },
  'lay': { titulo: 'Lay, Álgebra lineal y sus aplicaciones (4.ª ed.)', ruta: 'Matemáticas/Álgebra/Álgebra lineal y sus aplicaciones (4ed) - Lay.pdf' },
  'larson-1': { titulo: 'Larson, Cálculo 1 (9.ª ed.)', ruta: 'Matemáticas/Cálculo/Cálculo 1 de una variable (9ed) - Larson.pdf' },
  'larson-1-pares': { titulo: 'Larson, Cálculo 1, solucionario de pares (9.ª ed.)', ruta: 'Matemáticas/Cálculo/Larson - Cálculo 1, solucionario pares (9ed).pdf' },
  'larson-2': { titulo: 'Larson, Cálculo 2 (9.ª ed.)', ruta: 'Matemáticas/Cálculo/Cálculo 2 de varias variables (9ed) - Larson.pdf' },
  'larson-2-pares': { titulo: 'Larson, Cálculo 2, solucionario de pares (9.ª ed.)', ruta: 'Matemáticas/Cálculo/Larson - Cálculo 2, solucionario pares (9ed).pdf' },
  'zill-edo': { titulo: 'Zill, Ecuaciones diferenciales con aplicaciones de modelado (9.ª ed.)', ruta: 'Matemáticas/Ecuaciones diferenciales/Ecuaciones diferenciales con aplicaciones de modelado (9ed) - Zill.pdf' },
  'spiegel-laplace': { titulo: 'Spiegel, Transformadas de Laplace (Schaum)', ruta: 'Matemáticas/Ecuaciones diferenciales/Spiegel - Transformadas de Laplace (Schaum).pdf' },
  'serway-em': { titulo: 'Serway y Jewett, Electricidad y magnetismo (9.ª ed.)', ruta: 'Física/Electricidad y magnetismo/Física - Electricidad y Magnetismo (9na ed.) - Serway y Jewett.pdf' },
  'alexander-sadiku': { titulo: 'Alexander y Sadiku, Fundamentos de circuitos eléctricos (5.ª ed.)', ruta: 'Electrónica/Circuitos eléctricos/Fundamentos de circuitos eléctricos (5ed) - Alexander y Sadiku.pdf' },
  'hayt-circuitos': { titulo: 'Hayt, Kemmerly y Durbin, Análisis de circuitos en ingeniería (8.ª ed.)', ruta: 'Electrónica/Circuitos eléctricos/Hayt, Kemmerly y Durbin - Análisis de circuitos en ingeniería (8ed).pdf' },
  'edminister': { titulo: 'Edminister y Nahvi, Circuitos eléctricos (Schaum, 3.ª ed.)', ruta: 'Electrónica/Circuitos eléctricos/Edminister y Nahvi - Circuitos eléctricos (Schaum, 3ed).pdf' },
  'boylestad-nashelsky': { titulo: 'Boylestad y Nashelsky, Electrónica (10.ª ed.)', ruta: 'Electrónica/Circuitos eléctricos/Electrónica, teoría de circuitos y dispositivos electrónicos (10ed) - Boylestad y Nashelsky.pdf' },
  'malvino': { titulo: 'Malvino y Bates, Principios de electrónica (7.ª ed.)', ruta: 'Electrónica/Electrónica general/Principios de electrónica, 7ma Edición Albero Malvino y David J. Bates.pdf' },
  'rashid': { titulo: 'Rashid, Electrónica de potencia (4.ª ed.)', ruta: 'Electrónica/Potencia, motores y máquinas/Electrónica de potencia (4ed) - Rashid.pdf' },
  'hsu': { titulo: 'Hsu, Señales y sistemas (Schaum, 2.ª ed.)', ruta: 'Electrónica/Teoría de control/Señales y sistemas/Señales y sistemas (Schaum, 2ed) - Hsu.pdf' },
  'ogata': { titulo: 'Ogata, Ingeniería de control moderna (5.ª ed.)', ruta: 'Electrónica/Teoría de control/Ingeniería de control moderna (5ed) - Ogata.pdf' },
  'ogata-discreto': { titulo: 'Ogata, Sistemas de control en tiempo discreto (2.ª ed.)', ruta: 'Electrónica/Teoría de control/Sistemas de control en tiempo discreto (2ed) - Ogata.pdf' },
  'moore-matlab': { titulo: 'Moore, MATLAB para ingenieros', ruta: 'Programación/R, Matlab y estadística/Moore - MATLAB para ingenieros.pdf' },
};

/** URL que abre el libro en una página: /libros/<ruta codificada>#page=<n>. */
export function urlLibro(id: string, pagina?: number): string | null {
  const libro = LIBROS[id];
  if (!libro) return null;
  const ruta = libro.ruta.split('/').map(encodeURIComponent).join('/');
  return `/libros/${ruta}${pagina ? `#page=${pagina}` : ''}`;
}
