import { CourseModule, createModule } from '../course-module.model';

const m = createModule;

export const MATEMATICAS_DISCRETAS_MODULES: CourseModule[] = [
  m(0, 'Orientación y Puerta de Entrada', 'Orientación', 'Fundamentos', '0,5 h', '#6d28d9',
    'Módulo 0 de orientación y test diagnóstico de 10 preguntas.',
    ['Orientación y Puerta de Entrada'],
    ['Resolver ejemplo paso a paso de Orientación', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Orientación?'],
    ['Cuaderno'],
    'Ejercicios de Orientación verificados.'
  ),
  m(1, 'Lógica proposicional, equivalencias y cuantificadores', 'Lógica', 'Fundamentos', '2 h', '#6d28d9',
    'Tablas de verdad, implicación \(P \implies Q\), De Morgan y cuantificadores \(\forall, \exists\).',
    ['Lógica proposicional, equivalencias y cuantificadores'],
    ['Resolver ejemplo paso a paso de Lógica', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Lógica?'],
    ['Cuaderno'],
    'Ejercicios de Lógica verificados.'
  ),
  m(2, 'Conjuntos, relaciones y funciones discretas', 'Conjuntos y relaciones', 'Fundamentos', '2 h', '#6d28d9',
    'Unión, intersección, producto cartesiano (base de SQL JOIN), relaciones de equivalencia y funciones inyectivas/biyectivas.',
    ['Conjuntos, relaciones y funciones discretas'],
    ['Resolver ejemplo paso a paso de Conjuntos y relaciones', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Conjuntos y relaciones?'],
    ['Cuaderno'],
    'Ejercicios de Conjuntos y relaciones verificados.'
  ),
  m(3, 'Inducción matemática y demostración de invariantes', 'Inducción', 'Aplicación', '2 h', '#6d28d9',
    'Caso base, hipótesis inductiva y paso inductivo para demostrar bucles y sumatorias.',
    ['Inducción matemática y demostración de invariantes'],
    ['Resolver ejemplo paso a paso de Inducción', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Inducción?'],
    ['Cuaderno'],
    'Ejercicios de Inducción verificados.'
  ),
  m(4, 'Combinatoria: permutaciones, combinaciones y Principio del Palomar', 'Combinatoria', 'Aplicación', '2 h', '#6d28d9',
    'Regla del producto, \(P(n,r)\), \(\binom{n}{k}\) y colisiones por Principio del Palomar.',
    ['Combinatoria: permutaciones, combinaciones y Principio del Palomar'],
    ['Resolver ejemplo paso a paso de Combinatoria', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Combinatoria?'],
    ['Cuaderno'],
    'Ejercicios de Combinatoria verificados.'
  ),
  m(5, 'Teoría de grafos y recurrencias de algoritmos', 'Grafos y recurrencias', 'Integración', '2 h', '#6d28d9',
    'Grafos dirigidos/no dirigidos, árboles (\(|E| = |V|-1\)), grados y recurrencias tipo Divide y Vencerás.',
    ['Teoría de grafos y recurrencias de algoritmos'],
    ['Resolver ejemplo paso a paso de Grafos y recurrencias', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Grafos y recurrencias?'],
    ['Cuaderno'],
    'Ejercicios de Grafos y recurrencias verificados.'
  ),
];
