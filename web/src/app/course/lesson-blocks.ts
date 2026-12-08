/**
 * Bloques interactivos del formato de capítulo:
 *
 * ```video                       (YouTube embebido, empezando en un minuto exacto)
 * id: jA8nVFz94eY
 * inicio: 0:00
 * titulo: Ecuaciones diferenciales de variables separables | Introducción
 * canal: Matemáticas profe Alex
 * datos: 790 798 vistas · 16 750 me gusta (YouTube, 8 dic 2026)
 * ```
 *
 * ```pasos                       (explicación que avanza un paso por clic)
 * titulo: Resolver y' = xy
 * paso: Primer paso…
 * paso: Segundo paso…
 * ```
 *
 * content.service los convierte en HTML con solo clases (Angular quita id, data-*
 * e iframes del [innerHTML]); lesson-viewer crea el reproductor y los botones.
 */

const escapeHtml = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function fields(text: string): { key: string; value: string }[] {
  const out: { key: string; value: string }[] = [];
  for (const raw of text.replace(/\r/g, '').split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const m = /^([a-záéíóúñ]+):\s?(.*)$/i.exec(line);
    if (m) out.push({ key: m[1].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''), value: m[2].trim() });
    else if (out.length) out[out.length - 1].value += ` ${line}`;
  }
  return out;
}

/** «1:05:00», «5:56» o «356» → segundos. */
export function parseStart(raw: string | undefined): number {
  if (!raw) return 0;
  const parts = raw.trim().split(':').map(Number);
  if (parts.some(n => !Number.isFinite(n) || n < 0)) return 0;
  return parts.reduce((acc, n) => acc * 60 + n, 0);
}

export const YOUTUBE_ID = /^[\w-]{11}$/;

export function renderVideoHtml(text: string, inline: (md: string) => string): string | null {
  const f = Object.fromEntries(fields(text).map(x => [x.key, x.value]));
  // «id: pendiente»: el video aún se está eligiendo; no se muestra nada (el validador avisa).
  if ((f['id'] ?? '').trim() === 'pendiente') return '';
  if (!YOUTUBE_ID.test(f['id'] ?? '')) return null;
  const meta = escapeHtml(JSON.stringify({ id: f['id'], start: parseStart(f['inicio']), title: f['titulo'] ?? 'Video' }));
  const caption = [f['titulo'] ? `<strong>${inline(f['titulo'])}</strong>` : '', f['canal'] ? escapeHtml(f['canal']) : '', parseStart(f['inicio']) > 0 ? `desde el minuto ${escapeHtml(f['inicio'])}` : '']
    .filter(Boolean).join(' · ');
  return `<figure class="video-card"><span class="video-meta">${meta}</span><div class="video-frame"></div>`
    + `<figcaption>${caption}${f['datos'] ? `<br><small>${escapeHtml(f['datos'])}</small>` : ''}</figcaption></figure>`;
}

export function renderStepsHtml(text: string, inline: (md: string) => string): string | null {
  const list = fields(text);
  const steps = list.filter(x => x.key === 'paso').map(x => x.value);
  if (!steps.length) return null;
  const title = list.find(x => x.key === 'titulo')?.value;
  return `<div class="pasos-card">${title ? `<div class="pasos-title">${inline(title)}</div>` : ''}`
    + `<ol class="pasos-list">${steps.map(s => renderStepItem(s, inline)).join('')}</ol></div>`;
}

/**
 * Bloques de resultado de un ejemplo completo:
 * ```resultado  → el HTML de la página que produce el código, dibujado en un navegador.
 * ```salida     → lo que imprime la terminal; la primera línea que empieza con «$» es el comando.
 * Angular quita del [innerHTML] los botones, campos y atributos de eventos, así que se dibujan
 * con clases propias; los h1 pasan a div para no romper los títulos de la lección.
 */
export function resultadoSeguro(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/\s(on\w+)="[^"]*"/gi, '')
    .replace(/<button[^>]*>([\s\S]*?)<\/button>/gi, '<span class="res-btn">$1</span>')
    .replace(/<input[^>]*type="checkbox"[^>]*checked[^>]*>/gi, '<span class="res-check is-on"></span>')
    .replace(/<input[^>]*type="checkbox"[^>]*>/gi, '<span class="res-check"></span>')
    .replace(/<input[^>]*?(?:value|placeholder)="([^"]*)"[^>]*>/gi, '<span class="res-input">$1</span>')
    .replace(/<input[^>]*>/gi, '<span class="res-input"></span>')
    .replace(/<select[^>]*>[\s\S]*?<option[^>]*>([\s\S]*?)<\/option>[\s\S]*?<\/select>/gi, '<span class="res-input">$1 ▾</span>')
    .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '<div class="res-h1">$1</div>');
}

