import { CourseModule, createModule } from '../course-module.model';

const m = createModule;

export const PROBABILIDAD_ESTADISTICA_MODULES: CourseModule[] = [
  m(0, 'Orientación y Puerta de Entrada', 'Orientación', 'Fundamentos', '0,5 h', '#7c3aed',
    'Alcance del curso, conexión con Observabilidad/SLOs y test diagnóstico de 10 preguntas.',
    ['Orientación y Puerta de Entrada'],
    ['Resolver ejemplo paso a paso de Orientación', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Orientación?'],
    ['Cuaderno'],
    'Ejercicios de Orientación verificados.'
  ),
  m(1, 'Espacio muestral, conteo y axiomas de probabilidad', 'Axiomas', 'Fundamentos', '2 h', '#7c3aed',
    'Espacio muestral \(\Omega\), axiomas de Kolmogórov, complemento y regla de la suma.',
    ['Espacio muestral, conteo y axiomas de probabilidad'],
    ['Resolver ejemplo paso a paso de Axiomas', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Axiomas?'],
    ['Cuaderno'],
    'Ejercicios de Axiomas verificados.'
  ),
  m(2, 'Probabilidad condicional, independencia y Teorema de Bayes', 'Bayes', 'Aplicación', '2,5 h', '#7c3aed',
    'Probabilidad condicional \(P(A|B)\), independencia y actualización de creencias con Bayes.',
    ['Probabilidad condicional, independencia y Teorema de Bayes'],
    ['Resolver ejemplo paso a paso de Bayes', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Bayes?'],
    ['Cuaderno'],
    'Ejercicios de Bayes verificados.'
  ),
  m(3, 'Variables aleatorias, esperanza y varianza', 'Esperanza y varianza', 'Aplicación', '2 h', '#7c3aed',
    'Variables aleatorias discretas/continuas, valor esperado \(E[X]\) y varianza \(\operatorname{Var}(X)\).',
    ['Variables aleatorias, esperanza y varianza'],
    ['Resolver ejemplo paso a paso de Esperanza y varianza', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Esperanza y varianza?'],
    ['Cuaderno'],
    'Ejercicios de Esperanza y varianza verificados.'
  ),
  m(4, 'Distribuciones clave: Binomial, Poisson, Exponencial y Normal', 'Distribuciones', 'Aplicación', '2,5 h', '#7c3aed',
    'Modelado de éxitos (Binomial), conteo de llegadas (Poisson), tiempos entre fallos (Exponencial) y errores de medida (Normal).',
    ['Distribuciones clave: Binomial, Poisson, Exponencial y Normal'],
    ['Resolver ejemplo paso a paso de Distribuciones', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Distribuciones?'],
    ['Cuaderno'],
    'Ejercicios de Distribuciones verificados.'
  ),
  m(5, 'Estadística descriptiva y percentiles p50, p95, p99 (SLOs)', 'Percentiles y SLOs', 'Integración', '2 h', '#7c3aed',
    'Media vs mediana, rango intercuartílico y lectura de colas largas mediante percentiles para Observabilidad.',
    ['Estadística descriptiva y percentiles p50, p95, p99 (SLOs)'],
    ['Resolver ejemplo paso a paso de Percentiles y SLOs', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Percentiles y SLOs?'],
    ['Cuaderno'],
    'Ejercicios de Percentiles y SLOs verificados.'
  ),
  m(6, 'Inferencia, intervalos de confianza y pruebas de hipótesis', 'Inferencia', 'Experto', '2,5 h', '#7c3aed',
    'Teorema Central del Límite, intervalos de confianza, p-valor, error Tipo I/II y pruebas A/B.',
    ['Inferencia, intervalos de confianza y pruebas de hipótesis'],
    ['Resolver ejemplo paso a paso de Inferencia', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Inferencia?'],
    ['Cuaderno'],
    'Ejercicios de Inferencia verificados.'
  ),
];
