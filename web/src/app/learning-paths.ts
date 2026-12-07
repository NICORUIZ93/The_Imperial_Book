export interface AcademyStage {
  id: string;
  number: string;
  title: string;
  description: string;
  trackIds: string[];
}

/**
 * Orden académico transversal. No cambia los ids de cursos ni módulos: así las
 * URLs, el progreso y las referencias editoriales siguen siendo estables.
 */
export const ACADEMY_STAGES: AcademyStage[] = [
  {
    id: 'transversal', number: '00', title: 'Capa 0 · Transversal (Lectura, Escritura y Comunicación)',
    description: 'Inglés técnico para leer documentación/RFCs y escritura técnica para ADRs, informes de pentest y postmortems.',
    trackIds: ['ingles-tecnico', 'escritura-tecnica'],
  },
  {
    id: 'math', number: '01', title: 'Capa 1 · Matemáticas y Fundamentos Cuantitativos',
    description: 'Base deductiva lineal: aritmética/álgebra, álgebra lineal (matrices y autovalores), cálculo diferencial/integral/EDOs y probabilidad/estadística.',
    trackIds: ['matematicas-base', 'trigonometria', 'matematicas-discretas', 'algebra-lineal', 'calculo', 'fisica-em', 'probabilidad-estadistica'],
  },
  {
    id: 'start', number: '02', title: 'Capa 2 · Herramientas, Python, Terminal y Datos',
    description: 'Entorno, programación, Python, Git, terminal Linux y bases de datos SQL: la caja de herramientas común de todo ingeniero.',
    trackIds: ['foundations', 'python', 'git', 'linux', 'redes', 'sql', 'estructuras-datos', 'testing', 'analisis-datos', 'metodos-numericos'],
  },
  {
    id: 'engineering', number: '03', title: 'Capa 3 · Sistemas Físicos, Señales y Control',
    description: 'Secuencia lineal de ingeniería: circuitos DC/AC y electrónica, señales/sistemas (dueño de Laplace) y control clásico y moderno.',
    trackIds: ['diseno-digital', 'circuitos-electronica', 'senales-sistemas', 'control-1'],
  },
  {
    id: 'languages', number: '04', title: 'Capa 4A · Lenguajes de Software',
    description: 'Domina un lenguaje tipado o dinámico y su modelo de ejecución antes de incorporar frameworks.',
    trackIds: ['java', 'javascript', 'typescript', 'kotlin'],
  },
  {
    id: 'applications', number: '05', title: 'Capa 4B · Aplicaciones (Backend, Web y Mobile)',
    description: 'Construye al menos un producto ejecutable en backend, web o móvil.',
    trackIds: ['spring-boot', 'node', 'angular', 'react', 'android', 'ios', 'flutter', 'kotlin-multiplatform'],
  },
  {
    id: 'systems', number: '06', title: 'Capa 5A · Arquitectura y Microservicios',
    description: 'Diseño de sistemas, mensajería asíncrona (dueña de Kafka/RabbitMQ) y microservicios en Spring Boot y Node.js.',
    trackIds: ['arquitectura', 'mensajeria', 'spring-microservices', 'node-microservices'],
  },
  {
    id: 'platform', number: '07', title: 'Capa 5B · Infraestructura, DevOps y Cloud',
    description: 'Contenedores, orquestación, CI/CD, IaC, observabilidad (SLIs/SLOs) y nube local.',
    trackIds: ['docker', 'kubernetes', 'cicd', 'iac', 'observabilidad', 'cloud'],
  },
  {
    id: 'security', number: '08', title: 'Capa 5C · Seguridad y Ciberseguridad',
    description: 'AppSec (dueño de JWT/OAuth2 y OWASP) y ciberseguridad ofensiva/defensiva con Python y Linux.',
    trackIds: ['seguridad', 'ciberseguridad'],
  },
];

