import { CourseModule, createModule } from '../course-module.model';

const m = createModule;

export const MAQUINAS_ELECTRICAS_MODULES: CourseModule[] = [
  m(0, 'Orientación y Puerta de Entrada', 'Orientación', 'Fundamentos', '0,5 h', '#0e7490',
    'Módulo 0 de orientación y diagnóstico sobre Faraday, trifásica y fasores.',
    ['Orientación y Puerta de Entrada'],
    ['Resolver procedimiento paso a paso de Orientación'],
    ['¿Qué límite físico o normativo rige Orientación?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Orientación verificados.'
  ),
  m(1, 'Circuitos magnéticos, histéresis y pérdidas en el núcleo', 'Circuitos Mag.', 'Fundamentos', '2 h', '#0e7490',
    'Reluctancia, ley de Hopkinson, saturación del hierro y corrientes parásitas (Foucault).',
    ['Circuitos magnéticos, histéresis y pérdidas en el núcleo'],
    ['Resolver procedimiento paso a paso de Circuitos Mag.'],
    ['¿Qué límite físico o normativo rige Circuitos Mag.?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Circuitos Mag. verificados.'
  ),
  m(2, 'Transformador monofásico ideal y real (circuito equivalente)', 'Transformadores', 'Aplicación', '2,5 h', '#0e7490',
    'Relación de transformación, ensayos de vacío y cortocircuito, regulación y eficiencia.',
    ['Transformador monofásico ideal y real (circuito equivalente)'],
    ['Resolver procedimiento paso a paso de Transformadores'],
    ['¿Qué límite físico o normativo rige Transformadores?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Transformadores verificados.'
  ),
  m(3, 'Transformadores trifásicos, grupos de conexión y autotransformadores', 'Trafos Trifásicos', 'Aplicación', '2 h', '#0e7490',
    'Conexiones Y-Y, Δ-Y, desfase de 30° y aplicaciones de aislamiento.',
    ['Transformadores trifásicos, grupos de conexión y autotransformadores'],
    ['Resolver procedimiento paso a paso de Trafos Trifásicos'],
    ['¿Qué límite físico o normativo rige Trafos Trifásicos?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Trafos Trifásicos verificados.'
  ),
  m(4, 'Principios de conversión electromecánica (par y fuerza contra-FEM)', 'Conversión EM', 'Aplicación', '2 h', '#0e7490',
    'Ecuaciones \(E_a = K\phi\omega\) y \(T = K\phi I_a\).',
    ['Principios de conversión electromecánica (par y fuerza contra-FEM)'],
    ['Resolver procedimiento paso a paso de Conversión EM'],
    ['¿Qué límite físico o normativo rige Conversión EM?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Conversión EM verificados.'
  ),
  m(5, 'Máquinas de corriente continua (DC): derivación, serie e imán permanente', 'Máquinas DC', 'Integración', '2,5 h', '#0e7490',
    'Curvas par-velocidad, control por armadura vs flujo de campo y frenado regenerativo.',
    ['Máquinas de corriente continua (DC): derivación, serie e imán permanente'],
    ['Resolver procedimiento paso a paso de Máquinas DC'],
    ['¿Qué límite físico o normativo rige Máquinas DC?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Máquinas DC verificados.'
  ),
  m(6, 'Motor de inducción trifásico: deslizamiento y circuito equivalente', 'Inducción AC', 'Integración', '2,5 h', '#0e7490',
    'Campo magnético giratorio \(n_s = 120f/p\), deslizamiento \(s\) y par de arranque/máximo.',
    ['Motor de inducción trifásico: deslizamiento y circuito equivalente'],
    ['Resolver procedimiento paso a paso de Inducción AC'],
    ['¿Qué límite físico o normativo rige Inducción AC?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Inducción AC verificados.'
  ),
  m(7, 'Arranque, frenado y curvas par-velocidad de motores de inducción', 'Curvas Inducción', 'Experto', '2 h', '#0e7490',
    'Arranque directo, estrella-triángulo, clases NEMA y eficiencia energética.',
    ['Arranque, frenado y curvas par-velocidad de motores de inducción'],
    ['Resolver procedimiento paso a paso de Curvas Inducción'],
    ['¿Qué límite físico o normativo rige Curvas Inducción?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Curvas Inducción verificados.'
  ),
  m(8, 'Máquina síncrona (generadores y motores de imán permanente PMSM)', 'Máquina Síncrona', 'Experto', '2 h', '#0e7490',
    'Ángulo de potencia \(\delta\), excitación y curvas V en generadores y servo-motores PMSM.',
    ['Máquina síncrona (generadores y motores de imán permanente PMSM)'],
    ['Resolver procedimiento paso a paso de Máquina Síncrona'],
    ['¿Qué límite físico o normativo rige Máquina Síncrona?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Máquina Síncrona verificados.'
  ),
];