export function renderResultadoHtml(html: string, url = 'localhost:4200'): string {
  return `<figure class="res-card"><figcaption class="res-label">Así se ve</figcaption>`
    + `<div class="res-browser"><div class="res-bar"><i></i><i></i><i></i><span>${escapeHtml(url)}</span></div>`
    + `<div class="res-page">${resultadoSeguro(html.trim())}</div></div></figure>`;
}

export function renderSalidaHtml(text: string): string {
  const lines = text.replace(/\r/g, '').replace(/\n+$/, '').split('\n');
  const body = lines.map(l => {
    const cls = /^\$ /.test(l) ? 'sal-cmd'
      : /^(TypeError|ReferenceError|SyntaxError|Error|Exception in thread|Caused by:|FAILURE:|BUILD FAILED)|error TS\d|: error:|\[ERROR\]|✘/.test(l) ? 'sal-err' : '';
    return `<span class="sal-line${cls ? ` ${cls}` : ''}">${escapeHtml(l) || ' '}</span>`;
  }).join('');
  return `<figure class="sal-card"><figcaption class="sal-label">Terminal</figcaption><pre class="sal-text">${body}</pre></figure>`;
}

export interface StepParts { text: string; rule: string | null; formula: string | null; }

/**
 * Separa un paso en sus tres partes para mostrarlo limpio:
 * - la regla que usa (R1, R5b…), si el texto la nombra;
 * - la fórmula final, si el paso termina en «…: \(fórmula\).», que se muestra en su recuadro;
 * - el texto que explica la operación.
 */
export function splitStep(raw: string): StepParts {
  const rule = /\bR\d+[a-z]?\b/.exec(raw)?.[0] ?? null;
  const tail = /^([\s\S]*?)[:.]\s*\\\(((?:(?!\\\)|\\\()[\s\S])+)\\\)\s*\.?\s*$/.exec(raw.trim());
  if (!tail || !tail[1].trim()) return { text: raw, rule, formula: null };
  const formula = tail[2].replace(/^\s*\\displaystyle\s*/, '').trim();
  return { text: `${tail[1].trim()}.`, rule, formula };
}

export function renderStepItem(raw: string, inline: (md: string) => string): string {
  const { text, rule, formula } = splitStep(raw);
  return `<li class="paso"><div class="paso-head"><span class="paso-text">${inline(text)}</span>`
    + `${rule ? `<span class="paso-rule">Regla ${rule}</span>` : ''}</div>`
    + `${formula ? `<div class="paso-formula">${inline(`\\[${formula}\\]`)}</div>` : ''}</li>`;
}

/** Crea los reproductores (no se pueden poner como HTML: Angular quita los iframe). */
export function enhanceVideos(container: HTMLElement): void {
  container.querySelectorAll<HTMLElement>('.video-card').forEach(card => {
    const frame = card.querySelector<HTMLElement>('.video-frame');
    if (!frame || frame.childElementCount) return;
    let meta: { id: string; start: number; title: string };
    try { meta = JSON.parse(card.querySelector('.video-meta')?.textContent ?? '{}'); } catch { return; }
    if (!YOUTUBE_ID.test(meta.id ?? '')) return;
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${meta.id}?start=${meta.start | 0}&rel=0`;
    iframe.title = meta.title;
    iframe.loading = 'lazy';
    iframe.allow = 'accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.append(iframe);
  });
}

/** Muestra un paso a la vez, como en una pizarra. */
export function enhanceSteps(container: HTMLElement): void {
  container.querySelectorAll<HTMLElement>('.pasos-card').forEach(card => {
    if (card.querySelector('.pasos-controls')) return;
    const steps = Array.from(card.querySelectorAll<HTMLElement>('.paso'));
    let shown = 1;
    const controls = document.createElement('div');
    controls.className = 'pasos-controls';
    const counter = document.createElement('span');
    counter.className = 'pasos-count';
    const next = document.createElement('button');
    next.type = 'button'; next.className = 'pasos-next'; next.textContent = 'Siguiente paso';
    const all = document.createElement('button');
    all.type = 'button'; all.className = 'pasos-all'; all.textContent = 'Ver todos';
    const paint = () => {
      steps.forEach((s, i) => { s.hidden = i >= shown; });
      counter.textContent = `Paso ${shown} de ${steps.length}`;
      const done = shown >= steps.length;
      next.hidden = done; all.hidden = done;
      if (done) counter.textContent = `${steps.length} pasos`;
    };
    next.addEventListener('click', () => { shown = Math.min(shown + 1, steps.length); paint(); steps[shown - 1]?.focus?.(); });
    all.addEventListener('click', () => { shown = steps.length; paint(); });
    controls.append(counter, next, all);
    card.append(controls);
    paint();
  });
}
