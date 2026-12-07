import { CourseModule, createModule } from '../course-module.model';

const m = createModule;

export const ESTRUCTURAS_DATOS_MODULES: CourseModule[] = [
  m(0, 'Orientación y Puerta de Entrada', 'Orientación', 'Fundamentos', '0,5 h', '#92400e',
    'Módulo 0 de orientación y test diagnóstico de 10 preguntas.',
    ['Orientación y Puerta de Entrada'],
    ['Resolver ejemplo paso a paso de Orientación', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Orientación?'],
    ['Cuaderno'],
    'Ejercicios de Orientación verificados.'
  ),
  m(1, 'Análisis asintótico: Notación Big-O (Tiempo y Espacio)', 'Big-O', 'Fundamentos', '2 h', '#92400e',
    'Crecimiento \(O(1), O(\log n), O(n), O(n\log n), O(n^2)\) y peor caso vs caso promedio.',
    ['Análisis asintótico: Notación Big-O (Tiempo y Espacio)'],
    ['Resolver ejemplo paso a paso de Big-O', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Big-O?'],
    ['Cuaderno'],
    'Ejercicios de Big-O verificados.'
  ),
  m(2, 'Arreglos, Listas Enlazadas, Pilas y Colas', 'Lineales', 'Aplicación', '2 h', '#92400e',
    'Memoria contigua vs nodos enlazados; LIFO (Stack) para llamadas/undo y FIFO (Queue) para tareas/BFS.',
    ['Arreglos, Listas Enlazadas, Pilas y Colas'],
    ['Resolver ejemplo paso a paso de Lineales', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Lineales?'],
    ['Cuaderno'],
    'Ejercicios de Lineales verificados.'
  ),
  m(3, 'Tablas Hash (Diccionarios y Sets)', 'Tablas Hash', 'Aplicación', '2 h', '#92400e',
    'Función hash, cubetas, resolución de colisiones y factor de carga.',
    ['Tablas Hash (Diccionarios y Sets)'],
    ['Resolver ejemplo paso a paso de Tablas Hash', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Tablas Hash?'],
    ['Cuaderno'],
    'Ejercicios de Tablas Hash verificados.'
  ),
  m(4, 'Recursión, Búsqueda Binaria y Ordenamiento eficiente', 'Binaria y Sort', 'Integración', '2,5 h', '#92400e',
    'Divide y vencerás, búsqueda binaria \(O(\log n)\), MergeSort y QuickSort \(O(n\log n)\).',
    ['Recursión, Búsqueda Binaria y Ordenamiento eficiente'],
    ['Resolver ejemplo paso a paso de Binaria y Sort', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Binaria y Sort?'],
    ['Cuaderno'],
    'Ejercicios de Binaria y Sort verificados.'
  ),
  m(5, 'Árboles, Heaps y Grafos (BFS y DFS)', 'Árboles y Grafos', 'Experto', '2,5 h', '#92400e',
    'Recorridos en profundidad (DFS) y anchura (BFS), colas de prioridad (Heaps) y detección de ciclos.',
    ['Árboles, Heaps y Grafos (BFS y DFS)'],
    ['Resolver ejemplo paso a paso de Árboles y Grafos', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Árboles y Grafos?'],
    ['Cuaderno'],
    'Ejercicios de Árboles y Grafos verificados.'
  ),
];
