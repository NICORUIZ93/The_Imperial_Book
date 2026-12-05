import { describe, it, expect } from 'vitest';
import {
  normalizeExerciseAnswer,
  clipSentence,
  pageFromParam,
  scrollBehaviorFor,
  cleanTopicTitle,
  slugSource,
  slugify,
  splitExerciseAnswers,
  isExactMatchExercise,
  parseYouTubeEmbed,
} from './lesson-text';

describe('normalizeExerciseAnswer', () => {
  it('quita acentos, comillas y baja a minúsculas', () => {
    expect(normalizeExerciseAnswer('  Árbol "Binario"  ')).toBe('arbol binario');
  });
  it('colapsa espacios múltiples', () => {
    expect(normalizeExerciseAnswer('a    b\tc')).toBe('a b c');
  });
});

describe('clipSentence', () => {
  it('devuelve el texto intacto si cabe en el límite', () => {
    expect(clipSentence('corto', 100)).toBe('corto');
  });
  it('corta en el final de oración cuando está dentro del límite', () => {
    const r = clipSentence('Primera idea. Segunda idea que ya no entra completa en el espacio.', 20);
    expect(r).toBe('Primera idea.');
  });
  it('corta en palabra con elipsis si no hay final de oración útil', () => {
    const r = clipSentence('palabralarga sin ningun punto cercano aqui dentro', 20);
    expect(r.endsWith('…')).toBe(true);
    expect(r.length).toBeLessThanOrEqual(21);
  });
});

describe('pageFromParam', () => {
  it('traduce portada, cierre y tema-N', () => {
    expect(pageFromParam('portada')).toEqual({ kind: 'front', topicIndex: 0 });
    expect(pageFromParam('cierre')).toEqual({ kind: 'back', topicIndex: 0 });
    expect(pageFromParam('tema-3')).toEqual({ kind: 'topic', topicIndex: 2 });
  });
  it('tema-1 es índice 0 y nunca negativo', () => {
    expect(pageFromParam('tema-1')).toEqual({ kind: 'topic', topicIndex: 0 });
  });
  it('devuelve null para nulo o desconocido', () => {
    expect(pageFromParam(null)).toBeNull();
    expect(pageFromParam('otra-cosa')).toBeNull();
  });
});

describe('scrollBehaviorFor', () => {
  it('auto con movimiento reducido, smooth sin él', () => {
    expect(scrollBehaviorFor(true)).toBe('auto');
    expect(scrollBehaviorFor(false)).toBe('smooth');
  });
});

describe('cleanTopicTitle', () => {
  it('quita el prefijo "Tema N:"', () => {
    expect(cleanTopicTitle('Tema 3: Punteros')).toBe('Punteros');
    expect(cleanTopicTitle('Tema: Introducción')).toBe('Introducción');
  });
  it('deja intacto un título sin prefijo', () => {
    expect(cleanTopicTitle('Colecciones')).toBe('Colecciones');
  });
  it('devuelve "Tema" si queda vacío', () => {
    expect(cleanTopicTitle('   ')).toBe('Tema');
  });
});

describe('slugSource y slugify', () => {
  it('quita metadatos de nivel y duración incluyendo Aplicación e Integración', () => {
    expect(slugSource('Tema 1: Espacio de estados · Aplicación · 45 min')).toBe('Tema 1: Espacio de estados');
    expect(slugSource('Tema 2: Ceros · Integración · 1 h 15 min')).toBe('Tema 2: Ceros');
  });
  it('genera slugs únicos sin diacríticos', () => {
    const seen = new Set<string>();
    expect(slugify('Tema 1: Introducción a Árboles', seen)).toBe('tema-1-introduccion-a-arboles');
    expect(slugify('Tema 1: Introducción a Árboles', seen)).toBe('tema-1-introduccion-a-arboles-2');
  });
});

describe('splitExerciseAnswers y isExactMatchExercise', () => {
  it('divide por | fuera de comillas invertidas y TeX, pero preserva | interno', () => {
    expect(splitExerciseAnswers('42|cuarenta y dos')).toEqual(['42', 'cuarenta y dos']);
    expect(splitExerciseAnswers('`demo|lib/modelo.dart`')).toEqual(['`demo|lib/modelo.dart`']);
    expect(splitExerciseAnswers('\\(|x| = 5\\)|cinco')).toEqual(['\\(|x| = 5\\)', 'cinco']);
  });
  it('detecta ejercicios cortos vs respuestas explicativas largas', () => {
    expect(isExactMatchExercise(['42', 'cuarenta y dos'])).toBe(true);
    expect(isExactMatchExercise(['Primera oración explicativa. Segunda oración con más detalle que no cabe en un input.'])).toBe(false);
    expect(isExactMatchExercise(['x'.repeat(81)])).toBe(false);
  });
});

describe('parseYouTubeEmbed', () => {
  it('extrae videoId y rango de enlaces Video apoyo', () => {
    expect(parseYouTubeEmbed('https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'Video apoyo (02:15 - 04:30)')).toEqual({
      videoId: 'dQw4w9WgXcQ',
      range: '02:15 - 04:30',
    });
    expect(parseYouTubeEmbed('https://youtu.be/abcDEF12345', 'Video apoyo (00:30 - 01:45)')).toEqual({
      videoId: 'abcDEF12345',
      range: '00:30 - 01:45',
    });
  });
  it('ignora enlaces normales o dominios no válidos', () => {
    expect(parseYouTubeEmbed('https://developer.mozilla.org', 'Video apoyo (01:00 - 02:00)')).toBeNull();
    expect(parseYouTubeEmbed('https://youtube.com/watch?v=dQw4w9WgXcQ', 'Ver documentación')).toBeNull();
  });
});
