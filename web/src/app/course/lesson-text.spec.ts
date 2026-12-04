import { describe, it, expect } from 'vitest';
import { normalizeExerciseAnswer, clipSentence, pageFromParam, scrollBehaviorFor, cleanTopicTitle } from './lesson-text';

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
