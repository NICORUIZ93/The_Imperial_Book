// Funciones puras de texto y parseo extraídas de lesson-viewer.ts.
// No tocan el DOM ni el estado del componente: entran datos, salen datos.
// Se extraen para poder cubrirlas con tests sin montar el componente.

export type BookPageKind = 'front' | 'topic' | 'back';

/** Normaliza la respuesta de un ejercicio para compararla sin ruido:
 *  sin acentos, en minúsculas, sin comillas y con espacios colapsados. */
export function normalizeExerciseAnswer(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase()
    .replace(/["'`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Recorta un texto a `limit` caracteres prefiriendo el final de una oración,
 *  para que un resumen no quede cortado a mitad de palabra. */
export function clipSentence(text: string, limit: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= limit) return clean;
  const cut = clean.slice(0, limit);
  const sentenceEnd = Math.max(
    cut.lastIndexOf('. '),
    cut.lastIndexOf('; '),
    cut.lastIndexOf(': '),
  );
  if (sentenceEnd > limit * 0.45) return cut.slice(0, sentenceEnd + 1).trim();
  return `${cut.slice(0, Math.max(0, cut.lastIndexOf(' '))).trim()}…`;
}

/** Traduce el parámetro de URL de página del modo libro a su posición lógica.
 *  'portada' → front, 'tema-N' → topic (N-1), 'cierre' → back, otro → null. */
export function pageFromParam(param: string | null): { kind: BookPageKind; topicIndex: number } | null {
  if (!param) return null;
  const topic = param.match(/^tema-(\d+)$/);
  if (topic) return { kind: 'topic', topicIndex: Math.max(0, Number(topic[1]) - 1) };
  if (param === 'cierre') return { kind: 'back', topicIndex: 0 };
  if (param === 'portada') return { kind: 'front', topicIndex: 0 };
  return null;
}

/** ScrollBehavior según la preferencia de movimiento reducido del usuario.
 *  Recibe el resultado de matchMedia para poder testearse sin DOM. */
export function scrollBehaviorFor(prefersReducedMotion: boolean): ScrollBehavior {
  return prefersReducedMotion ? 'auto' : 'smooth';
}

/** Limpia el título de un tema quitando el prefijo "Tema N:" si lo hubiera. */
export function cleanTopicTitle(text: string): string {
  return text.replace(/^Tema(?:\s+\d+)?\s*:\s*/i, '').trim() || 'Tema';
}
