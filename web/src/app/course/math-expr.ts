/**
 * Evaluador pequeño de expresiones matemáticas para calificar respuestas como
 * «x^3/3 + 2x», «e^(2t)», «3 sen(x) - cos x» o «ln|x|».
 *
 * Admite: + - * / ^, paréntesis y |valor absoluto|, multiplicación implícita
 * (2x, 3(x+1), x sin(x)), constantes e y pi/π, y las funciones habituales en
 * inglés y en español (sen, tg, arcsen, arctg, senh…). Nunca usa eval.
 */

type Fn = (x: number) => number;

const FUNCTIONS: Record<string, Fn> = {
  sin: Math.sin, sen: Math.sin, cos: Math.cos, tan: Math.tan, tg: Math.tan,
  cot: x => 1 / Math.tan(x), cotg: x => 1 / Math.tan(x), ctg: x => 1 / Math.tan(x),
  sec: x => 1 / Math.cos(x), csc: x => 1 / Math.sin(x), cosec: x => 1 / Math.sin(x),
  asin: Math.asin, arcsin: Math.asin, arcsen: Math.asin, asen: Math.asin,
  acos: Math.acos, arccos: Math.acos,
  atan: Math.atan, arctan: Math.atan, arctg: Math.atan, atg: Math.atan,
  sinh: Math.sinh, senh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, tgh: Math.tanh,
  asinh: Math.asinh, arcsinh: Math.asinh, arcsenh: Math.asinh, acosh: Math.acosh, arccosh: Math.acosh,
  atanh: Math.atanh, arctanh: Math.atanh, arctgh: Math.atanh,
  exp: Math.exp, ln: Math.log, log: Math.log, log10: Math.log10,
  sqrt: Math.sqrt, raiz: Math.sqrt, abs: Math.abs,
};

const CONSTANTS: Record<string, number> = { e: Math.E, pi: Math.PI, 'π': Math.PI };

type Token = { kind: 'num'; value: number } | { kind: 'id'; value: string } | { kind: 'op'; value: string };

