import { CourseModule, createModule } from '../course-module.model';

const m = createModule;

export const ALGEBRA_LINEAL_MODULES: CourseModule[] = [
  m(0, 'Orientación y Puerta de Entrada', 'Orientación', 'Fundamentos', '0,5 h', '#0284c7',
    'Módulo 0 de orientación, mapa de dependencias y test diagnóstico de entrada (10 preguntas).',
    ['Orientación y Puerta de Entrada'],
    ['Resolver ejemplo paso a paso de Orientación', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Orientación?'],
    ['Cuaderno'],
    'Ejercicios de Orientación verificados.'
  ),
  m(1, 'Vectores en R^n y producto punto', 'Vectores', 'Fundamentos', '2 h', '#0284c7',
    'Vectores geométricos y algebraicos, norma euclidiana, combinación lineal y producto punto.',
    ['Vectores en R^n y producto punto'],
    ['Resolver ejemplo paso a paso de Vectores', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Vectores?'],
    ['Cuaderno'],
    'Ejercicios de Vectores verificados.'
  ),
  m(2, 'Matrices y transformaciones lineales', 'Matrices', 'Fundamentos', '2 h', '#0284c7',
    'Operaciones matriciales, producto matriz-vector \(A\mathbf{x}\) como combinación lineal de columnas y composición.',
    ['Matrices y transformaciones lineales'],
    ['Resolver ejemplo paso a paso de Matrices', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Matrices?'],
    ['Cuaderno'],
    'Ejercicios de Matrices verificados.'
  ),
  m(3, 'Sistemas lineales y eliminación gaussiana', 'Eliminación', 'Aplicación', '2,5 h', '#0284c7',
    'Matriz aumentada, operaciones elementales por fila, forma escalonada reducida (RREF) y pivotes.',
    ['Sistemas lineales y eliminación gaussiana'],
    ['Resolver ejemplo paso a paso de Eliminación', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Eliminación?'],
    ['Cuaderno'],
    'Ejercicios de Eliminación verificados.'
  ),
  m(4, 'Determinantes e inversa de una matriz', 'Determinantes', 'Aplicación', '2 h', '#0284c7',
    'Determinante 2×2 y 3×3 (expansión por cofactores), interpretación de área/volumen e inversa \(A^{-1}\).',
    ['Determinantes e inversa de una matriz'],
    ['Resolver ejemplo paso a paso de Determinantes', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Determinantes?'],
    ['Cuaderno'],
    'Ejercicios de Determinantes verificados.'
  ),
  m(5, 'Rango, independencia lineal y bases', 'Rango y bases', 'Integración', '2,5 h', '#0284c7',
    'Combinaciones lineales, independencia lineal, rango de una matriz, espacio nulo y Teorema Rango-Nulidad.',
    ['Rango, independencia lineal y bases'],
    ['Resolver ejemplo paso a paso de Rango y bases', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Rango y bases?'],
    ['Cuaderno'],
    'Ejercicios de Rango y bases verificados.'
  ),
  m(6, 'Autovalores, autovectores y diagonalización', 'Autovalores', 'Experto', '3 h', '#0284c7',
    'Ecuación característica \(\det(A - \lambda I) = 0\), autovectores, diagonalización \(A = PDP^{-1}\) y conexión con EDOs y Control.',
    ['Autovalores, autovectores y diagonalización'],
    ['Resolver ejemplo paso a paso de Autovalores', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Autovalores?'],
    ['Cuaderno'],
    'Ejercicios de Autovalores verificados.'
  ),
];
