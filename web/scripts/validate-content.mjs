#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractModuleTopics, getTrackEntries, stripFencedCode } from './sync-indices.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webDir = path.resolve(__dirname, '..');
const publicDir = path.join(webDir, 'public');
const contentDir = path.join(publicDir, 'content');

const errors = [];
const warnings = [];

// 1. Paridad entre tracks/*.track.ts y modulo-N.md
const trackEntries = getTrackEntries();
const expectedIndex = {};

for (const { courseId, ids } of trackEntries) {
  const courseContentDir = path.join(contentDir, courseId);
  if (!fs.existsSync(courseContentDir)) {
    errors.push(`Falta el directorio de contenido para el curso "${courseId}".`);
    continue;
  }
  const mdIds = fs.readdirSync(courseContentDir)
    .map(name => /^modulo-(\d+)\.md$/.exec(name))
    .filter(Boolean)
    .map(m => Number(m[1]))
    .sort((a, b) => a - b);

  for (const id of ids) {
    if (!mdIds.includes(id)) {
      errors.push(`Falta ${courseId}/modulo-${id}.md declarado en su track.`);
    }
  }
  for (const id of mdIds) {
    if (!ids.includes(id)) {
      errors.push(`Archivo huérfano ${courseId}/modulo-${id}.md no declarado en su track.`);
    }
  }

  expectedIndex[courseId] = {};
  for (const id of ids) {
    const mdPath = path.join(courseContentDir, `modulo-${id}.md`);
    if (fs.existsSync(mdPath)) {
      expectedIndex[courseId][String(id)] = extractModuleTopics(fs.readFileSync(mdPath, 'utf8'));
    }
  }
}

// 2. Enlaces de imágenes/figuras/archivos locales rotos, HTML crudo peligroso, rutas locales y fechas imposibles
const mdImgRe = /!\[[^\]]*\]\(([^)]+)\)|<(?:img|source|iframe)\b[^>]*src=["']([^"']+)["']/g;
const mdLinkRe = /(?<!!)\[[^\]]+\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;

