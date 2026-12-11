import { CourseModule, createModule as m } from '../course-module.model';

const TOPICS = ['Para arrancar', 'La idea en pocas palabras', 'La escalera resuelta', 'Tu escalera'];

export const ECUACIONES_DIFERENCIALES_MODULES: CourseModule[] = [
  m(0, '¿Qué es una ecuación diferencial? Comprobar soluciones', 'Qué es una EDO', 'Fundamentos', '1 h 40 min', '#7c3aed',
    'Aprendes a leer una ecuación diferencial (orden y linealidad) y a comprobar si una función es solución sustituyéndola. Una condición inicial elige la solución de una familia.',
    [...TOPICS, '¿Es solución o no? Y una aplicación real'],
    ['Sube los 9 escalones y la mezcla del capítulo', 'Resuelve los problemas asignados de Zill (ejercicios 1.1 y 1.2)'],
    [],
    ['Cuaderno', 'Zill, Ecuaciones diferenciales (9.ª ed.)'],
    'Comprobar soluciones y fijar constantes con condiciones iniciales'),
  m(1, 'Integración directa: cuando la derivada solo depende de x', 'Integración directa', 'Fundamentos', '1 h 30 min', '#7c3aed',
    'Si la ecuación es y\' = f(x), basta integrar. Repasas las integrales que más se usan, fijas la constante con la condición inicial e integras dos veces para el lanzamiento vertical.',
    [...TOPICS, '¿Qué método es? Y una aplicación real'],
    ['Sube los 10 escalones y la mezcla del capítulo', 'Resuelve los problemas asignados de Zill (ejercicios 2.2, 1–3)'],
    [],
    ['Cuaderno', 'Zill, Ecuaciones diferenciales (9.ª ed.)'],
    'Ecuaciones y\' = f(x) e y\'\' = f(x) resueltas con sus condiciones'),
  m(2, 'Variables separables', 'Separables', 'Aplicación', '2 h 45 min', '#7c3aed',
    'Resolver ecuaciones de la forma dy/dx = g(x)h(y) separando las variables e integrando.',
    [
      'Reglas necesarias para separar e integrar',
      'Reconocer y separar variables',
      'Construir la solución general paso a paso',
      'Aplicar condiciones iniciales',
      'Revisar soluciones perdidas y reconocer el método',
      'Practicar con ejercicios de Zill',
    ],
    ['Resuelve las prácticas del capítulo', 'Resuelve los problemas asignados de Zill 2.2'],
    [],
    ['Cuaderno', 'Zill, Ecuaciones diferenciales (9.ª ed.)'],
    'Ecuaciones separables resueltas y comprobadas'),
];
