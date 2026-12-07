import { CourseModule, createModule } from '../course-module.model';

const m = createModule;

export const METODOS_NUMERICOS_MODULES: CourseModule[] = [
  m(0, 'Orientación, Punto Flotante y Diagnóstico', 'Orientación', 'Fundamentos', '0,5 h', '#2563eb',
    'Módulo 0 de orientación, aritmética IEEE-754 y test diagnóstico de 10 preguntas.',
    ['Orientación, Punto Flotante y Diagnóstico'],
    ['Resolver ejemplo paso a paso de Orientación', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Orientación?'],
    ['Cuaderno'],
    'Ejercicios de Orientación verificados.'
  ),
  m(1, 'Búsqueda de raíces: Bisección y Newton-Raphson', 'Raíces', 'Fundamentos', '2 h', '#2563eb',
    'Convergencia lineal garantizada (bisección) vs convergencia cuadrática usando derivadas (Newton-Raphson).',
    ['Búsqueda de raíces: Bisección y Newton-Raphson'],
    ['Resolver ejemplo paso a paso de Raíces', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Raíces?'],
    ['Cuaderno'],
    'Ejercicios de Raíces verificados.'
  ),
  m(2, 'Sistemas lineales numéricos y condicionamiento', 'Sistemas y κ(A)', 'Aplicación', '2 h', '#2563eb',
    'Pivoteo parcial en eliminación gaussiana, métodos iterativos (Gauss-Seidel) y número de condición.',
    ['Sistemas lineales numéricos y condicionamiento'],
    ['Resolver ejemplo paso a paso de Sistemas y κ(A)', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Sistemas y κ(A)?'],
    ['Cuaderno'],
    'Ejercicios de Sistemas y κ(A) verificados.'
  ),
  m(3, 'Integración numérica: Trapecios y Regla de Simpson', 'Integración numérica', 'Aplicación', '2 h', '#2563eb',
    'Aproximación de integrales definidas con \(O(h^2)\) (Trapecios) y \(O(h^4)\) (Simpson 1/3).',
    ['Integración numérica: Trapecios y Regla de Simpson'],
    ['Resolver ejemplo paso a paso de Integración numérica', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Integración numérica?'],
    ['Cuaderno'],
    'Ejercicios de Integración numérica verificados.'
  ),
  m(4, 'Simulación de EDOs: Método de Euler y Runge-Kutta (RK4)', 'Euler y RK4', 'Integración', '2,5 h', '#2563eb',
    'Discretización temporal de sistemas dinámicos \(\dot{y} = f(t,y)\) y estabilidad del paso \(h\).',
    ['Simulación de EDOs: Método de Euler y Runge-Kutta (RK4)'],
    ['Resolver ejemplo paso a paso de Euler y RK4', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Euler y RK4?'],
    ['Cuaderno'],
    'Ejercicios de Euler y RK4 verificados.'
  ),
  m(5, 'Ajuste de curvas e interpolación por mínimos cuadrados', 'Mínimos cuadrados', 'Integración', '1,5 h', '#2563eb',
    'Regresión lineal para calibración de sensores e interpolación polinómica sin sobreajuste.',
    ['Ajuste de curvas e interpolación por mínimos cuadrados'],
    ['Resolver ejemplo paso a paso de Mínimos cuadrados', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Mínimos cuadrados?'],
    ['Cuaderno'],
    'Ejercicios de Mínimos cuadrados verificados.'
  ),
];