export const TRACK_PREREQUISITES: Record<string, string[]> = {
  'ingles-tecnico': [],
  'escritura-tecnica': ['ingles-tecnico'],
  trigonometria: ['matematicas-base'],
  'matematicas-discretas': ['matematicas-base'],
  'fisica-em': ['calculo', 'trigonometria'],
  'metodos-numericos': ['calculo', 'algebra-lineal', 'python'],
  redes: ['linux'],
  'estructuras-datos': ['foundations', 'matematicas-discretas'],
  testing: ['foundations'],
  'analisis-datos': ['python', 'probabilidad-estadistica'],
  'diseno-digital': ['matematicas-base', 'matematicas-discretas'],
  'matematicas-base': [],
  'algebra-lineal': ['matematicas-base'],
  calculo: ['matematicas-base'],
  'probabilidad-estadistica': ['matematicas-base'],
  foundations: [],
  python: ['foundations'],
  git: ['foundations'],
  linux: ['foundations'],
  sql: ['foundations'],
  'circuitos-electronica': ['matematicas-base', 'trigonometria', 'calculo', 'fisica-em', 'diseno-digital'],
  'senales-sistemas': ['calculo', 'circuitos-electronica'],
  'control-1': ['senales-sistemas', 'algebra-lineal', 'circuitos-electronica'],
  java: ['foundations'],
  javascript: ['foundations'],
  typescript: ['javascript'],
  kotlin: ['foundations'],
  'spring-boot': ['java', 'sql'],
  node: ['javascript', 'sql'],
  angular: ['typescript'],
  react: ['javascript', 'typescript'],
  android: ['kotlin'],
  ios: ['foundations'],
  flutter: ['foundations'],
  'kotlin-multiplatform': ['kotlin', 'android'],
  arquitectura: ['foundations', 'sql'],
  mensajeria: ['arquitectura'],
  'spring-microservices': ['spring-boot', 'arquitectura', 'mensajeria'],
  'node-microservices': ['node', 'typescript', 'arquitectura', 'mensajeria'],
  docker: ['linux'],
  kubernetes: ['docker'],
  cicd: ['git', 'docker'],
  iac: ['linux', 'docker'],
  observabilidad: ['docker', 'probabilidad-estadistica'],
  cloud: ['linux', 'docker'],
  seguridad: ['foundations', 'linux'],
  ciberseguridad: ['linux', 'python', 'redes'],
};

/** Rutas: recorridos que encadenan cursos en orden. No tienen contenido propio. */
export interface LearningRoute {
  id: string;
  title: string;
  description: string;
  trackIds: string[];
}

export const LEARNING_ROUTES: LearningRoute[] = [
  { id: 'backend-java', title: 'Backend Java y Microservicios Spring', description: 'De fundamentos, Java y SQL a microservicios Spring Boot en producción.', trackIds: ['foundations', 'git', 'linux', 'sql', 'java', 'spring-boot', 'arquitectura', 'mensajeria', 'spring-microservices', 'docker', 'kubernetes'] },
  { id: 'backend-node', title: 'Backend Node.js y Microservicios', description: 'De JavaScript y TypeScript a microservicios Node.js escalables.', trackIds: ['foundations', 'git', 'linux', 'javascript', 'typescript', 'sql', 'node', 'arquitectura', 'mensajeria', 'node-microservices', 'docker', 'kubernetes'] },
  { id: 'frontend', title: 'Frontend Moderno', description: 'Maquetación profesional, JavaScript y TypeScript antes de Angular o React.', trackIds: ['foundations', 'git', 'javascript', 'typescript', 'angular', 'react'] },
  { id: 'fullstack-js', title: 'Full-Stack Web (JS/TS)', description: 'De cero a aplicaciones completas con React, Node.js, SQL y contenedores.', trackIds: ['foundations', 'git', 'javascript', 'typescript', 'sql', 'node', 'react', 'docker'] },
  { id: 'movil', title: 'Desarrollo Móvil', description: 'Elige ruta nativa (Kotlin/Android o Swift/iOS) o multiplataforma (KMP o Flutter).', trackIds: ['foundations', 'git', 'kotlin', 'android', 'kotlin-multiplatform', 'flutter', 'ios'] },
  { id: 'devops', title: 'DevOps, Plataforma y Cloud', description: 'De la terminal a servicios desplegados, observados y recuperables con Cloud Local.', trackIds: ['foundations', 'linux', 'git', 'probabilidad-estadistica', 'docker', 'kubernetes', 'cicd', 'iac', 'observabilidad', 'cloud'] },
  { id: 'seguridad-ruta', title: 'Seguridad y Ciberseguridad', description: 'De fundamentos, Linux y Python a AppSec (OWASP), Red Team, Blue Team (SOC) y respuesta a incidentes.', trackIds: ['foundations', 'linux', 'python', 'git', 'seguridad', 'ciberseguridad', 'docker', 'observabilidad'] },
  { id: 'control', title: 'Ingeniería: De cero a Ogata', description: 'Secuencia lineal completa: matemáticas base, álgebra lineal, cálculo, circuitos/electrónica, señales y Control Ogata.', trackIds: ['matematicas-base', 'algebra-lineal', 'calculo', 'circuitos-electronica', 'senales-sistemas', 'control-1'] },
];

const ORDER = ACADEMY_STAGES.flatMap(stage => stage.trackIds);

export const academyTrackPosition = (trackId: string): number => {
  const position = ORDER.indexOf(trackId);
  return position < 0 ? Number.MAX_SAFE_INTEGER : position;
};

export const stageForTrack = (trackId: string): AcademyStage | undefined =>
  ACADEMY_STAGES.find(stage => stage.trackIds.includes(trackId));