for (const entry of fs.readdirSync(contentDir, { withFileTypes: true })) {
  if (!entry.isDirectory() || entry.name === 'figures' || entry.name === 'curriculum-stacks') continue;
  const dir = path.join(contentDir, entry.name);
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith('.md')) continue;
    const fullPath = path.join(dir, file);
    const raw = fs.readFileSync(fullPath, 'utf8');
    const prose = stripFencedCode(raw);
    const proseNoInlineCode = prose.replace(/`[^`\n]+`/g, '');

    for (const m of proseNoInlineCode.matchAll(mdImgRe)) {
      const ref = (m[1] ?? m[2] ?? '').split('#')[0].split('?')[0].trim();
      if (!ref || ref.startsWith('http://') || ref.startsWith('https://') || ref.startsWith('data:')) continue;
      const clean = ref.replace(/^\/+/, '');
      const candidates = [
        path.join(publicDir, clean),
        path.join(dir, clean),
        path.join(contentDir, clean),
      ];
      if (!candidates.some(p => fs.existsSync(p))) {
        errors.push(`Imagen rota en ${entry.name}/${file}: ${ref}`);
      }
    }

    for (const m of proseNoInlineCode.matchAll(mdLinkRe)) {
      const ref = (m[1] ?? '').split('#')[0].split('?')[0].trim();
      if (!ref || ref.startsWith('http://') || ref.startsWith('https://') || ref.startsWith('mailto:') || ref.startsWith('#')) continue;
      if (/^\/(?:curso\/|temario|catalogo)/.test(ref)) continue;
      const clean = ref.replace(/^\/+/, '');
      const candidates = [
        path.join(publicDir, clean),
        path.join(dir, clean),
        path.join(contentDir, clean),
      ];
      if (!candidates.some(p => fs.existsSync(p))) {
        errors.push(`Enlace local roto en ${entry.name}/${file}: ${ref}`);
      }
    }

    if (/<(?:script|iframe)\b/i.test(proseNoInlineCode)) {
      errors.push(`HTML crudo peligroso (<script>/<iframe>) sin comillas invertidas en ${entry.name}/${file}`);
    }

    if (/\/Users\/nicolasruiz\b|\/Volumes\//i.test(raw)) {
      errors.push(`Ruta personal filtrada en ${entry.name}/${file}`);
    }

    if (/verificado\s*\(2026-05-22\).*JDK 27|Verificación\s*\([^)]*JDK 27[^)]*2026-05-22/i.test(raw)) {
      errors.push(`Fecha de verificación inconsistente con JDK 27 en ${entry.name}/${file}`);
    }
    if (/(?:\*\*Nota de verificación|\bNota honesta:)/i.test(raw)) {
      warnings.push(`Nota interna de verificación pendiente en ${entry.name}/${file}`);
    }

    if (/Este tema es principalmente conceptual en esta versión/i.test(raw)) {
      errors.push(`Plantilla conceptual genérica prohibida en ${entry.name}/${file}`);
    }

    if (entry.name !== 'java' && /Experto<br\/>módulos 9–22/i.test(raw)) {
      errors.push(`Diagrama de hoja de ruta copiado de Java en ${entry.name}/${file}`);
    }

    const openDetails = (proseNoInlineCode.match(/<details\b/gi) || []).length;
    const closeDetails = (proseNoInlineCode.match(/<\/details>/gi) || []).length;
    if (openDetails !== closeDetails) {
      errors.push(`Etiquetas <details> desbalanceadas en ${entry.name}/${file}: apertura=${openDetails}, cierre=${closeDetails}`);
    }
  }
}

// 3. Paridad estricta de topic-index.json contra los temas reales del Markdown
const topicIndexPath = path.join(contentDir, 'topic-index.json');
const topicIndex = JSON.parse(fs.readFileSync(topicIndexPath, 'utf8'));

let expectedTotalTopics = 0;
for (const [courseId, modules] of Object.entries(expectedIndex)) {
  const actualModules = topicIndex[courseId];
  if (!actualModules) {
    errors.push(`Falta el curso "${courseId}" en topic-index.json.`);
    continue;
  }
  for (const [moduleId, expectedTopics] of Object.entries(modules)) {
    expectedTotalTopics += expectedTopics.length;
    const actualTopics = actualModules[moduleId];
    if (!actualTopics) {
      errors.push(`Falta ${courseId}/${moduleId} en topic-index.json.`);
      continue;
    }
    if (actualTopics.length !== expectedTopics.length) {
      errors.push(`Desfase de temas en topic-index.json (${courseId}/${moduleId}): índice=${actualTopics.length} vs MD=${expectedTopics.length}. Ejecuta npm run sync:indices.`);
      continue;
    }
    for (let i = 0; i < expectedTopics.length; i += 1) {
      if (actualTopics[i].fragment !== expectedTopics[i].fragment || actualTopics[i].title !== expectedTopics[i].title) {
        errors.push(`Desfase en ${courseId}/${moduleId} tema ${i + 1}: índice="${actualTopics[i].fragment}" vs MD="${expectedTopics[i].fragment}". Ejecuta npm run sync:indices.`);
        break;
      }
    }
  }
}

// 4. Paridad estricta de curriculum-catalog.json y curriculum-stacks/*.json
const catalogPath = path.join(contentDir, 'curriculum-catalog.json');
const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
if (catalog.summary?.currentTopics !== expectedTotalTopics || catalog.summary?.provisionalTopics !== expectedTotalTopics) {
  errors.push(`curriculum-catalog.json desincronizado: summary.currentTopics=${catalog.summary?.currentTopics} vs real=${expectedTotalTopics}. Ejecuta npm run sync:indices.`);
}
for (const stack of catalog.stacks ?? []) {
  const expectedCourseTotal = Object.values(expectedIndex[stack.id] ?? {}).reduce((n, list) => n + list.length, 0);
  if (stack.currentTopicCount !== expectedCourseTotal) {
    errors.push(`curriculum-catalog.json (${stack.id}) desincronizado: ${stack.currentTopicCount} vs ${expectedCourseTotal}.`);
  }
  const stackFile = path.join(publicDir, stack.asset);
  if (!fs.existsSync(stackFile)) {
    errors.push(`Falta el archivo del temario: ${stack.asset}`);
  }
}

console.log(`Validación completada: ${errors.length} errores, ${warnings.length} advertencias.`);
// 5. Métricas de calidad pedagógica (Cero a Máster)
let totalModules = 0;
let withLayers = 0;
let withGlossary = 0;
let withExercises = 0;
let withProblem = 0;
let withMental = 0;
let withTrap = 0;
let withVideo = 0;
let shortModules = 0;
let emptyLayers = 0;

for (const { courseId, ids } of trackEntries) {
  for (const id of ids) {
    const mdPath = path.join(contentDir, courseId, `modulo-${id}.md`);
    if (!fs.existsSync(mdPath)) continue;
    totalModules += 1;
    const raw = fs.readFileSync(mdPath, 'utf8');
    if (raw.split('\n').length < 120) {
      shortModules += 1;
      errors.push(`Módulo demasiado corto (<120 líneas) en ${courseId}/modulo-${id}.md`);
    }
    const hasLayers = /Capa 1/i.test(raw) && /Capa 2/i.test(raw);
    const hasGlossary = /Glosario del tema/i.test(raw);
    const hasExercises = /Ejercicio verificable/i.test(raw);
    const hasObjectives = /Objetivos/i.test(raw);
    const hasProblem = /Problema real|#### El problema/i.test(raw);
    const hasMental = /Modelo mental|En palabras sencillas/i.test(raw);
    const hasTrap = /Trampa com[uú]n|Error t[ií]pico/i.test(raw);
    if (hasLayers) withLayers += 1; else errors.push(`Faltan Capas 1/2 en ${courseId}/modulo-${id}.md`);
    if (hasGlossary) withGlossary += 1; else errors.push(`Falta Glosario del tema en ${courseId}/modulo-${id}.md`);
    if (hasExercises) withExercises += 1; else errors.push(`Falta Ejercicio verificable en ${courseId}/modulo-${id}.md`);
    if (!hasObjectives) errors.push(`Faltan Objetivos en ${courseId}/modulo-${id}.md`);
    if (hasProblem) withProblem += 1; else errors.push(`Falta Problema real / El problema en ${courseId}/modulo-${id}.md`);
    if (hasMental) withMental += 1; else errors.push(`Falta Modelo mental / En palabras sencillas en ${courseId}/modulo-${id}.md`);
    if (hasTrap) withTrap += 1; else errors.push(`Falta Trampa común / Error típico en ${courseId}/modulo-${id}.md`);
    if (/\[Video apoyo\s*\([^)]+\)\]/i.test(raw)) withVideo += 1;
    const capaRe = /<details[^>]*>\s*<summary>\s*<strong>\s*Capa\s+[12][^<]*<\/strong>\s*<\/summary>([\s\S]*?)<\/details>/gi;
    let m;
    let hasEmptyLayer = false;
    while ((m = capaRe.exec(raw)) !== null) {
      if (m[1].trim().length < 20) { hasEmptyLayer = true; break; }
    }
    if (hasEmptyLayer) {
      emptyLayers += 1;
      errors.push(`Capa 1/2 vacía en ${courseId}/modulo-${id}.md`);
    }
    const howSections = raw.split(/^#### C[ÓO]MO FUNCIONA/mi).slice(1);
    for (const sec of howSections) {
      const end = sec.search(/^#### |<\/details>/m);
      const proseOnly = (end >= 0 ? sec.slice(0, end) : sec).replace(/```mermaid[\s\S]*?```/g, '').trim();
      if (proseOnly.length < 40) {
        errors.push(`Sección "Cómo funciona" sin explicación didáctica (<40 chars fuera de Mermaid) en ${courseId}/modulo-${id}.md`);
        break;
      }
    }
  }
}
console.log(
  `Calidad pedagógica (${totalModules} módulos): Capas 1/2=${withLayers}, CapasVacias=${emptyLayers}, Glosario=${withGlossary}, Ejercicios=${withExercises}, ProblemaReal=${withProblem}, ModeloMental=${withMental}, Trampa=${withTrap}, VideoApoyo=${withVideo}, Cortos(<120L)=${shortModules}.`
);
if (warnings.length) {
  console.log(`Advertencias (primeras 10):`);
  for (const w of warnings.slice(0, 10)) console.log(`  [WARN] ${w}`);
}
if (errors.length) {
  console.error('Errores encontrados:');
  for (const e of errors.slice(0, 30)) console.error(`  [ERR] ${e}`);
  if (errors.length > 30) console.error(`  ... y ${errors.length - 30} errores más.`);
  process.exit(1);
}
