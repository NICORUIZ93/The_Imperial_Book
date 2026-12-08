import { checkExpressionAnswer, compileExpression } from './math-expr';
import { parsePracticeBlock } from './practice-quiz';

describe('math-expr', () => {
  it('evalúa multiplicación implícita, potencias y funciones en español', () => {
    expect(compileExpression('2x^2 + 3x')({ x: 2 })).toBe(14);
    expect(compileExpression('sen(x)^2 + cos^2(x)')({ x: 0.7 })).toBeCloseTo(1, 12);
    expect(compileExpression('e^(2t)', ['t'])({ t: 1 })).toBeCloseTo(Math.exp(2), 12);
    expect(compileExpression('ln|x|')({ x: -Math.E })).toBeCloseTo(1, 12);
    expect(compileExpression('-x^2')({ x: 3 })).toBe(-9);
  });

  it('acepta formas equivalentes y rechaza respuestas distintas', () => {
    expect(checkExpressionAnswer('y = x^3/3 + 2x', '(x^3 + 6x)/3')).toBe('correct');
    expect(checkExpressionAnswer('x^3/3', 'x^3/2')).toBe('wrong');
    expect(checkExpressionAnswer('2*(x+', 'x')).toBe('invalid');
  });

  it('con constante acepta cualquier + C', () => {
    expect(checkExpressionAnswer('x^2 + 7', 'x^2', { upToConstant: true })).toBe('correct');
    expect(checkExpressionAnswer('x^2 + C', 'x^2 - 4', { upToConstant: true })).toBe('correct');
    expect(checkExpressionAnswer('x^2 + 7', 'x^2')).toBe('wrong');
  });

  it('parsePracticeBlock lee tipo, nivel y expresión', () => {
    const spec = parsePracticeBlock('id: a\ntipo: gancho\nnivel: 1\npregunta: ¿?\nexpresion: e^(-t)\nvariable: t\nconstante: sí');
    expect(spec?.kind).toBe('gancho');
    expect(spec?.level).toBe(1);
    expect(spec?.variable).toBe('t');
    expect(spec?.upToConstant).toBe(true);
    expect(parsePracticeBlock('pregunta: ¿?\nexpresion: 2*(x+')).toBeNull();
  });
});

describe('práctica con solución paso a paso', () => {
  it('junta los campos paso en orden y no los confunde con la solución', () => {
    const spec = parsePracticeBlock('pregunta: ¿?\nexpresion: x\npaso: uno\npaso: dos\n  sigue dos\nsolucion: final');
    expect(spec?.steps).toEqual(['uno', 'dos sigue dos']);
    expect(spec?.solution).toBe('final');
  });
});
