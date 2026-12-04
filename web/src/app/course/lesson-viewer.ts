import { CommonModule } from '@angular/common';
import { Component, ElementRef, HostListener, Injector, OnDestroy, afterNextRender, computed, effect, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BookOpen, Boxes, Check, CircleCheck, ChevronLeft, ChevronRight, Clock3, Code2, Copy, Database, Gauge, LockKeyhole, LucideAngularModule, ShieldCheck, Zap } from 'lucide-angular';
import { map } from 'rxjs';
import { Title } from '@angular/platform-browser';
import { findTrack } from '../course-data';
import { courseLevelLabel } from '../course-module.model';
import { ANATOMY_SLUG_CLASS_PREFIX, ContentService } from '../content.service';
import { ProgressService } from '../progress.service';
import { ThemeService } from '../theme.service';
import { TRACK_GUIDES } from '../track-guides';
import { projectFor } from '../learning-activities';
import { glossaryFor } from '../technical-glossary';
import { TopicIndexService, type IndexedTopic } from '../topic-index.service';
import { BookModeService } from './book-mode.service';
import { TopicTitle } from '../topic-title';

let mermaidInitialized = false;

/** La hoja de estilos de KaTeX (y sus fuentes) se copia a /katex en el build y
 * solo se carga cuando una lección tiene fórmulas, para no inflar el bundle inicial. */
function ensureKatexStylesheet(): void {
  if (document.getElementById('katex-stylesheet')) return;
  const link = document.createElement('link');
  link.id = 'katex-stylesheet';
  link.rel = 'stylesheet';
  link.href = new URL('katex/katex.min.css', document.baseURI).href;
  document.head.appendChild(link);
}


const TRACK_OFFICIAL_SOURCES: Record<string, { label: string; url: string }> = {
  foundations: { label: 'Currículo oficial de MDN', url: 'https://developer.mozilla.org/en-US/curriculum/' },
  javascript: { label: 'JavaScript en MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide' },
  node: { label: 'Documentación de Node.js', url: 'https://nodejs.org/en/learn' },
  angular: { label: 'Tutoriales de Angular', url: 'https://angular.dev/tutorials' },
  react: { label: 'Aprende React', url: 'https://react.dev/learn' },
  java: { label: 'Aprende Java', url: 'https://dev.java/learn/' },
  'spring-boot': { label: 'Guías de Spring', url: 'https://spring.io/guides' },
  'kotlin-multiplatform': { label: 'Kotlin Multiplatform', url: 'https://kotlinlang.org/docs/multiplatform/get-started.html' },
  android: { label: 'Android con Compose', url: 'https://developer.android.com/courses/android-basics-compose/course' },
  ios: { label: 'Tutoriales de Apple', url: 'https://developer.apple.com/tutorials/app-dev-training' },
  flutter: { label: 'Aprende Flutter', url: 'https://docs.flutter.dev/learn' },
  git: { label: 'Pro Git (git-scm.com)', url: 'https://git-scm.com/book/es/v2' },
  linux: { label: 'The Linux Command Line y documentación de Ubuntu', url: 'https://ubuntu.com/tutorials/command-line-for-beginners' },
  sql: { label: 'Documentación de PostgreSQL', url: 'https://www.postgresql.org/docs/current/tutorial.html' },
  arquitectura: { label: 'Microsoft Azure Architecture Center', url: 'https://learn.microsoft.com/es-es/azure/architecture/' },
  seguridad: { label: 'OWASP Top 10', url: 'https://owasp.org/www-project-top-ten/' },
  typescript: { label: 'Manual de TypeScript', url: 'https://www.typescriptlang.org/docs/handbook/intro.html' },
  kotlin: { label: 'Kotlin docs', url: 'https://kotlinlang.org/docs/getting-started.html' },
  docker: { label: 'Documentación de Docker', url: 'https://docs.docker.com/get-started/' },
  kubernetes: { label: 'Tutoriales de Kubernetes', url: 'https://kubernetes.io/docs/tutorials/' },
  cicd: { label: 'Documentación de GitHub Actions', url: 'https://docs.github.com/actions' },
  iac: { label: 'Tutoriales de Terraform', url: 'https://developer.hashicorp.com/terraform/tutorials' },
  observabilidad: { label: 'Documentación de OpenTelemetry', url: 'https://opentelemetry.io/docs/' },
  mensajeria: { label: 'Documentación de Apache Kafka', url: 'https://kafka.apache.org/documentation/' },
  microservicios: { label: 'Spring Cloud y Node.js', url: 'https://spring.io/projects/spring-cloud' },
  cloud: { label: 'Floci AWS oficial', url: 'https://floci.io/aws/' },
  'control-1': { label: 'Control Tutorials (Universidad de Michigan)', url: 'https://ctms.engin.umich.edu/CTMS/index.php?aux=Home' },
};

