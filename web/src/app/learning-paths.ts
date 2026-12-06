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
    id: 'start', number: '01', title: 'Bases',
    description: 'Entorno, programación, Git, terminal y datos: lo que todo ingeniero usa sin importar el lenguaje.',
    trackIds: ['foundations', 'git', 'linux', 'sql'],
  },
  {
    id: 'languages', number: '02', title: 'Lenguajes',
    description: 'Domina un lenguaje y su modelo de ejecución antes de incorporar frameworks.',
    trackIds: ['java', 'javascript', 'typescript', 'kotlin'],
  },
  {
    id: 'applications', number: '03', title: 'Construcción de aplicaciones',
    description: 'Elige una ruta backend, web (con maquetación profesional) o móvil y completa al menos un producto ejecutable.',
    trackIds: ['spring-boot', 'node', 'angular', 'react', 'android', 'ios', 'flutter', 'kotlin-multiplatform'],
  },
  {
    id: 'systems', number: '04', title: 'Arquitectura y microservicios',
    description: 'Cómo diseñar, desacoplar y escalar sistemas distribuidos, con rutas independientes de cero a profesional en Spring Boot y Node.js.',
    trackIds: ['arquitectura', 'mensajeria', 'spring-microservices', 'node-microservices'],
  },
  {
    id: 'platform', number: '05', title: 'Infraestructura, DevOps y Cloud',
    description: 'Contenedores, orquestación, entrega continua, infraestructura como código, observabilidad y nube local.',
    trackIds: ['docker', 'kubernetes', 'cicd', 'iac', 'observabilidad', 'cloud'],
  },
  {
    id: 'security', number: '06', title: 'Seguridad y ciberseguridad',
    description: 'Protección de aplicaciones (AppSec/OWASP) y ciberseguridad ofensiva y defensiva (Red Team + Blue Team).',
    trackIds: ['seguridad', 'ciberseguridad'],
  },
  {
    id: 'engineering', number: '07', title: 'Ingeniería: De cero a Ogata',
    description: '90 módulos estrictamente lineales sin conocimientos previos: desde aritmética y circuitos hasta señales, automatización industrial y control moderno.',
    trackIds: ['matematicas-base', 'calculo', 'circuitos-electronica', 'senales-sistemas', 'control-1'],
  },
];

export const TRACK_PREREQUISITES: Record<string, string[]> = {
  foundations: [],
  git: ['foundations'],
  linux: ['foundations'],
  sql: ['foundations'],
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
  'spring-microservices': ['spring-boot', 'arquitectura'],
  'node-microservices': ['node', 'typescript', 'arquitectura'],
  docker: ['linux'],
  kubernetes: ['docker'],
  cicd: ['git', 'docker'],
  iac: ['linux', 'docker'],
  observabilidad: ['docker'],
  cloud: ['linux', 'docker'],
  seguridad: ['foundations', 'linux'],
  ciberseguridad: ['linux'],
  'matematicas-base': [],
  calculo: ['matematicas-base'],
  'circuitos-electronica': ['matematicas-base', 'calculo'],
  'senales-sistemas': ['calculo', 'circuitos-electronica'],
  'control-1': ['senales-sistemas'],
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
  { id: 'devops', title: 'DevOps, Plataforma y Cloud', description: 'De la terminal a servicios desplegados, observados y recuperables con Cloud Local.', trackIds: ['foundations', 'linux', 'git', 'docker', 'kubernetes', 'cicd', 'iac', 'observabilidad', 'cloud'] },
  { id: 'seguridad-ruta', title: 'Seguridad y Ciberseguridad', description: 'De fundamentos y Linux a AppSec (OWASP), Red Team, Blue Team (SOC) y respuesta a incidentes.', trackIds: ['foundations', 'linux', 'git', 'seguridad', 'ciberseguridad', 'docker', 'observabilidad'] },
  { id: 'control', title: 'Ingeniería: De cero a Ogata', description: '90 módulos lineales desde cero absoluto: matemáticas base, cálculo, circuitos/electrónica, señales/PLC y Control Ogata.', trackIds: ['matematicas-base', 'calculo', 'circuitos-electronica', 'senales-sistemas', 'control-1'] },
];

const ORDER = ACADEMY_STAGES.flatMap(stage => stage.trackIds);

export const academyTrackPosition = (trackId: string): number => {
  const position = ORDER.indexOf(trackId);
  return position < 0 ? Number.MAX_SAFE_INTEGER : position;
};

export const stageForTrack = (trackId: string): AcademyStage | undefined =>
  ACADEMY_STAGES.find(stage => stage.trackIds.includes(trackId));
