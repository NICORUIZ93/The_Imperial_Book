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
    id: 'engineering-elec', number: '03A', title: 'Capa 3A · Circuitos y Electrónica',
    description: 'Circuitos I (DC), Circuitos II (AC), Electrónica I, Analógica Avanzada y Electrónica de Potencia.',
    trackIds: ['circuitos-i', 'circuitos-ii', 'electronica-i', 'electronica-analogica', 'electronica-potencia'],
  },
  {
    id: 'engineering-dig', number: '03B', title: 'Capa 3B · Diseño Digital y FPGAs',
    description: 'Boole, Karnaugh, FSM, arquitectura FPGA, Verilog HDL combinacional/secuencial y análisis de timing.',
    trackIds: ['diseno-digital'],
  },
  {
    id: 'engineering-mach', number: '03C', title: 'Capa 3C · Máquinas y Accionamientos Eléctricos',
    description: 'Transformadores, motores DC/inducción/síncronos y accionamientos VFD, Stepper y FOC.',
    trackIds: ['maquinas-electricas', 'accionamientos-electricos'],
  },
  {
    id: 'engineering-ctrl', number: '03D', title: 'Capa 3D · Señales y Control Clásico/Moderno',
    description: 'Señales/Sistemas (dueño de Laplace), Control 1 clásico y Control 2 digital, LQR y Kalman.',
    trackIds: ['senales-sistemas', 'control-1', 'control-2'],
  },
  {
    id: 'engineering-auto', number: '03E', title: 'Capa 3E · Instrumentación, PLC, Redes OT y SCADA',
    description: 'Lazos 4-20 mA, automatización industrial con PLC, buses Modbus/Profinet/EtherCAT/OPC-UA y SCADA/HMI.',
    trackIds: ['instrumentacion-industrial', 'automatizacion-industrial', 'redes-industriales', 'scada-hmi'],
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
  'circuitos-i': ['matematicas-base'],
  'circuitos-ii': ['circuitos-i', 'trigonometria', 'matematicas-base'],
  'electronica-i': ['circuitos-i', 'fisica-em', 'calculo'],
  'electronica-analogica': ['electronica-i', 'circuitos-ii'],
  'electronica-potencia': ['electronica-analogica', 'circuitos-ii'],
  'maquinas-electricas': ['fisica-em', 'circuitos-ii'],
  'accionamientos-electricos': ['maquinas-electricas', 'electronica-potencia'],
  'senales-sistemas': ['calculo', 'circuitos-ii', 'electronica-i'],
  'control-1': ['senales-sistemas', 'electronica-i'],
  'control-2': ['control-1', 'algebra-lineal'],
  'instrumentacion-industrial': ['electronica-analogica'],
  'automatizacion-industrial': ['instrumentacion-industrial', 'diseno-digital'],
  'redes-industriales': ['redes', 'automatizacion-industrial'],
  'scada-hmi': ['automatizacion-industrial', 'redes-industriales'],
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
    { id: 'control', title: 'Ingeniería: Electrónica, Automatización y Control', description: 'Secuencia lineal completa: matemáticas, física E&M, circuitos DC/AC, electrónica, máquinas, PLC/SCADA, señales y Control 1–2.', trackIds: ['matematicas-base', 'trigonometria', 'algebra-lineal', 'calculo', 'fisica-em', 'circuitos-i', 'circuitos-ii', 'electronica-i', 'electronica-analogica', 'maquinas-electricas', 'senales-sistemas', 'control-1', 'control-2', 'instrumentacion-industrial', 'automatizacion-industrial', 'redes-industriales', 'scada-hmi'] },
];

const ORDER = ACADEMY_STAGES.flatMap(stage => stage.trackIds);

export const academyTrackPosition = (trackId: string): number => {
  const position = ORDER.indexOf(trackId);
  return position < 0 ? Number.MAX_SAFE_INTEGER : position;
};

export const stageForTrack = (trackId: string): AcademyStage | undefined =>
  ACADEMY_STAGES.find(stage => stage.trackIds.includes(trackId));
