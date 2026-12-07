import { CourseModule, createModule } from '../course-module.model';

const m = createModule;

export const ANALISIS_DATOS_MODULES: CourseModule[] = [
  m(0, 'Orientación y Puerta de Entrada', 'Orientación', 'Fundamentos', '0,5 h', '#0284c7',
    'Módulo 0 de orientación y test diagnóstico de 10 preguntas.',
    ['Orientación y Puerta de Entrada'],
    ['Resolver ejemplo paso a paso de Orientación', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Orientación?'],
    ['Cuaderno'],
    'Ejercicios de Orientación verificados.'
  ),
  m(1, 'Tablas y DataFrames: selección, filtros e inspección', 'DataFrames', 'Fundamentos', '2 h', '#0284c7',
    'Carga de CSV/JSON, inspección de tipos (`dtypes`), filtrado booleano y selección por columnas.',
    ['Tablas y DataFrames: selección, filtros e inspección'],
    ['Resolver ejemplo paso a paso de DataFrames', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de DataFrames?'],
    ['Cuaderno'],
    'Ejercicios de DataFrames verificados.'
  ),
  m(2, 'Limpieza de datos: nulos, duplicados y tipos', 'Limpieza', 'Aplicación', '2 h', '#0284c7',
    'Estrategias ante `NaN` (eliminar vs imputar con criterio), parseo de fechas ISO y normalización de texto.',
    ['Limpieza de datos: nulos, duplicados y tipos'],
    ['Resolver ejemplo paso a paso de Limpieza', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Limpieza?'],
    ['Cuaderno'],
    'Ejercicios de Limpieza verificados.'
  ),
  m(3, 'Agrupaciones (GroupBy), pivotes y cruces (Merge)', 'GroupBy y Merge', 'Aplicación', '2 h', '#0284c7',
    'Split-Apply-Combine (`groupby`), tablas dinámicas y uniones tipo SQL (`merge`).',
    ['Agrupaciones (GroupBy), pivotes y cruces (Merge)'],
    ['Resolver ejemplo paso a paso de GroupBy y Merge', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de GroupBy y Merge?'],
    ['Cuaderno'],
    'Ejercicios de GroupBy y Merge verificados.'
  ),
  m(4, 'Series temporales y ventanas móviles', 'Series temporales', 'Integración', '2 h', '#0284c7',
    'Índices de tiempo, remuestreo (`resample` diario/mensual) y promedios móviles para suavizar ruido.',
    ['Series temporales y ventanas móviles'],
    ['Resolver ejemplo paso a paso de Series temporales', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Series temporales?'],
    ['Cuaderno'],
    'Ejercicios de Series temporales verificados.'
  ),
  m(5, 'Visualización efectiva y detección de sesgos', 'Visualización', 'Integración', '1,5 h', '#0284c7',
    'Elección de gráfico (barras, líneas, histograma, dispersión) y ejes honestos sin truncar.',
    ['Visualización efectiva y detección de sesgos'],
    ['Resolver ejemplo paso a paso de Visualización', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Visualización?'],
    ['Cuaderno'],
    'Ejercicios de Visualización verificados.'
  ),
];