const CLOUD_MODULE_SOURCES: Record<number, { label: string; url: string }> = {
  2: { label: 'Amazon S3', url: 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html' },
  3: { label: 'Amazon SQS', url: 'https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html' },
  4: { label: 'Amazon DynamoDB', url: 'https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html' },
  5: { label: 'AWS Lambda', url: 'https://docs.aws.amazon.com/lambda/latest/dg/welcome.html' },
  6: { label: 'Amazon API Gateway', url: 'https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html' },
  7: { label: 'AWS IAM', url: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html' },
  10: { label: 'AWS Secrets Manager', url: 'https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html' },
  11: { label: 'Amazon EventBridge', url: 'https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html' },
  12: { label: 'Amazon CloudWatch', url: 'https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html' },
  13: { label: 'Amazon RDS', url: 'https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html' },
  14: { label: 'Amazon ECS', url: 'https://docs.aws.amazon.com/AmazonECS/latest/developerguide/Welcome.html' },
  15: { label: 'AWS CloudFormation', url: 'https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/Welcome.html' },
  16: { label: 'AWS Step Functions', url: 'https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html' },
  17: { label: 'Amazon Kinesis', url: 'https://docs.aws.amazon.com/streams/latest/dev/introduction.html' },
  18: { label: 'Amazon Cognito', url: 'https://docs.aws.amazon.com/cognito/latest/developerguide/what-is-amazon-cognito.html' },
  19: { label: 'Amazon Athena', url: 'https://docs.aws.amazon.com/athena/latest/ug/what-is.html' },
  20: { label: 'Amazon Bedrock', url: 'https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html' },
  21: { label: 'Amazon EC2', url: 'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html' },
  22: { label: 'Elastic Load Balancing', url: 'https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/what-is-load-balancing.html' },
  23: { label: 'Amazon ElastiCache', url: 'https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html' },
  24: { label: 'AWS CodeBuild', url: 'https://docs.aws.amazon.com/codebuild/latest/userguide/welcome.html' },
  25: { label: 'AWS Config', url: 'https://docs.aws.amazon.com/config/latest/developerguide/WhatIsConfig.html' },
  26: { label: 'Amazon Data Firehose', url: 'https://docs.aws.amazon.com/firehose/latest/dev/what-is-this-service.html' },
  27: { label: 'AWS AppSync', url: 'https://docs.aws.amazon.com/appsync/latest/devguide/what-is-appsync.html' },
  28: { label: 'Amazon Neptune', url: 'https://docs.aws.amazon.com/neptune/latest/userguide/intro.html' },
  29: { label: 'AWS Cost Explorer', url: 'https://docs.aws.amazon.com/cost-management/latest/userguide/ce-what-is.html' },
  30: { label: 'AWS Transfer Family', url: 'https://docs.aws.amazon.com/transfer/latest/userguide/what-is-aws-transfer-family.html' },
  34: { label: 'Floci AWS oficial', url: 'https://floci.io/aws/' },
};

const TOPIC_META = /\s+·\s+(?:Básico|Intermedio|Avanzado|Experto)\s+·\s+\d+(?:[–-]\d+)?\s*(?:min|h(?:\s+\d+\s*min)?)\s*$/i;
// El objetivo puede abrir el párrafo o seguir a los prerrequisitos dentro del
// mismo párrafo; en ambos casos empieza una oración después de un punto.
const TOPIC_OBJECTIVE = /(^|[.!?]\s+)(?:Al finalizar\s+(?:vas a|podrás)|Al terminar\s+podrás|Objetivo(?:\s+del\s+tema)?)\b/i;
// Variante escrita en futuro ("Al finalizar construirás…"). Se reconoce solo en
// el Paso 1, donde el primer párrafo es el objetivo por construcción.
const TOPIC_OBJECTIVE_FUTURE = /^Al finalizar\s+/i;

function slugSource(text: string): string {
  return text.replace(TOPIC_META, '');
}

function slugify(text: string, seen: Set<string>): string {
  const base = text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'seccion';
  let slug = base;
  let i = 2;
  while (seen.has(slug)) {
    slug = `${base}-${i}`;
    i += 1;
  }
  seen.add(slug);
  return slug;
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);
}

// Resaltado de sintaxis ligero, sin dependencias. Tokeniza una línea YA
// escapada en comentarios, cadenas, números, palabras clave y funciones, y las
// envuelve en <span class="tok-*">, cuyos colores define el tema en el SCSS.
// No es un parser completo: busca legibilidad, no exactitud de compilador.
const CODE_KEYWORDS = new Set([
  // comunes a varios lenguajes (JS/TS, Java, Kotlin, Swift, Dart, Python, Go, Rust…)
  'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'break',
  'continue', 'class', 'interface', 'enum', 'struct', 'extends', 'implements', 'import', 'export', 'from', 'as',
  'new', 'this', 'super', 'static', 'public', 'private', 'protected', 'final', 'abstract', 'void', 'int', 'long',
  'double', 'float', 'boolean', 'bool', 'char', 'string', 'String', 'true', 'false', 'null', 'nil', 'none', 'None',
  'True', 'False', 'async', 'await', 'yield', 'try', 'catch', 'finally', 'throw', 'throws', 'package', 'fun', 'val',
  'def', 'lambda', 'elif', 'in', 'is', 'not', 'and', 'or', 'func', 'type', 'struct', 'defer', 'go', 'map', 'range',
  'let', 'mut', 'impl', 'trait', 'pub', 'use', 'fn', 'match', 'self', 'override', 'open', 'data', 'when', 'suspend',
  'typealias', 'guard', 'where', 'extension', 'protocol', 'default', 'with', 'print', 'println',
]);

function highlightCodeLine(line: string): string {
  // Marcador temporal sin dígitos (para que el paso de "números" no lo toque)
  // y con delimitadores que no aparecen en el código escapado.
  const placeholders: string[] = [];
  const stash = (html: string): string => {
    placeholders.push(html);
    // Índice codificado en letras: 0→'a', 1→'b', … evita colisión con \d.
    const token = String(placeholders.length - 1).replace(/\d/g, d => String.fromCharCode(97 + Number(d)));
    return `\u0000${token}\u0000`;
  };
  let out = escapeHtml(line);

  // 1) Comentarios de línea (// … o # …), capturados enteros.
  out = out.replace(/(\/\/[^\n]*|#[^\n]*)/g, m => stash(`<span class="tok-comment">${m}</span>`));
  // 2) Cadenas: "...", '...', `...`. Las comillas ya vienen escapadas (&quot; / &#39;).
  out = out.replace(/(&quot;[^]*?&quot;|&#39;[^]*?&#39;|`[^`]*`)/g, m => stash(`<span class="tok-string">${m}</span>`));
  // 3) Números.
  out = out.replace(/\b(\d[\d_.]*)\b/g, m => stash(`<span class="tok-number">${m}</span>`));
  // 4) Palabras clave (antes que funciones: 'if (' es palabra clave, no función).
  out = out.replace(/\b([A-Za-z_]\w*)\b/g, m => CODE_KEYWORDS.has(m) ? stash(`<span class="tok-keyword">${m}</span>`) : m);
  // 5) Llamadas a función: identificador restante seguido de '('.
  out = out.replace(/\b([A-Za-z_]\w*)(\s*\()/g, (_m, name, paren) => `${stash(`<span class="tok-fn">${name}</span>`)}${paren}`);

  // Restaurar los marcadores (índice en letras → número).
  return out.replace(/\u0000([a-j]+)\u0000/g, (_m, token: string) => {
    const index = Number([...token].map(c => c.charCodeAt(0) - 97).join(''));
    return placeholders[index];
  });
}

type BookPageKind = 'front' | 'topic' | 'back';

/** Datos de una página-tema que ya existen en el Markdown: nada se inventa. */
interface BookTopicDetail {
  index: number;
  title: string;
  fragment: string;
  level: string;
  duration: string;
  objective: string;
  objectiveLabel: string;
  summary: string;
}

/**
 * Vista de lectura tipo libro: título, teoría y navegación simple al
 * capítulo/módulo anterior y siguiente. Las prácticas verificables ofrecen
 * feedback local, sin quizzes ni paneles de gamificación.
 */
@Component({
  selector: 'app-lesson-viewer',
  imports: [CommonModule, RouterLink, LucideAngularModule, TopicTitle],
  templateUrl: './lesson-viewer.html',
  styleUrls: ['./lesson-viewer.scss', './lesson-viewer.book.scss'],
  host: { '[class.book-reading-host]': 'bookActive()' },
})
export class LessonViewerComponent implements OnDestroy {
  readonly icons = { BookOpen, Boxes, Check, ChevronLeft, ChevronRight, CircleCheck, Clock3, Code2, Copy, Database, Gauge, LockKeyhole, ShieldCheck, Zap };

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly contentService = inject(ContentService);
  private readonly bookModeService = inject(BookModeService);
  readonly progressService = inject(ProgressService);
  readonly topicIndex = inject(TopicIndexService);
  readonly bookMode = this.bookModeService.enabled;

  readonly trackId = toSignal(
    this.route.parent!.paramMap.pipe(map(params => params.get('trackId') ?? '')),
    { initialValue: this.route.parent?.snapshot.paramMap.get('trackId') ?? '' },
  );
  readonly moduleId = toSignal(
    this.route.paramMap.pipe(map(params => Number(params.get('moduleId') ?? 0))),
    { initialValue: Number(this.route.snapshot.paramMap.get('moduleId') ?? 0) },
  );
  private readonly requestedFragment = toSignal(this.route.fragment, {
    initialValue: this.route.snapshot.fragment,
  });
  private readonly topicIndexParam = toSignal(
    this.route.paramMap.pipe(map(params => params.get('topicIndex'))),
    { initialValue: this.route.snapshot.paramMap.get('topicIndex') },
  );
  /** Página del modo libro: portada, tema-N o cierre. */
  private readonly pageParam = toSignal(
    this.route.queryParamMap.pipe(map(params => params.get('pagina'))),
    { initialValue: this.route.snapshot.queryParamMap.get('pagina') },
  );
  /** Índice 0-based cuando la URL es /curso/:trackId/:moduleId/tema/:n (n = 1-based). */
  readonly focusedTopicIndex = computed(() => {
    const raw = this.topicIndexParam();
    if (raw === null) return null;
    const index = Number(raw) - 1;
    return Number.isInteger(index) && index >= 0 ? index : null;
  });

  readonly track = computed(() => findTrack(this.trackId()));
  readonly module = computed(() => this.track()?.modules.find(m => m.id === this.moduleId()));
  readonly officialSource = computed(() => {
    if (this.trackId() === 'control-1' && this.moduleId() === 29) {
      return { label: 'MIT: circuitos y electrónica', url: 'https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/' };
    }
    return this.trackId() === 'cloud'
      ? (CLOUD_MODULE_SOURCES[this.moduleId()] ?? TRACK_OFFICIAL_SOURCES['cloud'])
      : TRACK_OFFICIAL_SOURCES[this.trackId()];
  });
  readonly courseGuide = computed(() => TRACK_GUIDES[this.trackId()]);
  readonly trackProject = computed(() => projectFor(this.trackId()));
  readonly projectStep = computed(() => {
    const project = this.trackProject();
    const track = this.track();
    if (!project || !track) return 0;
    return Math.min(project.milestones.length, Math.max(1, Math.ceil((this.moduleIndex() + 1) / Math.max(1, track.modules.length) * project.milestones.length)));
  });
  readonly projectProgress = computed(() => {
    const track = this.track();
    if (!track) return 0;
    const completed = track.modules.filter(module => this.progressService.isModuleComplete(this.trackId(), module.id)).length;
    return Math.round(completed / Math.max(1, track.modules.length) * 100);
  });
  readonly showTrackProject = computed(() => {
    const track = this.track();
    return Boolean(this.trackProject()) && this.moduleIndex() === (track?.modules.length ?? 0) - 1;
  });
  readonly moduleIndex = computed(() => this.track()?.modules.findIndex(m => m.id === this.moduleId()) ?? -1);
  readonly levelLabel = courseLevelLabel;
  readonly isCloudIntroduction = computed(() => this.trackId() === 'cloud' && this.moduleId() === 0);
  // Cifras comprobadas y citadas en README.md:34-57 (macOS, 2026-11-20).
  readonly flociMetrics = [
    { value: '4', label: 'Servicios locales', detail: 'AWS, Azure, GCP y panel' },
    { value: '4566', label: 'Puerto de AWS local', detail: 'Endpoint para CLI y SDK' },
    { value: '200', label: 'Health de AWS', detail: '/_floci/health en el Mac del proyecto' },
    { value: '15–45 s', label: 'Arranque de AWS', detail: 'Hasta responder el health' },
  ];
  readonly flociCapabilities = [
    { icon: Zap, title: 'Ciclo de trabajo inmediato', text: 'Levanta, prueba y destruye recursos dentro del mismo ciclo de edición, sin esperar una cuenta remota.' },
    { icon: LockKeyhole, title: 'Sin secretos cloud reales', text: 'Los clientes usan credenciales locales desechables. El estudiante aprende endpoints e IAM sin exponer una cuenta productiva.' },
    { icon: Boxes, title: 'Herramientas conocidas', text: 'AWS CLI, SDK, Terraform, OpenTofu y tests cambian el endpoint; no necesitas una API educativa diferente.' },
    { icon: ShieldCheck, title: 'Radio de impacto local', text: 'Un error afecta el contenedor de práctica. La validación final de seguridad y operación todavía debe ocurrir en nube real.' },
  ];
  readonly flociEngines = [
    { icon: Boxes, name: 'Lambda y ECS', detail: 'Ejecución en contenedores Docker reales' },
    { icon: Database, name: 'RDS', detail: 'PostgreSQL, MySQL y MariaDB reales' },
    { icon: Zap, name: 'MSK', detail: 'Kafka compatible mediante Redpanda' },
    { icon: Gauge, name: 'Athena', detail: 'Consultas SQL locales mediante DuckDB' },
  ];
  readonly previousModule = computed(() => {
    const track = this.track();
    const index = this.moduleIndex();
    return track && index > 0 ? track.modules[index - 1] : null;
  });
  readonly nextModule = computed(() => {
    const track = this.track();
    const index = this.moduleIndex();
    return track && index >= 0 && index < track.modules.length - 1 ? track.modules[index + 1] : null;
  });
  readonly chapterAnnouncement = computed(() => {
    const module = this.module();
    if (!module) return '';
    // Cursos como Microservicios ya numeran sus módulos en el título («Módulo 19 · Resiliencia»);
    // anteponer el número interno del archivo daría «Módulo 23: Módulo 19 · …».
    return /^(Módulo|Fase)\b/.test(module.title) ? module.title : `Módulo ${module.id}: ${module.title}`;
  });
  /** Resumen corto del capítulo para que el siguiente tema no quede escondido
   * al final del documento largo. El Markdown sigue siendo la fuente real. */
  readonly chapterTopics = computed(() => this.topicIndex.topics(this.trackId(), this.moduleId()));
  readonly focusedTopic = computed(() => {
    const index = this.focusedTopicIndex();
    return index === null ? null : (this.chapterTopics()[index] ?? null);
  });
  readonly currentTopicIndex = computed(() => {
    const focused = this.focusedTopicIndex();
    if (focused !== null) return focused;
    const fragment = this.requestedFragment();
    const topics = this.chapterTopics();
    const index = fragment ? topics.findIndex(topic => topic.fragment === fragment) : -1;
    return index >= 0 ? index : 0;
  });
  readonly completedTopicCount = computed(() => {
    const trackId = this.trackId();
    const moduleId = this.moduleId();
    return this.chapterTopics()
      .filter(topic => this.progressService.isTopicComplete(trackId, moduleId, topic.fragment))
      .length;
  });
  private static readonly PRACTICE_ANCHOR = 'practica-del-capitulo';

  readonly lessonHtml = signal<string | null>(null);
  readonly lessonLoading = signal(true);
  readonly lessonError = signal<string | null>(null);
  readonly diagramError = signal<string | null>(null);
  private readonly lessonContent = viewChild<ElementRef<HTMLElement>>('lessonContent');
  private readonly injector = inject(Injector);
  private readonly themeService = inject(ThemeService);
  private readonly titleService = inject(Title);

  readonly readingProgress = signal(0);
  /** Reduce la carga visual cuando el estudiante quiere leer un único tema. */
  readonly focusMode = signal(false);
  readonly copiedCode = signal<string | null>(null);
  private copyTimer: ReturnType<typeof setTimeout> | null = null;

  // Modo libro: portada + una página por tema + cierre. La vista enfocada
  // (/tema/:n) mantiene su propio recorrido y no se pagina.
  readonly bookReady = signal(false);
  readonly bookPageKind = signal<BookPageKind>('front');
  readonly bookTopicIndex = signal(0);
  readonly chapterTopicDetails = signal<BookTopicDetail[]>([]);
  readonly bookActive = computed(() => this.bookMode() && this.focusedTopicIndex() === null);
  readonly bookTopicCount = computed(() => this.bookReady() ? this.chapterTopicDetails().length : this.chapterTopics().length);
  readonly bookPageCount = computed(() => this.bookTopicCount() + 2);
  readonly bookPageTopic = computed(() => this.chapterTopicDetails()[this.bookTopicIndex()] ?? null);
  readonly bookPagePosition = computed(() => {
    const kind = this.bookPageKind();
    if (kind === 'front') return 0;
    if (kind === 'back') return Math.max(1, this.bookPageCount() - 1);
    return Math.min(Math.max(0, this.bookPageCount() - 2), this.bookTopicIndex() + 1);
  });
  readonly bookPageLabel = computed(() => {
    const kind = this.bookPageKind();
    if (kind === 'front') return 'Portada';
    if (kind === 'back') return 'Cierre del capítulo';
    const topic = this.bookPageTopic();
    return topic ? `Tema ${topic.index + 1} · ${topic.title}` : `Tema ${this.bookTopicIndex() + 1}`;
  });
  readonly bookPageValue = computed(() => {
    const kind = this.bookPageKind();
    if (kind === 'front') return 'portada';
    if (kind === 'back') return 'cierre';
    return `tema-${this.bookTopicIndex() + 1}`;
  });
  readonly bookHasPrevious = computed(() => this.bookPagePosition() > 0);
  readonly bookHasNext = computed(() => this.bookPagePosition() < this.bookPageCount() - 1);
  readonly bookAnnouncement = computed(() => this.bookActive()
    ? `Página ${this.bookPagePosition() + 1} de ${this.bookPageCount()}: ${this.bookPageLabel()}`
    : this.chapterAnnouncement());

  // La caja de lectura limita cada diagrama a 680×360 para no romper la columna
  // de texto; los diagramas anchos o altos se leen en este diálogo, a tamaño
  // natural y con desplazamiento, en vez de encogerse hasta ser ilegibles.
  readonly diagramDialogTitle = signal('');
  readonly diagramZoom = signal(1);
  readonly diagramZoomLabel = computed(() => `${Math.round(this.diagramZoom() * 100)} %`);
  private readonly diagramDialog = viewChild<ElementRef<HTMLDialogElement>>('diagramDialog');
  private readonly diagramDialogBody = viewChild<ElementRef<HTMLElement>>('diagramDialogBody');
  private expandedSvg: SVGSVGElement | null = null;
  private expandedPre: HTMLElement | null = null;
  private expandedSvgStyle: string | null = null;
  private diagramTrigger: HTMLElement | null = null;
  private previousBodyOverflow = '';
  private static readonly DIAGRAM_ZOOM_STEPS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5];
  private readonly updateReadingProgress = (): void => {
    if (this.bookActive() && this.bookReady()) {
      this.readingProgress.set(Math.round((this.bookPagePosition() + 1) / Math.max(1, this.bookPageCount()) * 100));
      return;
    }
    const article = this.lessonContent()?.nativeElement;
    if (!article) return;
    const rect = article.getBoundingClientRect();
    const total = Math.max(1, article.offsetHeight - window.innerHeight * .55);
    this.readingProgress.set(Math.max(0, Math.min(100, (-rect.top + 160) / total * 100)));
  };

  readonly isComplete = computed(() => this.progressService.isModuleComplete(this.trackId(), this.moduleId()));
  constructor() {
    effect(() => {
      const announcement = this.chapterAnnouncement();
      if (announcement) this.titleService.setTitle(`${announcement} · The Imperial Book`);
    });
    effect(() => {
      const trackId = this.trackId();
      const module = this.module();
      // El componente se reutiliza entre capítulos: sin esto la lectura del
      // siguiente empieza con el scroll del anterior.
      window.scrollTo({ top: 0, behavior: 'auto' });
      void this.loadLesson(trackId, module?.id);
    });

    // Diagramas Mermaid y verificación de laboratorios se aplican sobre el DOM ya
    // renderizado (no se puede enlazar Angular sobre HTML inyectado con [innerHTML]),
    // así que se espera al siguiente render tras cada cambio de lección.
    effect(() => {
      if (!this.lessonHtml()) return;
      afterNextRender(() => this.enhanceRenderedLesson(), { injector: this.injector });
    });

    effect(() => {
      const fragment = this.requestedFragment();
      if (!fragment || !this.lessonHtml()) return;
      afterNextRender(() => {
        const container = this.lessonContent()?.nativeElement;
        if (!container) return;
        if (this.bookActive() && this.bookReady()) {
          const page = this.pageForFragment(container, fragment);
          this.bookPageKind.set(page.kind);
          this.bookTopicIndex.set(page.topicIndex);
          this.applyBookPage(container);
          // Un enlace con ancla (buscador, enlaces externos) se convierte en la
          // página canónica del libro para que recargar conserve el destino.
          this.syncBookUrl(page.kind, page.topicIndex);
          return;
        }
        this.scrollToRequestedFragment(container, fragment);
      }, { injector: this.injector });
    });

    effect(() => {
      const index = this.focusedTopicIndex();
      if (index === null || !this.lessonHtml()) return;
      afterNextRender(() => {
        const container = this.lessonContent()?.nativeElement;
        if (container) this.applyTopicFocus(container);
      }, { injector: this.injector });
    });

    // El historial (atrás/adelante) y los enlaces con ?pagina= cambian la
    // página sin recargar la lección: la misma estructura ya paginada se
    // vuelve a mostrar, sin repetir Mermaid ni perder el scroll de lectura.
    effect(() => {
      const active = this.bookActive();
      const param = this.pageParam();
      const ready = this.bookReady();
      if (!this.lessonHtml() || !ready) return;
      afterNextRender(() => {
        const container = this.lessonContent()?.nativeElement;
        if (!container) return;
        if (!active) {
          if (this.bookWasActive) this.restoreChapterView(container);
          this.bookWasActive = false;
          return;
        }
        this.bookWasActive = true;
        const page = this.pageFromParam(param) ?? this.pageForUrl(container);
        this.bookPageKind.set(page.kind);
        this.bookTopicIndex.set(page.topicIndex);
        this.applyBookPage(container, true);
      }, { injector: this.injector });
    });
  }

  private bookWasActive = false;

  retryLesson(): void {
    const trackId = this.trackId();
    const module = this.module();
    void this.loadLesson(trackId, module?.id);
  }

  private lessonRequest = 0;

  private async loadLesson(trackId: string, moduleId: number | undefined): Promise<void> {
    const request = ++this.lessonRequest;
    this.closeDiagram();
    this.lessonHtml.set(null);
    this.lessonError.set(null);
    this.bookReady.set(false);
    this.chapterTopicDetails.set([]);
    this.bookPageKind.set('front');
    this.bookTopicIndex.set(0);
    this.lessonLoading.set(moduleId !== undefined);
    if (moduleId === undefined) return;
    try {
      const html = await this.contentService.loadLessonHtml(trackId, moduleId);
      if (request === this.lessonRequest) this.lessonHtml.set(html);
    } catch (error) {
      if (request === this.lessonRequest) {
        // Sin conexión, «Failed to fetch» no dice nada útil: la causa real es que
        // esta página aún no está guardada en el dispositivo.
        const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
        this.lessonError.set(offline
          ? 'Estás sin conexión y esta lección todavía no está guardada en este dispositivo. Cuando vuelvas a tener internet, usa «Guardar para leer sin conexión» en el índice del curso.'
          : `${error instanceof Error ? error.message : 'No pudimos cargar la lección.'} Comprueba la conexión y vuelve a intentarlo.`);
      }
    } finally {
      if (request === this.lessonRequest) this.lessonLoading.set(false);
    }
  }

  private async enhanceRenderedLesson(): Promise<void> {
    const container = this.lessonContent()?.nativeElement;
    if (!container) return;

    this.diagramError.set(null);
    const diagrams = container.querySelectorAll<HTMLElement>('pre.mermaid');
    if (diagrams.length) {
      const { default: mermaid } = await import('mermaid');
      if (!this.lessonContent()?.nativeElement.isConnected) return;
      this.prepareMermaidDiagrams(container);
      if (!mermaidInitialized) {
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          fontFamily: '"Fira Sans", "Helvetica Neue", Arial, sans-serif',
          flowchart: { htmlLabels: true, curve: 'basis', padding: 10, nodeSpacing: 28, rankSpacing: 34 },
          sequence: { diagramMarginX: 24, diagramMarginY: 18, actorMargin: 48 },
          theme: 'base',
          themeVariables: {
            // Diagramas a tinta, como los del libro: cajas blancas con trazo
            // oscuro, flechas finas y el rojo solo como acento secundario.
            primaryColor: this.themeService.isDark() ? '#192940' : '#ffffff',
            primaryTextColor: this.themeService.isDark() ? '#e6edf8' : '#17253b',
            primaryBorderColor: this.themeService.isDark() ? '#b5c3d8' : '#17253b',
            lineColor: this.themeService.isDark() ? '#b5c3d8' : '#52627a',
            secondaryColor: this.themeService.isDark() ? '#1f3655' : '#e9f0ff',
            tertiaryColor: this.themeService.isDark() ? '#121f32' : '#edf2f8',
            fontSize: '12px',
          },
        });
        mermaidInitialized = true;
      }
      try {
        await mermaid.run({ nodes: Array.from(diagrams) });
        if (container.querySelector('[transform*="NaN"], [transform*="undefined"]')) {
          throw new Error('Un diagrama produjo coordenadas no válidas.');
        }
      } catch (error) {
        const detail = error instanceof Error
          ? error.message
          : typeof error === 'string'
            ? error
            : typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string'
              ? error.message
              : String(error);
        this.diagramError.set(`No se pudo renderizar un diagrama: ${detail}`);
      }
      this.attachDiagramZoom(container);
      this.animateFlowDiagrams(container);
    }

    await this.renderMath(container);
    this.prepareAnatomyFigures(container);
    this.prepareAnimatedFigures(container);
    this.prepareArchifyVisuals(container);
    this.enhanceEducationalContent(container);
    const hasPractice = this.markChapterPractice(container);
    this.applyTopicFocus(container);
    this.enhanceVerifiableExercises(container);
    this.enhanceTemplateBlocks(container);
    this.addTopicNavigation(Array.from(container.querySelectorAll<HTMLHeadingElement>('h3.topic-heading')), hasPractice);
    this.numberBookExhibits(container);
    this.refreshBookStructure(container);
    this.applyInitialBookPage(container);
    const fragment = this.requestedFragment();
    if (fragment && !this.bookActive()) this.scrollToRequestedFragment(container, fragment);
    window.removeEventListener('scroll', this.updateReadingProgress);
    window.addEventListener('scroll', this.updateReadingProgress, { passive: true });
    this.updateReadingProgress();
  }

  /** Renderiza las fórmulas TeX marcadas por content.service.ts. KaTeX se carga
   * solo cuando la lección tiene fórmulas; si una expresión falla, se muestra el
   * TeX original en rojo (throwOnError: false) en lugar de romper la lección. */
  private async renderMath(container: HTMLElement): Promise<void> {
    const nodes = Array.from(container.querySelectorAll<HTMLElement>('.math:not(.math-rendered)'));
    if (!nodes.length) return;
    ensureKatexStylesheet();
    const { default: katex } = await import('katex');
    for (const node of nodes) {
      const tex = node.textContent ?? '';
      katex.render(tex, node, {
        displayMode: node.classList.contains('math-display'),
        throwOnError: false,
        strict: false,
        output: 'htmlAndMathml',
      });
      node.classList.add('math-rendered');
    }
  }

  private prepareMermaidDiagrams(container: HTMLElement): void {
    container.querySelectorAll<HTMLElement>('pre.mermaid').forEach((diagram, index) => {
      if (diagram.parentElement?.classList.contains('visual-diagram')) return;
      let previous: Element | null = diagram.previousElementSibling;
      while (previous && previous.tagName !== 'H3' && previous.tagName !== 'H2') previous = previous.previousElementSibling;
      const context = diagram.closest('.topic-card')?.querySelector('.topic-heading')?.textContent?.trim()
        ?? previous?.textContent?.trim()
        ?? `Diagrama ${index + 1}`;
      const figure = document.createElement('figure');
      figure.className = 'visual-diagram';
      figure.setAttribute('aria-label', `Diagrama técnico: ${context}`);
      const caption = document.createElement('figcaption');
      caption.innerHTML = `<span aria-hidden="true">◇</span><div><small>Diagrama</small><strong>${escapeHtml(context.replace(/^Tema\s+\d+\s*:\s*/i, ''))}</strong></div>`;
      diagram.parentNode?.insertBefore(figure, diagram);
      figure.append(caption, diagram);
      diagram.setAttribute('role', 'img');
      diagram.setAttribute('aria-label', `Relaciones y flujo de ${context}`);
      diagram.tabIndex = 0;
    });
  }

  private attachDiagramZoom(container: HTMLElement): void {
    container.querySelectorAll<HTMLElement>('.visual-diagram').forEach(figure => {
      if (figure.querySelector('.diagram-zoom-open') || !figure.querySelector('svg')) return;
      const title = figure.querySelector('figcaption strong')?.textContent?.trim() || 'Diagrama';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'diagram-zoom-open';
      button.textContent = 'Ampliar';
      button.setAttribute('aria-label', `Ampliar el diagrama: ${title}`);
      button.addEventListener('click', () => this.openDiagram(figure, title, button));
      (figure.querySelector('figcaption') ?? figure).append(button);
      const pre = figure.querySelector<HTMLElement>('pre.mermaid');
      if (pre) {
        pre.style.cursor = 'zoom-in';
        pre.setAttribute('aria-label', `${pre.getAttribute('aria-label') ?? 'Diagrama'}. Pulsa Enter para ampliarlo.`);
        pre.addEventListener('click', () => this.openDiagram(figure, title, button));
        pre.addEventListener('keydown', event => {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          event.preventDefault();
          this.openDiagram(figure, title, button);
        });
      }
    });
  }

  /**
   * Flechas animadas (técnica de Dashmotion, https://github.com/csthink/dashmotion):
   * en diagramas de flujo y de estados, el trazo discontinuo avanza en el sentido
   * de la ejecución y un punto recorre cada conexión como una petición en vuelo.
   * Con «reducir movimiento» activo no se anima nada y queda el diagrama estático.
   */
  private animateFlowDiagrams(container: HTMLElement): void {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const svgNs = 'http://www.w3.org/2000/svg';
    container.querySelectorAll<HTMLElement>('.visual-diagram').forEach((figure, figureIndex) => {
      const svg = figure.querySelector<SVGSVGElement>('pre.mermaid svg');
      if (!svg || svg.dataset['flowAnimated'] === 'true') return;
      const edges = Array.from(svg.querySelectorAll<SVGPathElement>('path.flowchart-link, g.edgePaths path, path.transition'))
        .filter((edge, index, all) => all.indexOf(edge) === index);
      if (!edges.length) return;
      svg.dataset['flowAnimated'] = 'true';
      svg.classList.add('flow-animated');
      edges.forEach((edge, edgeIndex) => {
        edge.classList.add('flow-edge');
        const length = typeof edge.getTotalLength === 'function' ? edge.getTotalLength() : 0;
        if (!length || !edge.parentNode) return;
        if (!edge.id) edge.id = `flow-edge-${figureIndex}-${edgeIndex}`;
        const dot = document.createElementNS(svgNs, 'circle');
        dot.setAttribute('r', '3');
        dot.setAttribute('class', 'flow-dot');
        const motion = document.createElementNS(svgNs, 'animateMotion');
        motion.setAttribute('dur', `${Math.min(4, Math.max(1.4, length / 70)).toFixed(2)}s`);
        motion.setAttribute('begin', `${((edgeIndex % 6) * 0.25).toFixed(2)}s`);
        motion.setAttribute('repeatCount', 'indefinite');
        const path = document.createElementNS(svgNs, 'mpath');
        path.setAttribute('href', `#${edge.id}`);
        motion.append(path);
        dot.append(motion);
        edge.parentNode.insertBefore(dot, edge.nextSibling);
      });
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'diagram-motion-toggle';
      const sync = (paused: boolean) => {
        toggle.textContent = paused ? 'Animar' : 'Pausar';
        toggle.setAttribute('aria-pressed', String(paused));
        toggle.setAttribute('aria-label', paused ? 'Reanudar la animación del diagrama' : 'Pausar la animación del diagrama');
      };
      sync(false);
      toggle.addEventListener('click', event => {
        event.stopPropagation();
        const paused = !svg.classList.contains('flow-paused');
        svg.classList.toggle('flow-paused', paused);
        if (paused) svg.pauseAnimations?.(); else svg.unpauseAnimations?.();
        sync(paused);
      });
      const zoom = figure.querySelector('.diagram-zoom-open');
      (zoom?.parentElement ?? figure.querySelector('figcaption') ?? figure).insertBefore(toggle, zoom ?? null);
    });
  }

  private openDiagram(figure: HTMLElement, title: string, trigger: HTMLElement): void {
    const svg = figure.querySelector<SVGSVGElement>('pre.mermaid svg');
    const dialog = this.diagramDialog()?.nativeElement;
    const body = this.diagramDialogBody()?.nativeElement;
    if (!svg || !dialog || !body) return;
    this.expandedSvg = svg;
    this.expandedPre = svg.parentElement;
    this.expandedSvgStyle = svg.getAttribute('style');
    this.diagramTrigger = trigger;
    this.diagramDialogTitle.set(title);
    this.diagramZoom.set(1);
    body.replaceChildren(svg);
    this.applyDiagramZoom();
    this.previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
  }

  closeDiagram(): void {
    const dialog = this.diagramDialog()?.nativeElement;
    if (dialog?.open) dialog.close();
  }

  closeDiagramFromBackdrop(event: MouseEvent): void {
    if (event.target === this.diagramDialog()?.nativeElement) this.closeDiagram();
  }

  stepDiagramZoom(direction: number): void {
    const steps = LessonViewerComponent.DIAGRAM_ZOOM_STEPS;
    const current = this.diagramZoom();
    const found = steps.findIndex(step => Math.abs(step - current) < 0.01);
    const index = found < 0 ? steps.indexOf(1) : found;
    const next = steps[Math.max(0, Math.min(steps.length - 1, index + direction))];
    this.diagramZoom.set(next);
    this.applyDiagramZoom();
  }

  private applyDiagramZoom(): void {
    const svg = this.expandedSvg;
    if (!svg) return;
    const naturalWidth = svg.viewBox.baseVal.width || svg.getBoundingClientRect().width;
    svg.style.width = `${Math.round(naturalWidth * this.diagramZoom())}px`;
    svg.style.maxWidth = 'none';
    svg.style.height = 'auto';
  }

  /** Devuelve el SVG a su figura original cuando el diálogo se cierra o el lector navega. */
  restoreDiagram(): void {
    const svg = this.expandedSvg;
    if (svg) {
      if (this.expandedSvgStyle === null) svg.removeAttribute('style');
      else svg.setAttribute('style', this.expandedSvgStyle);
      if (this.expandedPre?.isConnected) this.expandedPre.appendChild(svg);
    }
    this.expandedSvg = null;
    this.expandedPre = null;
    this.expandedSvgStyle = null;
    document.body.style.overflow = this.previousBodyOverflow;
    this.diagramZoom.set(1);
    const trigger = this.diagramTrigger;
    this.diagramTrigger = null;
    trigger?.focus();
  }

  // Un <div class="anatomy-figure" data-figure="..."> es un marcador que dejó
  // content.service.ts (ver ANATOMY_BLOCK): acá, no en el Markdown, se crea el
  // <iframe> real vía DOM API. [innerHTML] sanitiza <iframe>/<script>, así que
  // inyectarlo aquí (fuera del binding) es lo que permite que la figura
  // interactiva (skill Anatomy) conserve su JS en vivo, en vez de quedar
  // reducida a una imagen estática.
  /**
   * Figuras animadas (SVG en bucle hechos con animdiagram,
   * https://github.com/praveenvijayan/animdiagram): cada una tiene variante
   * oscura (`x.svg`) y clara (`x-light.svg`); se elige según el tema activo.
   */
  private prepareAnimatedFigures(container: HTMLElement): void {
    const light = !this.themeService.isDark();
    container.querySelectorAll<HTMLImageElement>('img[src*="figures/animados/"]').forEach(img => {
      img.classList.add('animated-figure');
      img.loading = 'lazy';
      const src = img.getAttribute('src') ?? '';
      if (light && !src.endsWith('-light.svg')) img.setAttribute('src', src.replace(/\.svg$/, '-light.svg'));
    });
  }

  private prepareAnatomyFigures(container: HTMLElement): void {
    container.querySelectorAll<HTMLElement>('.anatomy-figure').forEach(marker => {
      if (marker.childElementCount > 0) return;
      const slugClass = Array.from(marker.classList).find(cls => cls.startsWith(ANATOMY_SLUG_CLASS_PREFIX));
      const slug = slugClass ? slugClass.slice(ANATOMY_SLUG_CLASS_PREFIX.length) : '';
      if (!slug) return;
      const theme = this.themeService.isDark() ? '' : '-light';
      const iframe = document.createElement('iframe');
      iframe.src = `content/figures/${slug}/figure${theme}.html`;
      iframe.className = 'anatomy-figure-frame';
      iframe.loading = 'lazy';
      iframe.title = `Figura interactiva: ${slug.replace(/-/g, ' ')}`;
      iframe.setAttribute('sandbox', 'allow-scripts');
      iframe.setAttribute('scrolling', 'no');
      marker.replaceChildren(iframe);
    });
  }

  private prepareArchifyVisuals(container: HTMLElement): void {
    container.querySelectorAll<HTMLAnchorElement>('a[href]').forEach(link => {
      const paragraph = link.closest('p');
      if (!paragraph || paragraph.querySelectorAll('a').length !== 1) return;

      const visualUrl = new URL(link.href);
      if (visualUrl.origin !== window.location.origin
        || !/^\/visuals\/temas\/[a-z0-9-]+\/[a-z0-9-]+\.html$/i.test(visualUrl.pathname)) return;

      const title = link.textContent?.trim();
      if (!title) return;

      const figure = document.createElement('figure');
      figure.className = 'archify-visual';
      figure.setAttribute('aria-label', `Diagrama interactivo: ${title}`);

      const caption = document.createElement('figcaption');
      const icon = document.createElement('span');
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = '◇';
      const heading = document.createElement('div');
      const label = document.createElement('small');
      label.textContent = 'Diagrama interactivo';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      const strong = document.createElement('strong');
      strong.textContent = title;
      link.replaceChildren(strong);
      heading.append(label, link);
      caption.append(icon, heading);

      const frame = document.createElement('iframe');
      visualUrl.searchParams.set('embed', '1');
      frame.src = visualUrl.toString();
      frame.className = 'archify-visual-frame';
      frame.loading = 'lazy';
      frame.title = `Diagrama interactivo: ${title}`;
      frame.setAttribute('sandbox', 'allow-scripts');

      figure.append(caption, frame);
      paragraph.replaceWith(figure);
    });
  }

  /** Una ficha (specs/018) abre siempre por su punto 1: eso la distingue de una sección suelta. */
  private isFichaHeading(heading: HTMLHeadingElement): boolean {
    let siguiente = heading.nextElementSibling;
    while (siguiente) {
      const etiqueta = siguiente.tagName;
      if (etiqueta === 'H2' || etiqueta === 'H3') return false;
      if (etiqueta === 'H4') {
        return /^1\.\s*UBICACI[OÓ]N\b/i.test(siguiente.textContent?.trim() ?? '');
      }
      siguiente = siguiente.nextElementSibling;
    }
    return false;
  }

  private enhanceEducationalContent(container: HTMLElement): void {
    this.groupLessonSections(container);
    this.addSectionGuides(container);
    this.enhanceEditorialLayers(container);

    // Numeración "§ capítulo.tema" (como un libro de texto real) en vez del
    // prefijo "Tema N:" suelto — el número se calcula, no se escribe a mano
    // en el Markdown, así que no depende de que cada archivo lo lleve bien.
    const chapterNumber = this.module()?.id ?? 0;
    let temaIndex = 0;
    const topicSlugSeen = new Set<string>();
    container.querySelectorAll<HTMLHeadingElement>('h3').forEach(heading => {
      const text = heading.textContent?.trim() ?? '';
      // Dos formatos de tema conviven en la academia: el encabezado con prefijo
      // «Tema N:» y la ficha (specs/018), que se reconoce por su primer punto.
      if (!text.startsWith('Tema ') && !this.isFichaHeading(heading)) return;
      heading.classList.add('topic-heading');
      temaIndex += 1;
      // El id se calcula sobre el TÍTULO CRUDO (con "Tema N:"), igual que
      // scripts/build_web_topic_index.py genera el fragment del índice. Así el
      // ancla del encabezado coincide con el fragment del menú lateral y el
      // click en un tema sí hace scroll hasta él. Debe asignarse ANTES de quitar
      // el prefijo "Tema N:", porque después ese texto ya no está disponible.
      // El sufijo · Nivel · Duración se excluye para conservar el fragmento.
      if (!heading.id) heading.id = slugify(slugSource(text), topicSlugSeen);
      const title = text.replace(/^Tema\s+\d+\s*:\s*/i, '');
      heading.innerHTML = `<span class="section-number">§ ${chapterNumber}.${temaIndex}</span>${escapeHtml(title)}`;
    });

    container.querySelectorAll('p').forEach(paragraph => {
      const strong = paragraph.querySelector(':scope > strong:first-child');
      const label = strong?.textContent?.trim() ?? '';
      if (label.startsWith('Definición')) paragraph.classList.add('definition-callout');
      if (label.startsWith('Analogía:')) paragraph.classList.add('learning-callout', 'analogy-callout');
      if (label.startsWith('¿Por qué es importante?')) paragraph.classList.add('learning-callout', 'importance-callout');
      if (label.startsWith('Casos de uso reales:')) paragraph.classList.add('learning-callout', 'cases-callout');
      if (label.startsWith('Conceptos clave:')) this.renderKeyTerms(paragraph, label);
      // Convención "libro de texto": términos clave y referencias cruzadas ("Ver
      // Tema 3.4") viven en el margen, igual que en Stewart Calculus o Halliday.
      if (label.startsWith('Margen:')) paragraph.classList.add('margin-note');
    });

    container.querySelectorAll<HTMLElement>('pre:not(.mermaid)').forEach((pre, index) => {
      if (pre.parentElement?.classList.contains('code-example')) return;
      const code = pre.querySelector('code');
      const languageClass = Array.from(code?.classList ?? []).find(name => name.startsWith('language-'));
      const language = languageClass?.replace('language-', '') || 'código';
      const isTerminal = /^(bash|sh|shell|console|powershell|zsh)$/i.test(language);
      const previous = pre.previousElementSibling;
      const previousText = previous?.matches('p, li') ? previous.textContent?.trim() ?? '' : '';
      const path = previousText.match(/(?:[\w.-]+\/)+(?:[\w.-]+\.[a-z0-9]+|[\w.-]+)/i)?.[0];
      const languageLabels: Record<string, string> = {
        bash: 'Terminal', sh: 'Terminal', shell: 'Terminal', console: 'Terminal', powershell: 'PowerShell', zsh: 'Terminal',
        js: 'JavaScript', javascript: 'JavaScript', ts: 'TypeScript', typescript: 'TypeScript', jsx: 'React JSX', tsx: 'React TSX',
        java: 'Java', kotlin: 'Kotlin', swift: 'Swift', dart: 'Dart', python: 'Python', py: 'Python', json: 'JSON', yaml: 'YAML', yml: 'YAML',
        html: 'HTML', css: 'CSS', scss: 'SCSS', sql: 'SQL', hcl: 'Terraform HCL', go: 'Go', rust: 'Rust', xml: 'XML',
      };
      const languageLabel = languageLabels[language.toLowerCase()] ?? language;
      // Una sola etiqueta: si no hay ruta de archivo, el lenguaje ya es el
      // título del bloque y repetirlo ("Terminal · Terminal") solo agrega ruido.
      const label = path ?? languageLabel;
      const showLanguage = Boolean(path) && languageLabel.toLowerCase() !== label.toLowerCase();
      const wrapper = document.createElement('div');
      wrapper.className = 'code-example';
      wrapper.dataset['language'] = language.toLowerCase();
      // En pantallas estrechas el listado se ajusta desde el principio: un
      // renglón de 80 caracteres no cabe en 330 px y desplazarlo en horizontal
      // esconde justo lo que se está explicando.
      const wrapped = window.matchMedia?.('(max-width: 720px)').matches ?? false;
      if (wrapped) wrapper.classList.add('wrap-lines');
      wrapper.innerHTML = `<div class="code-example-bar"><span class="code-example-label">${escapeHtml(label)}</span>${showLanguage ? `<span class="code-example-language">${escapeHtml(languageLabel)}</span>` : ''}<button type="button" data-wrap-code aria-pressed="${wrapped}" aria-label="Ajustar líneas de ${escapeHtml(label)}">${wrapped ? 'Sin ajuste' : 'Ajustar'}</button><button type="button" data-copy-code="${index}" aria-label="Copiar ${escapeHtml(label)}">Copiar</button></div>`;
      pre.parentNode?.insertBefore(wrapper, pre);
      wrapper.appendChild(pre);
      // Guardar el código original ANTES de decorar: decorateCodeLines añade
      // números de línea por tema, y queremos copiar solo el código.
      pre.dataset['rawCode'] = code?.textContent ?? '';
      this.decorateCodeLines(pre);
      pre.setAttribute('tabindex', '0');
      pre.setAttribute('aria-label', `${isTerminal ? 'Comandos' : 'Código'} en ${languageLabel}: ${label}`);
    });

    this.buildSessionCards(container);
    this.collapseProjectDeepDives(container);
    this.groupTopics(container);
    this.numberSubsections(container, chapterNumber);
    this.enhanceTextbookBlocks(container);
    this.annotateTechnicalTerms(container);
  }

  /**
   * Numeración impresa de las subsecciones (Aprende/Practica/Aplica) sin tocar
   * el Markdown: capítulo, tema y orden alimentan los contadores CSS. Los
   * encabezados que ya traen su número ("Paso 1 · …") se dejan como están.
   */
  private numberSubsections(container: HTMLElement, chapter: number): void {
    container.querySelectorAll<HTMLElement>('.topic-card').forEach((card, index) => {
      card.style.setProperty('--chapter', String(chapter));
      card.style.setProperty('--topic', String(index + 1));
      let subsection = 0;
      card.querySelectorAll<HTMLHeadingElement>(':scope > .topic-body > h4').forEach(heading => {
        if (/^Paso\s+\d+/i.test(heading.textContent?.trim() ?? '')) return;
        subsection += 1;
        heading.classList.add('book-subsection');
        heading.style.setProperty('--subsection-label', JSON.stringify(`${chapter}.${index + 1}.${subsection}`));
      });
    });
  }

  private decorateCodeLines(pre: HTMLElement): void {
    const code = pre.querySelector<HTMLElement>('code');
    if (!code || code.dataset['lineDecorated'] === 'true') return;
    const raw = code.textContent ?? '';
    code.dataset['lineDecorated'] = 'true';
    // El resaltado por palabras clave solo aplica a lenguajes de programación.
    // En terminal, JSON, YAML, texto plano, etc. colorear "keywords" confunde,
    // así que ahí solo escapamos.
    const language = (pre.parentElement?.dataset['language'] ?? '').toLowerCase();
    const highlight = !/^(bash|sh|shell|console|powershell|zsh|text|txt|plaintext|json|yaml|yml|código|codigo|diff|log|mermaid|anatomy)$/.test(language);
    const render = (line: string): string => (highlight ? highlightCodeLine(line) : escapeHtml(line)) || ' ';
    code.innerHTML = raw.split('\n').map((line, index) =>
      `<span class="code-line"><span class="code-line-number" aria-hidden="true">${index + 1}</span><span class="code-line-text">${render(line)}</span></span>`
    ).join('');
  }

  /**
   * Los "Paso N · Título" de un Tema dejan de ser encabezados sueltos y se
   * agrupan en una única ficha de sesión (checklist compacto), en vez de una
   * escalera de círculos numerados intercalada en la lectura. Solo agrupa si
   * hay 2+ pasos consecutivos tras el contenido de apertura del Tema.
   */
  private buildSessionCards(container: HTMLElement): void {
    container.querySelectorAll<HTMLHeadingElement>('h3.topic-heading').forEach(heading => {
      type Step = { number: string; label: string; headingEl: Element; bodyNodes: Element[] };
      const steps: Step[] = [];
      // El tema puede abrir con objetivo, conceptos clave, un diagrama o una
      // subsección propia ("Cómo leer @id, @default...") antes del Paso 1: ese
      // contenido se lee antes de la ficha y no pertenece a un paso, así que la
      // ficha se inserta después de él, no tras el encabezado.
      let insertAfter: Element = heading;
      let node: Element | null = heading.nextElementSibling;
      while (node && !['H2', 'H3'].includes(node.tagName)) {
        if (node.tagName === 'H4' && /^Paso\s+\d+/i.test(node.textContent?.trim() ?? '')) break;
        insertAfter = node;
        node = node.nextElementSibling;
      }
      while (node && node.tagName === 'H4') {
        const match = node.textContent?.trim().match(/^Paso\s+(\d+)\s*(?:·|-|:)?\s*(.*)$/i);
        const bodyNodes: Element[] = [];
        let sibling: Element | null = node.nextElementSibling;
        while (sibling && sibling.tagName !== 'H4' && !['H2', 'H3'].includes(sibling.tagName)) {
          bodyNodes.push(sibling);
          sibling = sibling.nextElementSibling;
        }
        if (match) {
          const [, number, label] = match;
          steps.push({ number, label, headingEl: node, bodyNodes });
        } else if (steps.length) {
          // Sección intermedia del tema ("Profundización · Diseño", notas de
          // arquitectura): se lee dentro del paso anterior en vez de cortar la
          // ficha y dejar los pasos siguientes como encabezados sueltos.
          steps[steps.length - 1].bodyNodes.push(node, ...bodyNodes);
        } else {
          break;
        }
        node = sibling;
      }
      if (steps.length < 2) return;

      const card = document.createElement('div');
      card.className = 'session-card';
      const head = document.createElement('div');
      head.className = 'session-card-head';
      head.innerHTML = `<span>Ficha de la sesión</span><small>${steps.length} pasos</small>`;
      const list = document.createElement('ol');
      list.className = 'session-steps';
      steps.forEach(step => {
        const li = document.createElement('li');
        // data-step permite que la hoja de estilos dibuje el icono de línea de
        // cada paso (objetivo, problema, solución, código...), como las
        // secciones con icono del libro de patrones.
        li.dataset['step'] = step.number;
        const stepHead = document.createElement('div');
        stepHead.className = 'step-head';
        stepHead.innerHTML = `<i class="step-icon" aria-hidden="true"></i><b>${step.number.padStart(2, '0')}</b><em>${escapeHtml(step.label || `Paso ${step.number}`)}</em>`;
        const body = document.createElement('div');
        body.className = 'step-body';
        step.bodyNodes.forEach(bodyNode => body.appendChild(bodyNode));
        li.append(stepHead, body);
        list.appendChild(li);
      });
      card.append(head, list);
      insertAfter.insertAdjacentElement('afterend', card);
      steps.forEach(step => step.headingEl.remove());
    });
  }

  /**
   * "Profundización · Diseño: ..." es lectura complementaria sobre el proyecto
   * integrador. Se conserva íntegra, pero plegada al cierre del tema: el
   * recorrido principal (objetivo → teoría → demostración → práctica) no queda
   * interrumpido por un bloque largo que se repite en cada tema.
   */
  private collapseProjectDeepDives(container: HTMLElement): void {
    container.querySelectorAll<HTMLHeadingElement>('h4').forEach(heading => {
      const text = heading.textContent?.trim() ?? '';
      if (!/^Profundización\b/i.test(text) || heading.closest('.project-deep-dive')) return;
      const title = text.replace(/^Profundización\s*(?:·|:|-)?\s*(?:Diseño\s*(?:·|:|-)?\s*)?/i, '').trim() || 'Proyecto integrador';
      const details = document.createElement('details');
      details.className = 'project-deep-dive';
      const summary = document.createElement('summary');
      summary.innerHTML = `<span>Conexión con el proyecto integrador</span><strong>${escapeHtml(title)}</strong>`;
      const body = document.createElement('div');
      body.className = 'project-deep-dive-body';
      const nextSibling: Element | null = heading.nextElementSibling;
      heading.parentNode?.insertBefore(details, heading);
      details.appendChild(summary);
      // El título ya vive en el summary; conservarlo dentro duplicaría el rótulo.
      heading.remove();
      let node: Element | null = nextSibling;
      while (node && !(node instanceof HTMLHeadingElement && ['H2', 'H3', 'H4'].includes(node.tagName))) {
        const next: Element | null = node.nextElementSibling;
        body.appendChild(node);
        node = next;
      }
      details.appendChild(body);
    });
  }

  /**
   * "Conceptos clave: A, B, C" deja de ser una línea corrida con borde y pasa
   * a una caja de glosario reconocible, con un chip por término — el mismo
   * lenguaje visual que un recuadro de "términos clave" al inicio de una
   * sección de libro de texto (OpenStax, Halliday), en vez de texto corrido
   * fácil de saltarse al leer.
   */
  /**
   * Plantilla académica única (docs/PLANTILLA_CURSO.md): convierte el Markdown
   * del tema en las piezas del libro de texto sin escribir HTML a mano.
   * - Ficha de término: párrafo con solo el término en negrita + lista cuyo
   *   primer punto es «Definición técnica:» → tarjeta con técnico y sencillo
   *   lado a lado y el resto (comparación, ejemplo, error típico) debajo.
   * - Recuadros: cita que empieza por «Error común.», «Buena práctica.»,
   *   «Prevenir errores.», «Rendimiento.» o «Ingeniería de software.».
   * - Bloques: «Objetivos», «El problema», «Glosario del tema», «Resumen» y
   *   «En el trabajo» reciben su estilo de libro.
   * Solo se mueven nodos ya renderizados; no se interpreta texto como HTML.
   */
  private enhanceTemplateBlocks(container: HTMLElement): void {
    container.querySelectorAll<HTMLParagraphElement>('p').forEach(paragraph => {
      const strong = paragraph.querySelector(':scope > strong:only-child');
      const list = paragraph.nextElementSibling;
      if (!strong || paragraph.textContent?.trim() !== strong.textContent?.trim()) return;
      if (!(list instanceof HTMLUListElement)) return;
      const items = Array.from(list.children).filter((li): li is HTMLLIElement => li instanceof HTMLLIElement);
      const label = (li: HTMLLIElement) => li.querySelector(':scope > strong:first-child')?.textContent?.trim().replace(/:$/, '') ?? '';
      if (!items.length || label(items[0]) !== 'Definición técnica') return;

      const card = document.createElement('div');
      card.className = 'term-card';
      const name = document.createElement('div');
      name.className = 'term-card-name';
      name.append(...Array.from(strong.childNodes));
      card.append(name);

      const pair = document.createElement('div');
      pair.className = 'term-card-pair';
      const extra = document.createElement('div');
      extra.className = 'term-card-extra';
      items.forEach(item => {
        const key = label(item);
        item.querySelector(':scope > strong:first-child')?.remove();
        const body = document.createElement('p');
        body.append(...Array.from(item.childNodes));
        if (body.firstChild?.nodeType === Node.TEXT_NODE) {
          const text = (body.firstChild.textContent ?? '').replace(/^\s+/, '');
          body.firstChild.textContent = text.charAt(0).toUpperCase() + text.slice(1);
        }
        if (key === 'Definición técnica' || key === 'En palabras sencillas') {
          const col = document.createElement('div');
          col.className = key === 'Definición técnica' ? 'term-card-col term-card-tech' : 'term-card-col term-card-plain';
          const small = document.createElement('small');
          small.textContent = key;
          col.append(small, body);
          pair.append(col);
        } else {
          const row = document.createElement('div');
          const b = document.createElement('b');
          b.textContent = `${key}: `;
          body.prepend(b);
          row.append(body);
          extra.append(row);
        }
      });
      card.append(pair);
      if (extra.childElementCount) card.append(extra);
      list.remove();
      paragraph.replaceWith(card);
    });

    const callouts: Record<string, string> = {
      'Error común.': 'error', 'Buena práctica.': 'good', 'Prevenir errores.': 'prevent',
      'Rendimiento.': 'performance', 'Ingeniería de software.': 'engineering',
    };
    container.querySelectorAll<HTMLQuoteElement>('blockquote').forEach(quote => {
      const strong = quote.querySelector(':scope > p:first-child > strong:first-child');
      const key = strong?.textContent?.trim() ?? '';
      const kind = callouts[key];
      if (!kind || !strong) return;
      quote.classList.add('callout', `callout-${kind}`);
      const head = document.createElement('div');
      head.className = 'callout-label';
      head.textContent = key.replace(/\.$/, '');
      strong.remove();
      const first = quote.querySelector(':scope > p:first-child');
      if (first?.firstChild?.nodeType === Node.TEXT_NODE) first.firstChild.textContent = (first.firstChild.textContent ?? '').replace(/^\s+/, '');
      quote.prepend(head);
    });

    const blocks: Record<string, string> = {
      'Objetivos': 'block-objectives', 'El problema': 'block-problem', 'Glosario del tema': 'block-glossary',
      'Resumen': 'block-summary', 'En el trabajo': 'block-work',
    };
    container.querySelectorAll<HTMLHeadingElement>('h4').forEach(heading => {
      const cls = blocks[heading.textContent?.trim() ?? ''];
      if (!cls) return;
      heading.classList.add('block-heading', cls);
      if (cls !== 'block-summary') return;
      const box = document.createElement('div');
      box.className = 'summary-box';
      heading.before(box);
      box.append(heading);
      let next = box.nextElementSibling;
      while (next && !/^H[1-4]$/.test(next.tagName) && next.tagName !== 'DETAILS') {
        const move = next;
        next = next.nextElementSibling;
        box.append(move);
      }
    });
  }

  private renderKeyTerms(paragraph: HTMLElement, label: string): void {
    const rest = paragraph.textContent?.slice(label.length).replace(/^:/, '').trim() ?? '';
    const terms = rest.split(/,(?![^(]*\))/).map(term => term.trim()).filter(Boolean);
    if (!terms.length) {
      paragraph.classList.add('key-terms');
      return;
    }
    const box = document.createElement('div');
    box.className = 'key-terms';
    box.innerHTML = `<div class="key-terms-heading">Términos de esta sección</div><div class="key-terms-chips">${terms.map(term => `<span class="term-chip">${escapeHtml(term)}</span>`).join('')}</div>`;
    paragraph.replaceWith(box);
  }

  /**
   * "Checkpoint N.N" (Halliday/Resnick) intercala una pregunta conceptual corta
   * directamente en el cuerpo del texto, con la respuesta oculta hasta pedirla —
   * igual que las respuestas al final del libro. "Problema resuelto N.N" (Stewart)
   * exige una sección **Razonamiento:** explícita con los pasos, no solo el
   * resultado numérico.
   */
  private enhanceTextbookBlocks(container: HTMLElement): void {
    this.wrapLabeledBlocks(container, /^Checkpoint\s+[\d.]+/i, 'checkpoint', section => this.decorateCheckpoint(section));
    this.wrapLabeledBlocks(container, /^Problema resuelto\s+[\d.]+/i, 'sample-problem', section => this.decorateSampleProblem(section));
  }

  private enhanceEditorialLayers(container: HTMLElement): void {
    container.querySelectorAll('details').forEach(details => {
      const summary = details.querySelector('summary');
      const text = summary?.textContent?.trim().toLowerCase() ?? '';
      if (text.includes('capa 1') && text.includes('lectura')) {
        details.classList.add('editorial-layer', 'editorial-layer-reading');
        details.open = true;
      } else if (text.includes('capa 2') && text.includes('construcción') || text.includes('construccion')) {
        details.classList.add('editorial-layer', 'editorial-layer-build');
        details.open = false;
      }
    });
    container.querySelectorAll('.editorial-layer-reading h4, .editorial-layer-build h4').forEach(h => {
      const el = h as HTMLElement;
      const t = el.textContent?.trim() ?? '';
      if (t.startsWith('►')) el.classList.add('editorial-marker');
    });
  }

  private wrapLabeledBlocks(container: HTMLElement, pattern: RegExp, className: string, decorate: (section: HTMLElement) => void): void {
    const headings = Array.from(container.querySelectorAll<HTMLHeadingElement>('h4')).filter(heading => pattern.test(heading.textContent?.trim() ?? ''));
    headings.forEach(heading => {
      if (heading.closest(`.${className}`)) return;
      const section = document.createElement('section');
      section.className = className;
      heading.parentNode?.insertBefore(section, heading);
      let node: Node | null = heading;
      while (node && (node === heading || !(node instanceof HTMLHeadingElement && ['H2', 'H3', 'H4'].includes(node.tagName)))) {
        const next: Node | null = node.nextSibling;
        section.appendChild(node);
        node = next;
      }
      decorate(section);
    });
  }

  private decorateCheckpoint(section: HTMLElement): void {
    const answer = Array.from(section.querySelectorAll('p')).find(p => /^Respuesta:/i.test(p.textContent?.trim() ?? ''));
    if (!answer) return;
    answer.classList.add('checkpoint-answer');
    answer.hidden = true;
    const reveal = document.createElement('button');
    reveal.type = 'button';
    reveal.className = 'checkpoint-reveal';
    reveal.dataset['revealAnswer'] = '';
    reveal.textContent = 'Mostrar respuesta';
    answer.insertAdjacentElement('beforebegin', reveal);
  }

  private decorateSampleProblem(section: HTMLElement): void {
    // No inventamos un razonamiento si el autor no lo escribió: sin el párrafo
    // **Razonamiento:** explícito, el bloque se muestra sin ese realce, en vez
    // de simular una explicación que no existe en el Markdown.
    const nodes = Array.from(section.childNodes);
    const reasoningStart = nodes.findIndex(node => node instanceof HTMLParagraphElement && /^Razonamiento:/i.test(node.textContent?.trim() ?? ''));
    if (reasoningStart === -1) return;
    const answerIndex = nodes.findIndex((node, index) => index > reasoningStart && node instanceof HTMLParagraphElement && /^Respuesta:/i.test(node.textContent?.trim() ?? ''));
    const end = answerIndex === -1 ? nodes.length : answerIndex;
    const wrap = document.createElement('div');
    wrap.className = 'sample-problem-reasoning';
    section.insertBefore(wrap, nodes[reasoningStart]);
    for (let i = reasoningStart; i < end; i += 1) {
      if (nodes[i].parentNode) wrap.appendChild(nodes[i]);
    }
    if (answerIndex !== -1) (nodes[answerIndex] as HTMLElement).classList.add('sample-problem-answer');
  }

  private enhanceVerifiableExercises(container: HTMLElement): void {
    const headings = Array.from(container.querySelectorAll<HTMLHeadingElement>('h4'))
      .filter(heading => /^Ejercicio verificable\s+\d+/i.test(heading.textContent?.trim() ?? ''));
    headings.forEach((heading, index) => {
      if (heading.closest('.verifiable-exercise')) return;
      const answerParagraph = this.findExerciseAnswer(heading);
      const answerText = answerParagraph?.textContent?.replace(/^Respuesta esperada:\s*/i, '').trim();
      if (!answerParagraph || !answerText) return;

      const exerciseId = heading.id || `ejercicio-${index + 1}`;
      heading.id = exerciseId;
      const card = document.createElement('section');
      card.className = 'verifiable-exercise';
      card.dataset['exerciseId'] = exerciseId;
      card.dataset['answers'] = answerText;
      heading.parentNode?.insertBefore(card, heading);
      let node: Node | null = heading;
      while (node && (node === heading || !(node instanceof HTMLHeadingElement && ['H2', 'H3', 'H4'].includes(node.tagName)))) {
        const next: Node | null = node.nextSibling;
        card.appendChild(node);
        node = next;
      }
      answerParagraph.hidden = true;
      const completed = this.progressService.isExerciseComplete(this.trackId(), this.moduleId(), exerciseId);
      const controls = document.createElement('div');
      controls.className = 'exercise-controls';
      controls.innerHTML = `
        <label for="answer-${escapeHtml(exerciseId)}">Tu respuesta</label>
        <div><input id="answer-${escapeHtml(exerciseId)}" type="text" autocomplete="off" spellcheck="false" ${completed ? 'disabled' : ''}><button type="button" data-verify-exercise ${completed ? 'disabled' : ''}>${completed ? 'Completado' : 'Verificar'}</button></div>
        <p class="exercise-feedback ${completed ? 'correct' : ''}" role="status" aria-live="polite">${completed ? 'Correcto. Esta práctica ya quedó guardada.' : 'Escribe la salida o concepto solicitado y compruébalo.'}</p>`;
      card.appendChild(controls);
    });
  }

  private findExerciseAnswer(heading: HTMLHeadingElement): HTMLParagraphElement | null {
    let node = heading.nextElementSibling;
    while (node && !/^H[234]$/.test(node.tagName)) {
      if (node instanceof HTMLParagraphElement && /^Respuesta esperada:/i.test(node.textContent?.trim() ?? '')) return node;
      node = node.nextElementSibling;
    }
    return null;
  }

  private normalizeExerciseAnswer(value: string): string {
    return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase().replace(/["'`]/g, '').replace(/\s+/g, ' ').trim();
  }

  private addSectionGuides(container: HTMLElement): void {
    const lab = container.querySelector<HTMLElement>('.section-laboratorio-practico');
    if (lab && !lab.querySelector('.target-demo')) {
      const target = document.createElement('aside');
      target.className = 'target-demo';
      target.innerHTML = `<small>Resultado que debes poder demostrar</small><strong>${escapeHtml(this.module()?.deliverable ?? 'Un incremento funcional, probado y reproducible.')}</strong>`;
      lab.querySelector(':scope > h2')?.insertAdjacentElement('afterend', target);
    }
  }

  private groupLessonSections(container: HTMLElement): void {
    const headings = Array.from(container.querySelectorAll<HTMLHeadingElement>(':scope > h2'));
    headings.forEach(heading => {
      if (heading.parentElement?.classList.contains('lesson-section')) return;
      const section = document.createElement('section');
      const title = heading.textContent?.trim() ?? '';
      section.className = `lesson-section section-${slugify(title, new Set())}`;
      heading.parentNode?.insertBefore(section, heading);
      let node: Node | null = heading;
      while (node && (node === heading || !(node instanceof HTMLHeadingElement && node.tagName === 'H2'))) {
        const next: Node | null = node.nextSibling;
        section.appendChild(node);
        node = next;
      }
    });
  }

  private groupTopics(container: HTMLElement): void {
    const headings = Array.from(container.querySelectorAll<HTMLHeadingElement>('h3.topic-heading'));
    headings.forEach((heading, index) => {
      if (heading.parentElement?.classList.contains('topic-card')) return;
      const card = document.createElement('section');
      card.className = 'topic-card';
      card.dataset['topicIndex'] = String(index);
      heading.parentNode?.insertBefore(card, heading);
      let node: Node | null = heading;
      while (node && (node === heading || !(node instanceof HTMLHeadingElement && ['H2', 'H3'].includes(node.tagName)))) {
        const next: Node | null = node.nextSibling;
        card.appendChild(node);
        node = next;
      }
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'topic-toggle';
      toggle.dataset['topicToggle'] = String(index);
      toggle.setAttribute('aria-expanded', String(index === 0));
      toggle.innerHTML = `<span>${index === 0 ? 'Ocultar tema' : 'Abrir tema'}</span><span aria-hidden="true">⌄</span>`;
      heading.appendChild(toggle);
      const body = document.createElement('div');
      body.className = 'topic-body';
      let bodyNode = heading.nextSibling;
      while (bodyNode) {
        const next = bodyNode.nextSibling;
        body.appendChild(bodyNode);
        bodyNode = next;
      }
      card.classList.toggle('expanded', index === 0);
      card.appendChild(body);
      this.addTopicTroubleshooting(body);
      this.addTopicFocusLink(body, index);
    });
  }

  /** Enlace permanente al tema como página propia; solo visible al abrir el tema. */
  private addTopicFocusLink(container: HTMLElement, index: number): void {
    const link = document.createElement('a');
    link.className = 'topic-focus-link';
    link.href = `/curso/${encodeURIComponent(this.trackId())}/${this.moduleId()}/tema/${index + 1}`;
    link.dataset['topicFocus'] = String(index + 1);
    link.textContent = 'Ver solo este tema';
    container.appendChild(link);
  }

  /** Deja expandido solo el tema pedido por la URL y lo trae a la vista. */
  private applyTopicFocus(container: HTMLElement): void {
    const index = this.focusedTopicIndex();
    if (index === null) return;
    const cards = Array.from(container.querySelectorAll<HTMLElement>('.topic-card'));
    const card = cards[index];
    if (!card) return;
    cards.forEach((item, position) => {
      const expanded = position === index;
      item.classList.toggle('expanded', expanded);
      const toggle = item.querySelector<HTMLButtonElement>('[data-topic-toggle]');
      toggle?.setAttribute('aria-expanded', String(expanded));
      const label = toggle?.querySelector('span');
      if (label) label.textContent = expanded ? 'Ocultar tema' : 'Abrir tema';
    });
    requestAnimationFrame(() => card.scrollIntoView({ behavior: this.scrollBehavior(), block: 'start' }));
  }

  toggleBookMode(): void {
    const enabled = !this.bookMode();
    this.bookModeService.setEnabled(enabled);
    const container = this.lessonContent()?.nativeElement;
    if (!container) return;
    if (enabled) {
      if (!this.bookReady()) this.refreshBookStructure(container);
      this.applyInitialBookPage(container);
    } else {
      this.restoreChapterView(container);
    }
  }

  openTopicPage(index: number): void {
    this.setBookPage('topic', index);
  }

  previousBookPage(): void {
    this.goToBookPosition(this.bookPagePosition() - 1);
  }

  nextBookPage(): void {
    this.goToBookPosition(this.bookPagePosition() + 1);
  }

  selectBookPage(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    if (value === 'portada') this.setBookPage('front');
    else if (value === 'cierre') this.setBookPage('back');
    else {
      const index = Number(value.replace('tema-', '')) - 1;
      if (Number.isInteger(index) && index >= 0) this.setBookPage('topic', index);
    }
  }

  private setBookPage(kind: BookPageKind, topicIndex = 0, updateUrl = true): void {
    const index = kind === 'topic'
      ? Math.min(Math.max(0, topicIndex), Math.max(0, this.bookTopicCount() - 1))
      : 0;
    this.bookPageKind.set(kind);
    this.bookTopicIndex.set(index);
    const container = this.lessonContent()?.nativeElement;
    if (container) this.applyBookPage(container);
    this.updateReadingProgress();
    if (updateUrl) this.syncBookUrl(kind, index);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  private goToBookPosition(position: number): void {
    if (position <= 0) this.setBookPage('front');
    else if (position >= this.bookPageCount() - 1) this.setBookPage('back');
    else this.setBookPage('topic', position - 1);
  }

  private syncBookUrl(kind: BookPageKind, topicIndex: number): void {
    const pagina = kind === 'front' ? 'portada' : kind === 'back' ? 'cierre' : `tema-${topicIndex + 1}`;
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { pagina },
      queryParamsHandling: 'merge',
      replaceUrl: true,
      // La página reemplaza al ancla de un tema: el número de página es ahora
      // la dirección canónica de lectura.
      fragment: undefined,
    });
  }

  private applyInitialBookPage(container: HTMLElement): void {
    if (!this.bookActive()) {
      this.restoreChapterView(container);
      return;
    }
    const page = this.pageForUrl(container);
    this.bookPageKind.set(page.kind);
    this.bookTopicIndex.set(page.topicIndex);
    this.applyBookPage(container, true);
  }

  private pageFromParam(param: string | null): { kind: BookPageKind; topicIndex: number } | null {
    if (!param) return null;
    const topic = param.match(/^tema-(\d+)$/);
    if (topic) return { kind: 'topic', topicIndex: Math.max(0, Number(topic[1]) - 1) };
    if (param === 'cierre') return { kind: 'back', topicIndex: 0 };
    if (param === 'portada') return { kind: 'front', topicIndex: 0 };
    return null;
  }

  private pageForUrl(container: HTMLElement): { kind: BookPageKind; topicIndex: number } {
    const fragment = this.requestedFragment();
    return this.pageFromParam(this.pageParam())
      ?? (fragment ? this.pageForFragment(container, fragment) : { kind: 'front' as const, topicIndex: 0 });
  }

  private pageForFragment(container: HTMLElement, fragment: string): { kind: BookPageKind; topicIndex: number } {
    const target = container.querySelector<HTMLElement>(`#${CSS.escape(fragment)}`);
    const block = target?.closest<HTMLElement>('[data-book-page]');
    if (block) {
      const kind = block.dataset['bookPage'];
      const index = Number(block.dataset['bookTopic'] ?? 0);
      if (kind === 'topic') return { kind: 'topic', topicIndex: Number.isInteger(index) ? index : 0 };
      if (kind === 'back') return { kind: 'back', topicIndex: 0 };
      if (kind === 'front') return { kind: 'front', topicIndex: 0 };
    }
    const index = this.chapterTopicDetails().findIndex(detail => detail.fragment === fragment);
    return index >= 0 ? { kind: 'topic', topicIndex: index } : { kind: 'front', topicIndex: 0 };
  }

  /**
   * Clasifica el capítulo ya enriquecido en bloques de página. Se hace sobre
   * el DOM —después de agrupar temas y secciones— porque el Markdown no
   * distingue portada, tema y cierre: esa estructura la produce el lector.
   */
  private refreshBookStructure(container: HTMLElement): void {
    const cards = Array.from(container.querySelectorAll<HTMLElement>('.topic-card'));
    const topics = this.chapterTopics();
    this.chapterTopicDetails.set(cards.map((card, index) => {
      const source = topics[index];
      const heading = card.querySelector<HTMLElement>(':scope > .topic-heading');
      const headingText = heading?.textContent ?? '';
      const meta = headingText.match(TOPIC_META)?.[0]?.replace(/^\s*·\s*/, '').trim() ?? '';
      const [level = '', duration = ''] = meta.split(/\s*·\s*/);
      this.decorateTopicSteps(card);
      const objective = this.captureTopicObjective(card);
      return {
        index,
        title: source?.title ?? this.topicTitle(heading ?? card),
        fragment: source?.fragment ?? heading?.id ?? '',
        level,
        duration,
        objective: objective?.text ?? '',
        objectiveLabel: objective?.label ?? '',
        // El formato Aprende/Practica/Aplica no tiene Paso 7; el objetivo ya
        // escrito es el texto del autor que describe el resultado del tema.
        summary: this.captureTopicSummary(card) || objective?.text || '',
      };
    }));

    let seenTopic = false;
    const mark = (element: Element, kind: BookPageKind, topicIndex?: number): void => {
      const block = element as HTMLElement;
      block.dataset['bookPage'] = kind;
      if (topicIndex === undefined) delete block.dataset['bookTopic'];
      else block.dataset['bookTopic'] = String(topicIndex);
      block.classList.remove('book-page-hidden');
      block.removeAttribute('inert');
      block.removeAttribute('aria-hidden');
    };

    Array.from(container.children).forEach(child => {
      const directCard = cards.indexOf(child as HTMLElement);
      if (directCard >= 0) {
        seenTopic = true;
        mark(child, 'topic', directCard);
        return;
      }
      if (child.matches('.lesson-section')) {
        const innerCards = Array.from(child.querySelectorAll<HTMLElement>(':scope > .topic-card'));
        if (!innerCards.length) {
          mark(child, seenTopic ? 'back' : 'front');
          return;
        }
        let passedTopics = false;
        Array.from(child.children).forEach(grand => {
          const index = cards.indexOf(grand as HTMLElement);
          if (index >= 0) {
            passedTopics = true;
            seenTopic = true;
            mark(grand, 'topic', index);
            return;
          }
          mark(grand, passedTopics ? 'back' : 'front');
        });
        return;
      }
      mark(child, seenTopic ? 'back' : 'front');
    });

    this.bookReady.set(cards.length > 0);
  }

  private applyBookPage(container: HTMLElement, scroll = false): void {
    const active = this.bookActive();
    container.classList.toggle('book-paged', active);
    const kind = this.bookPageKind();
    const topicIndex = this.bookTopicIndex();
    container.querySelectorAll<HTMLElement>('[data-book-page]').forEach(block => {
      const visible = !active
        || (block.dataset['bookPage'] === kind
          && (kind !== 'topic' || Number(block.dataset['bookTopic']) === topicIndex));
      block.classList.toggle('book-page-hidden', !visible);
      block.toggleAttribute('inert', !visible);
      if (visible) block.removeAttribute('aria-hidden');
      else block.setAttribute('aria-hidden', 'true');
    });
    const cards = Array.from(container.querySelectorAll<HTMLElement>('.topic-card'));
    cards.forEach((card, index) => {
      const expanded = !active ? card.classList.contains('expanded') : index === topicIndex;
      card.classList.toggle('expanded', expanded);
      const toggle = card.querySelector<HTMLButtonElement>('[data-topic-toggle]');
      toggle?.setAttribute('aria-expanded', String(expanded));
      const label = toggle?.querySelector('span');
      if (label) label.textContent = expanded ? 'Ocultar tema' : 'Abrir tema';
    });
    if (scroll) window.scrollTo({ top: 0, behavior: 'auto' });
  }

  private restoreChapterView(container: HTMLElement): void {
    container.classList.remove('book-paged');
    container.querySelectorAll<HTMLElement>('[data-book-page]').forEach(block => {
      block.classList.remove('book-page-hidden');
      block.removeAttribute('inert');
      block.removeAttribute('aria-hidden');
    });
    const cards = Array.from(container.querySelectorAll<HTMLElement>('.topic-card'));
    // En la ruta de un tema, restaurar no puede reabrir el primero: el foco
    // del autor manda sobre el orden por defecto del capítulo.
    const target = this.focusedTopicIndex() ?? 0;
    cards.forEach((card, index) => {
      const expanded = index === target;
      card.classList.toggle('expanded', expanded);
      const toggle = card.querySelector<HTMLButtonElement>('[data-topic-toggle]');
      toggle?.setAttribute('aria-expanded', String(expanded));
      const label = toggle?.querySelector('span');
      if (label) label.textContent = expanded ? 'Ocultar tema' : 'Abrir tema';
    });
  }

  /**
   * Numeración editorial "Figura N.M" / "Listado N.M" sobre lo que ya existe:
   * diagramas y bloques de código. No crea figuras ni códigos nuevos.
   */
  private numberBookExhibits(container: HTMLElement): void {
    const chapter = this.module()?.id ?? 0;
    let figureCount = 0;
    container.querySelectorAll<HTMLElement>('figure').forEach(figure => {
      const label = figure.querySelector<HTMLElement>('figcaption small');
      if (!label || label.dataset['numbered'] === 'true') return;
      figureCount += 1;
      label.dataset['numbered'] = 'true';
      label.textContent = `Figura ${chapter}.${figureCount} · ${label.textContent?.trim() ?? 'Diagrama'}`;
    });
    let listingCount = 0;
    container.querySelectorAll<HTMLElement>('.code-example-bar').forEach(bar => {
      if (bar.querySelector('.code-example-number')) return;
      const label = bar.querySelector<HTMLElement>('.code-example-label');
      if (!label) return;
      listingCount += 1;
      const number = document.createElement('span');
      number.className = 'code-example-number';
      number.textContent = `Listado ${chapter}.${listingCount}`;
      bar.insertBefore(number, label);
    });
  }

  private decorateTopicSteps(card: HTMLElement): void {
    const steps = Array.from(card.querySelectorAll<HTMLElement>('.session-steps > li'));
    steps.forEach(step => {
      const label = step.querySelector('.step-head em')?.textContent?.trim() ?? '';
      if (/cierre|aplica/i.test(label)) step.classList.add('step-closing');
    });
  }

  /** Objetivo ya escrito por el autor en el Paso 1 (o en "Al terminar podrás"). */
  private captureTopicObjective(card: HTMLElement): { label: string; text: string } | null {
    const stepParagraphs = Array.from(card.querySelectorAll<HTMLParagraphElement>(
      '.session-steps li[data-step="1"] .step-body p',
    ));
    const bodyParagraphs = Array.from(card.querySelectorAll<HTMLParagraphElement>('.topic-body > p'));
    const candidates = [...stepParagraphs, ...bodyParagraphs];
    let source: HTMLParagraphElement | undefined;
    let leadIndex = 0;
    let label = 'Al terminar podrás';
    for (const paragraph of candidates) {
      const match = TOPIC_OBJECTIVE.exec(paragraph.textContent ?? '');
      if (match) {
        source = paragraph;
        leadIndex = match.index + match[1].length;
        break;
      }
    }
    if (!source) {
      source = stepParagraphs.find(paragraph => TOPIC_OBJECTIVE_FUTURE.test(paragraph.textContent?.trim() ?? ''));
      if (source) label = 'Al finalizar';
    }
    if (!source) return null;
    // Si los prerrequisitos abren el párrafo, se separan para que el objetivo
    // quede solo en su párrafo: la cabecera lo repite y el requisito sigue visible.
    if (leadIndex > 0) this.splitLeadingText(source, leadIndex);
    const text = source.textContent ?? '';
    // Parte del contenido escribe el objetivo y los prerrequisitos en el mismo
    // párrafo. En modo libro se oculta el objetivo porque la cabecera lo repite,
    // así que el resto del párrafo se separa para no perder esa información.
    const boundary = /(?:Prerrequisitos?|Conocimiento previo)\s*:/i.exec(text)?.index ?? -1;
    if (boundary > 0) this.splitObjectiveParagraph(source, boundary);
    source.classList.add('book-objective-source');
    const raw = (boundary > 0 ? text.slice(0, boundary) : text).trim();
    const lead = label === 'Al finalizar'
      ? /^Al finalizar\s*:?\s*/i
      : /^(?:Al finalizar\s+(?:vas a|podrás)|Al terminar\s+podrás|Objetivo(?:\s+del\s+tema)?)\s*:?\s*/i;
    return {
      label,
      text: this.clipSentence(raw.replace(lead, ''), 280),
    };
  }

  /** Mueve a un párrafo aparte lo que precede al objetivo dentro del mismo párrafo. */
  private splitLeadingText(paragraph: HTMLParagraphElement, index: number): void {
    const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
    let consumed = 0;
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const length = node.textContent?.length ?? 0;
      if (index < consumed + length) {
        const range = document.createRange();
        range.setStart(paragraph, 0);
        range.setEnd(node, index - consumed);
        const prefix = document.createElement('p');
        prefix.className = 'book-prerequisite';
        prefix.append(range.extractContents());
        paragraph.before(prefix);
        return;
      }
      consumed += length;
    }
  }

  /** Mueve a un párrafo aparte lo que sigue al objetivo dentro del mismo párrafo. */
  private splitObjectiveParagraph(paragraph: HTMLParagraphElement, boundary: number): void {
    const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
    let consumed = 0;
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const length = node.textContent?.length ?? 0;
      if (boundary < consumed + length) {
        const range = document.createRange();
        range.setStart(node, boundary - consumed);
        range.setEnd(paragraph, paragraph.childNodes.length);
        const remainder = document.createElement('p');
        remainder.className = 'book-prerequisite';
        remainder.append(range.extractContents());
        paragraph.after(remainder);
        return;
      }
      consumed += length;
    }
  }

  /** Cierre del tema ya escrito en el Paso 7; sirve de resumen del capítulo. */
  private captureTopicSummary(card: HTMLElement): string {
    const closing = card.querySelector<HTMLElement>('.session-steps li[data-step="7"] .step-body p, .session-steps li.step-closing .step-body p');
    return closing ? this.clipSentence(closing.textContent ?? '', 240) : '';
  }

  private clipSentence(text: string, limit: number): string {
    const clean = text.replace(/\s+/g, ' ').trim();
    if (clean.length <= limit) return clean;
    const cut = clean.slice(0, limit);
    // Preferir el final de una oración antes del límite: un resumen del cierre
    // no debe quedar cortado a mitad de palabra.
    const sentenceEnd = Math.max(
      cut.lastIndexOf('. '),
      cut.lastIndexOf('; '),
      cut.lastIndexOf(': '),
    );
    if (sentenceEnd > limit * 0.45) return cut.slice(0, sentenceEnd + 1).trim();
    return `${cut.slice(0, Math.max(0, cut.lastIndexOf(' '))).trim()}…`;
  }

  /** Da ancla a la sección de práctica del capítulo cuando el autor la escribió. */
  private markChapterPractice(container: HTMLElement): boolean {
    const heading = Array.from(container.querySelectorAll<HTMLHeadingElement>('h3'))
      .find(item => !item.classList.contains('topic-heading') && /^Comprueba lo construido\b/i.test(item.textContent?.trim() ?? ''));
    if (!heading) return false;
    heading.id = LessonViewerComponent.PRACTICE_ANCHOR;
    return true;
  }

  isTopicDone(topic: IndexedTopic): boolean {
    return this.progressService.isTopicComplete(this.trackId(), this.moduleId(), topic.fragment);
  }

  private addTopicNavigation(headings: HTMLHeadingElement[], hasPractice: boolean): void {
    const trackId = this.trackId();
    const moduleId = this.moduleId();
    headings.forEach((heading, index) => {
      const card = heading.closest<HTMLElement>('.topic-card');
      const body = card?.querySelector<HTMLElement>(':scope > .topic-body');
      if (!body || body.querySelector('.topic-step-navigation')) return;
      const navigation = document.createElement('nav');
      navigation.className = 'topic-step-navigation';
      navigation.setAttribute('aria-label', `Navegación del tema ${index + 1}`);
      const previous = index > 0 ? headings[index - 1] : null;
      const next = index < headings.length - 1 ? headings[index + 1] : null;
      // En el último tema la flecha sigue hacia el capítulo siguiente en vez
      // de quedar vacía: la lectura continúa sin volver al pie.
      const followingModule = next ? null : this.nextModule();
      const followingLink = next
        ? `<a class="topic-next" href="#${escapeHtml(next.id)}" data-topic-destination="${escapeHtml(next.id)}"><span>Siguiente →</span><small>${escapeHtml(this.topicTitle(next))}</small></a>`
        : followingModule
          ? `<a class="topic-next topic-module-next" href="/curso/${encodeURIComponent(trackId)}/${followingModule.id}" data-next-module="${followingModule.id}"><span>Capítulo siguiente →</span><small>${escapeHtml(followingModule.shortTitle)}</small></a>`
          : '<span class="topic-next-slot"></span>';
      const done = this.progressService.isTopicComplete(trackId, moduleId, heading.id);
      navigation.innerHTML = `
        ${previous ? `<a class="topic-prev" href="#${escapeHtml(previous.id)}" data-topic-destination="${escapeHtml(previous.id)}"><span>← Anterior</span><small>${escapeHtml(this.topicTitle(previous))}</small></a>` : '<span class="topic-prev-slot"></span>'}
        <div class="topic-step-center">
          <strong>Tema ${index + 1} de ${headings.length}</strong>
          <button type="button" class="topic-complete${done ? ' done' : ''}" data-topic-complete="${escapeHtml(heading.id)}" aria-pressed="${done}">${done ? 'Tema leído' : 'Marcar tema como leído'}</button>
          ${hasPractice ? `<a class="topic-practice-link" href="#${LessonViewerComponent.PRACTICE_ANCHOR}" data-practice-link>Práctica del capítulo</a>` : ''}
        </div>
        ${followingLink}`;
      body.appendChild(navigation);
    });
  }

  private topicTitle(heading: HTMLElement): string {
    const copy = heading.cloneNode(true) as HTMLElement;
    copy.querySelectorAll('button, .section-number').forEach(el => el.remove());
    return copy.textContent?.replace(/^Tema(?:\s+\d+)?\s*:\s*/i, '').trim() || 'Tema';
  }

  private annotateTechnicalTerms(container: HTMLElement): void {
    const terms = glossaryFor(this.trackId()).sort((a, b) => b.term.length - a.term.length);
    const inlineCode = Array.from(container.querySelectorAll<HTMLElement>('.topic-body code:not(pre code)'));
    inlineCode.forEach(code => {
      const value = code.textContent?.trim();
      if (!value || code.closest('.technical-term')) return;
      const match = terms.find(item => item.term.toLocaleLowerCase() === value.toLocaleLowerCase());
      if (!match) return;
      const definition = document.createElement('span');
      definition.className = 'technical-term';
      definition.tabIndex = 0;
      definition.setAttribute('role', 'definition');
      definition.setAttribute('aria-label', `${match.term}: ${match.definition}`);
      definition.dataset['definition'] = match.definition;
      code.parentNode?.insertBefore(definition, code);
      definition.appendChild(code);
    });
  }

  private addTopicTroubleshooting(body: HTMLElement): void {
    // No inventamos explicaciones para rellenar huecos: si el autor no escribió
    // la sección, la lección debe mostrar esa deuda editorial en la auditoría,
    // no presentar una frase genérica como si fuera contenido pedagógico.

    const editorialErrors = Array.from(body.querySelectorAll<HTMLParagraphElement>('p')).find(paragraph => /^(?:Errores comunes|Errores frecuentes|Fallos comunes|Fallos frecuentes):/i.test(paragraph.textContent?.trim() ?? ''));
    if (!editorialErrors) return;
    const parent = editorialErrors.parentNode;
    const details = document.createElement('details');
    details.className = 'topic-troubleshooting editorial-troubleshooting';
    const summary = document.createElement('summary');
    summary.textContent = 'Errores comunes y cómo diagnosticarlos';
    parent?.insertBefore(details, editorialErrors);
    details.append(summary, editorialErrors);
  }

  async copyCode(event: Event): Promise<void> {
    const revealButton = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-reveal-answer]');
    if (revealButton) {
      const answer = revealButton.nextElementSibling as HTMLElement | null;
      if (answer) answer.hidden = false;
      revealButton.remove();
      return;
    }
    const verifyButton = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-verify-exercise]');
    if (verifyButton) {
      const card = verifyButton.closest<HTMLElement>('.verifiable-exercise');
      const input = card?.querySelector<HTMLInputElement>('input');
      const feedback = card?.querySelector<HTMLElement>('.exercise-feedback');
      const accepted = (card?.dataset['answers'] ?? '').split('|').map(answer => this.normalizeExerciseAnswer(answer));
      const response = this.normalizeExerciseAnswer(input?.value ?? '');
      const correct = Boolean(response) && accepted.includes(response);
      if (feedback) {
        feedback.classList.toggle('correct', correct);
        feedback.classList.toggle('incorrect', !correct);
        feedback.textContent = correct
          ? 'Correcto. Compara tu respuesta con la ejecución y continúa.'
          : 'Todavía no coincide. Ejecuta el ejemplo, observa la salida y vuelve a intentarlo.';
      }
      if (correct && card && input) {
        this.progressService.completeExercise(this.trackId(), this.moduleId(), card.dataset['exerciseId'] ?? 'ejercicio');
        input.disabled = true;
        verifyButton.disabled = true;
        verifyButton.textContent = 'Completado';
      }
      return;
    }
    const topicComplete = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-topic-complete]');
    if (topicComplete) {
      const key = topicComplete.dataset['topicComplete'];
      if (!key) return;
      this.progressService.toggleTopicComplete(this.trackId(), this.moduleId(), key);
      const done = this.progressService.isTopicComplete(this.trackId(), this.moduleId(), key);
      topicComplete.setAttribute('aria-pressed', String(done));
      topicComplete.classList.toggle('done', done);
      topicComplete.textContent = done ? 'Tema leído' : 'Marcar tema como leído';
      return;
    }
    const nextModuleLink = (event.target as HTMLElement).closest<HTMLAnchorElement>('[data-next-module]');
    if (nextModuleLink) {
      event.preventDefault();
      const destination = Number(nextModuleLink.dataset['nextModule']);
      if (Number.isInteger(destination)) this.goToModule(destination);
      return;
    }
    const practiceLink = (event.target as HTMLElement).closest<HTMLAnchorElement>('[data-practice-link]');
    if (practiceLink) {
      event.preventDefault();
      const container = this.lessonContent()?.nativeElement;
      if (this.bookActive() && this.bookReady()) {
        // La práctica vive en el cierre del capítulo; se salta a ella una vez
        // mostrada la página, sin dejar un ancla vacía en la dirección.
        this.setBookPage('back');
        requestAnimationFrame(() => container
          ?.querySelector<HTMLElement>(`#${LessonViewerComponent.PRACTICE_ANCHOR}`)
          ?.scrollIntoView({ behavior: this.scrollBehavior(), block: 'start' }));
        return;
      }
      container?.querySelector<HTMLElement>(`#${LessonViewerComponent.PRACTICE_ANCHOR}`)
        ?.scrollIntoView({ behavior: this.scrollBehavior(), block: 'start' });
      void this.router.navigate([], { relativeTo: this.route, fragment: LessonViewerComponent.PRACTICE_ANCHOR, replaceUrl: true });
      return;
    }
    const focusLink = (event.target as HTMLElement).closest<HTMLAnchorElement>('[data-topic-focus]');
    if (focusLink) {
      event.preventDefault();
      const index = focusLink.dataset['topicFocus'];
      if (index) void this.router.navigate(['/curso', this.trackId(), this.moduleId(), 'tema', index]);
      return;
    }
    const topicDestination = (event.target as HTMLElement).closest<HTMLAnchorElement>('[data-topic-destination]');
    if (topicDestination) {
      event.preventDefault();
      const id = topicDestination.dataset['topicDestination'];
      if (this.bookActive() && this.bookReady() && id) {
        const index = this.chapterTopicDetails().findIndex(detail => detail.fragment === id);
        if (index >= 0) {
          this.setBookPage('topic', index);
          return;
        }
      }
      const destination = id ? document.getElementById(id) : null;
      const card = destination?.closest<HTMLElement>('.topic-card');
      if (destination && card) {
        card.classList.add('expanded');
        const toggle = card.querySelector<HTMLButtonElement>('[data-topic-toggle]');
        toggle?.setAttribute('aria-expanded', 'true');
        const label = toggle?.querySelector('span');
        if (label) label.textContent = 'Ocultar tema';
        const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
        destination.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        this.router.navigate([], { relativeTo: this.route, fragment: id, replaceUrl: true });
      }
      return;
    }
    const topicToggle = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-topic-toggle]');
    if (topicToggle) {
      const card = topicToggle.closest<HTMLElement>('.topic-card');
      const expanded = card?.classList.toggle('expanded') ?? false;
      topicToggle.setAttribute('aria-expanded', String(expanded));
      const label = topicToggle.querySelector('span');
      if (label) label.textContent = expanded ? 'Ocultar tema' : 'Abrir tema';
      return;
    }
    const wrapButton = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-wrap-code]');
    if (wrapButton) {
      const wrapper = wrapButton.closest<HTMLElement>('.code-example');
      const wrapped = wrapper?.classList.toggle('wrap-lines') ?? false;
      wrapButton.setAttribute('aria-pressed', String(wrapped));
      wrapButton.textContent = wrapped ? 'Sin ajuste' : 'Ajustar';
      return;
    }
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-copy-code]');
    if (!button) return;
    const pre = button.closest('.code-example')?.querySelector<HTMLPreElement>('pre');
    const code = pre?.dataset['rawCode'] ?? pre?.querySelector('code')?.textContent ?? '';
    let label = 'Copiado';
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Contexto no seguro o permiso denegado: el botón lo dice en vez de dejar una promesa rechazada.
      label = 'No se pudo copiar';
    }
    const id = button.dataset['copyCode'] ?? '';
    this.copiedCode.set(id);
    button.textContent = label;
    if (this.copyTimer) clearTimeout(this.copyTimer);
    this.copyTimer = setTimeout(() => {
      button.textContent = 'Copiar';
      this.copiedCode.set(null);
    }, 1800);
  }

  private scrollToRequestedFragment(container: HTMLElement, fragment: string): void {
    requestAnimationFrame(() => {
      const target = container.querySelector<HTMLElement>(`#${CSS.escape(fragment)}`);
      target?.scrollIntoView({ behavior: this.scrollBehavior(), block: 'start' });
    });
  }

  private scrollBehavior(): ScrollBehavior {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  }


  toggleComplete(): void {
    this.progressService.toggleModuleComplete(this.trackId(), this.moduleId());
  }

  goToModule(moduleId: number): void {
    this.router.navigate(['/curso', this.trackId(), moduleId]);
  }

  /** j/k siguen el orden de lectura; se ignoran al escribir o con un diálogo abierto. */
  @HostListener('window:keydown', ['$event'])
  onShortcut(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    if (document.querySelector('dialog[open]')) return;
    const target = event.target as HTMLElement | null;
    if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName ?? ''))) return;
    if (this.bookActive() && this.bookReady()) {
      if (event.key === 'ArrowRight' || event.key === 'PageDown') {
        event.preventDefault();
        this.nextBookPage();
        return;
      }
      if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
        event.preventDefault();
        this.previousBookPage();
        return;
      }
    }
    const key = event.key.toLowerCase();
    const destination = key === 'j' ? this.nextModule() : key === 'k' ? this.previousModule() : null;
    if (!destination) return;
    event.preventDefault();
    this.goToModule(destination.id);
  }

  jumpToTopic(event: Event, fragment: string): void {
    event.preventDefault();
    if (this.bookActive() && this.bookReady()) {
      const index = this.chapterTopicDetails().findIndex(detail => detail.fragment === fragment);
      if (index >= 0) {
        this.setBookPage('topic', index);
        return;
      }
    }
    const container = this.lessonContent()?.nativeElement;
    const destination = container?.querySelector<HTMLElement>(`#${CSS.escape(fragment)}`);
    const card = destination?.closest<HTMLElement>('.topic-card');
    if (destination && card) {
      card.classList.add('expanded');
      const toggle = card.querySelector<HTMLButtonElement>('[data-topic-toggle]');
      toggle?.setAttribute('aria-expanded', 'true');
      const label = toggle?.querySelector('span');
      if (label) label.textContent = 'Ocultar tema';
      destination.scrollIntoView({ behavior: this.scrollBehavior(), block: 'start' });
    }
    void this.router.navigate([], { relativeTo: this.route, fragment, replaceUrl: true });
  }

  ngOnDestroy(): void {
    ++this.lessonRequest;
    this.closeDiagram();
    this.restoreDiagram();
    window.removeEventListener('scroll', this.updateReadingProgress);
    if (this.copyTimer) clearTimeout(this.copyTimer);
  }
}