function tokenize(source: string): Token[] {
  const s = source
    .replace(/[−–]/g, '-').replace(/[·×]/g, '*').replace(/÷/g, '/').replace(/√/g, 'sqrt')
    .replace(/\*\*/g, '^').replace(/²/g, '^2').replace(/³/g, '^3');
  const tokens: Token[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i += 1; continue; }
    const num = /^(\d+(?:[.,]\d+)?|[.,]\d+)/.exec(s.slice(i));
    if (num) {
      tokens.push({ kind: 'num', value: Number(num[1].replace(',', '.')) });
      i += num[1].length;
      continue;
    }
    const id = /^([a-zA-Zπáéíóú]+\d*)/.exec(s.slice(i));
    if (id) {
      tokens.push({ kind: 'id', value: id[1].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') });
      i += id[1].length;
      continue;
    }
    if ('+-*/^()|'.includes(c)) { tokens.push({ kind: 'op', value: c }); i += 1; continue; }
    throw new Error(`Símbolo no reconocido: ${c}`);
  }
  return tokens;
}

/** Separa identificadores pegados («xsin», «2pix») en funciones, constantes y variables conocidas. */
function splitIdentifier(word: string, variables: string[]): string[] {
  if (word in FUNCTIONS || word in CONSTANTS || variables.includes(word)) return [word];
  const names = [...Object.keys(FUNCTIONS), ...Object.keys(CONSTANTS), ...variables].sort((a, b) => b.length - a.length);
  const parts: string[] = [];
  let rest = word;
  while (rest) {
    const hit = names.find(n => rest.startsWith(n));
    if (!hit) throw new Error(`No reconozco «${word}»`);
    parts.push(hit);
    rest = rest.slice(hit.length);
  }
  return parts;
}

type Node = (scope: Record<string, number>) => number;

/** Convierte el texto en una función evaluable; lanza Error si no se puede leer. */
export function compileExpression(source: string, variables: string[] = ['x']): Node {
  const raw = tokenize(source);
  const tokens: Token[] = [];
  for (const t of raw) {
    if (t.kind === 'id') splitIdentifier(t.value, variables).forEach(v => tokens.push({ kind: 'id', value: v }));
    else tokens.push(t);
  }
  let pos = 0;
  let absDepth = 0;
  const peek = () => tokens[pos];
  const isOp = (v: string) => peek()?.kind === 'op' && peek().value === v;
  const startsFactor = (): boolean => {
    const t = peek();
    if (!t) return false;
    if (t.kind !== 'op') return true;
    // Una «|» abre valor absoluto solo si no estamos cerrando uno.
    return t.value === '(' || (t.value === '|' && absDepth === 0);
  };

  const expression = (): Node => {
    let left = term();
    while (isOp('+') || isOp('-')) {
      const op = tokens[pos++].value;
      const right = term();
      const l = left;
      left = op === '+' ? s => l(s) + right(s) : s => l(s) - right(s);
    }
    return left;
  };
  const term = (): Node => {
    let left = unary();
    for (;;) {
      if (isOp('*') || isOp('/')) {
        const op = tokens[pos++].value;
        const right = unary();
        const l = left;
        left = op === '*' ? s => l(s) * right(s) : s => l(s) / right(s);
      } else if (startsFactor()) {
        const right = power();
        const l = left;
        left = s => l(s) * right(s);
      } else {
        return left;
      }
    }
  };
  const unary = (): Node => {
    if (isOp('-')) { pos += 1; const v = unary(); return s => -v(s); }
    if (isOp('+')) { pos += 1; return unary(); }
    return power();
  };
  const power = (): Node => {
    const base = primary();
    if (isOp('^')) {
      pos += 1;
      const exponent = unary();
      return s => Math.pow(base(s), exponent(s));
    }
    return base;
  };
  const primary = (): Node => {
    const t = peek();
    if (!t) throw new Error('La expresión está incompleta');
    if (t.kind === 'num') { pos += 1; return () => t.value; }
    if (t.kind === 'op' && t.value === '(') {
      pos += 1;
      const inner = expression();
      if (!isOp(')')) throw new Error('Falta cerrar un paréntesis');
      pos += 1;
      return inner;
    }
    if (t.kind === 'op' && t.value === '|') {
      pos += 1;
      absDepth += 1;
      const inner = expression();
      absDepth -= 1;
      if (!isOp('|')) throw new Error('Falta cerrar el valor absoluto');
      pos += 1;
      return s => Math.abs(inner(s));
    }
    if (t.kind === 'id') {
      pos += 1;
      const fn = FUNCTIONS[t.value];
      if (fn) {
        // sen^2(x) = (sen x)^2
        let exponent: Node | null = null;
        if (isOp('^')) { pos += 1; exponent = unary(); }
        const arg = isOp('(') || isOp('|') ? primary() : power();
        return exponent ? s => Math.pow(fn(arg(s)), exponent!(s)) : s => fn(arg(s));
      }
      if (t.value in CONSTANTS) { const c = CONSTANTS[t.value]; return () => c; }
      const name = t.value;
      return s => s[name];
    }
    throw new Error(`No esperaba «${t.value}»`);
  };

  const node = expression();
  if (pos < tokens.length) throw new Error(`Sobra «${tokens[pos].value}»`);
  return node;
}

export type ExpressionVerdict = 'correct' | 'wrong' | 'invalid';

/** Quita «y =», «f(x) =», «+ C» y espacios sobrantes de una respuesta escrita. */
export function cleanAnswer(raw: string): string {
  return raw
    .replace(/^\s*[a-zA-Z]\w*(\([a-z]\))?\s*=/, '')
    .replace(/[+-]\s*[ck]\s*$/i, '')
    .trim();
}

/**
 * Compara dos expresiones evaluándolas en varios puntos del intervalo.
 * Con `upToConstant`, acepta que difieran en una constante (antiderivadas).
 */
export function checkExpressionAnswer(
  input: string,
  expected: string,
  opts: { variable?: string; from?: number; to?: number; upToConstant?: boolean; tolerance?: number } = {},
): ExpressionVerdict {
  const variable = opts.variable ?? 'x';
  let student: Node;
  let target: Node;
  try {
    student = compileExpression(cleanAnswer(input), [variable]);
    target = compileExpression(cleanAnswer(expected), [variable]);
  } catch {
    return 'invalid';
  }
  const from = opts.from ?? 0.3;
  const to = opts.to ?? 2.7;
  const tol = opts.tolerance ?? 1e-6;
  const points = Array.from({ length: 9 }, (_, k) => from + (to - from) * (k + 0.37) / 9);
  let offset: number | null = null;
  let compared = 0;
  for (const p of points) {
    const a = student({ [variable]: p });
    const b = target({ [variable]: p });
    if (!Number.isFinite(b)) continue;
    if (!Number.isFinite(a)) return 'wrong';
    let diff = a - b;
    if (opts.upToConstant) {
      if (offset === null) offset = diff;
      diff -= offset;
    }
    if (Math.abs(diff) > tol * Math.max(1, Math.abs(b))) return 'wrong';
    compared += 1;
  }
  return compared >= 3 ? 'correct' : 'invalid';
}
