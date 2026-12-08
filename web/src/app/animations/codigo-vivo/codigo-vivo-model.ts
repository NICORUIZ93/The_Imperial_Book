// «Código vivo»: a la izquierda los archivos, a la derecha la página que producen.
// Cada paso es una foto completa de los archivos; lo que cambió respecto al paso
// anterior se resalta solo. Un paso puede dejar escribir un valor y la página se
// actualiza al instante. Aquí va solo la lógica (sin Angular) para poder probarla.

/** Un archivo del proyecto (o la terminal, con `name: 'Terminal'`). */
export interface LiveFile {
  name: string;
  code: string;
}

/** Valor que el estudiante puede escribir dentro de una línea. */
export interface LiveEdit {
  /** Archivo y línea (empezando en 0) donde va el campo. */
  file: string;
  line: number;
  /** Lo que va antes y después del campo en esa línea. */
  prefix: string;
  suffix: string;
  initial: string;
  /** Qué se escribe ahí, para lectores de pantalla («Texto del título»). */
  label: string;
  maxLength?: number;
}

export interface LiveStep {
  /** Una o dos frases: qué cambió y qué produce. */
  caption: string;
  files: LiveFile[];
  /** Archivo que se muestra en este paso. */
  active: string;
  /** Líneas a resaltar (desde 0). Si no se dan, se resaltan las que cambiaron. */
  highlight?: number[];
  /** HTML de la página; `%valor%` se reemplaza por lo que escribe el estudiante. */
  preview?: string;
  /** La página no se pudo construir (hay un error): se muestra así. */
  previewError?: string;
  edit?: LiveEdit;
}

export interface LiveCodeConfig {
  title: string;
  steps: LiveStep[];
}

export interface ShownLine {
  n: number;
  text: string;
  changed: boolean;
  /** Si la línea tiene el campo editable, sus partes. */
  edit?: { prefix: string; suffix: string };
}

export const TERMINAL = 'Terminal';

const escapeHtml = (text: string): string =>
  text.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Líneas (desde 0) de `next` que no estaban en `prev`; cuenta repeticiones. */
export function changedLines(prev: string | undefined, next: string): number[] {
  if (prev === undefined) return [];
  const pool = new Map<string, number>();
  for (const line of prev.split('\n')) pool.set(line, (pool.get(line) ?? 0) + 1);
  const out: number[] = [];
  next.split('\n').forEach((line, i) => {
    const left = pool.get(line) ?? 0;
    if (left > 0) pool.set(line, left - 1);
    else if (line.trim()) out.push(i);
  });
  return out;
}

export function fileOf(step: LiveStep, name: string): LiveFile | undefined {
  return step.files.find(f => f.name === name);
}

/** Líneas del archivo activo de un paso, con lo que cambió marcado. */
export function shownLines(steps: LiveStep[], index: number): ShownLine[] {
  const step = steps[index];
  const file = fileOf(step, step.active);
  if (!file) return [];
  // Se compara con la última vez que ese archivo apareció (no solo con el paso anterior).
  let before: string | undefined = index > 0 ? '' : undefined;
  for (let i = index - 1; i >= 0; i--) {
    const earlier = fileOf(steps[i], step.active);
    if (earlier) { before = earlier.code; break; }
  }
  const marked = new Set(step.highlight ?? changedLines(before, file.code));
  return file.code.split('\n').map((text, i) => {
    const line: ShownLine = { n: i + 1, text, changed: marked.has(i) };
    if (step.edit && step.edit.file === step.active && step.edit.line === i) {
      line.edit = { prefix: step.edit.prefix, suffix: step.edit.suffix };
    }
    return line;
  });
}

/**
 * HTML de la página con el valor escrito (escapado: nunca se inyecta HTML del estudiante).
 * Los <h1> de la página de ejemplo se dibujan como <div class="cv-h1">: la lección ya
 * tiene su propio h1 y un lector de pantalla no debe encontrar varios títulos principales.
 */
export function fillPreview(html: string, value: string): string {
  return html.split('%valor%').join(escapeHtml(value))
    .replace(/<h1>/g, '<div class="cv-h1">').replace(/<\/h1>/g, '</div>');
}

/** Pestañas: los archivos del paso, en el orden en que aparecen. */
export function tabs(step: LiveStep): string[] {
  return step.files.map(f => f.name);
}
