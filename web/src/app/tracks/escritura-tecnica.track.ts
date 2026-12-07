import { CourseModule, createModule } from '../course-module.model';

const m = createModule;

export const ESCRITURA_TECNICA_MODULES: CourseModule[] = [
  m(0, 'Orientación y Diagnóstico de Comunicación Técnica', 'Orientación', 'Fundamentos', '0,5 h', '#b45309',
    'Módulo 0 de orientación y puerta de entrada diagnóstica de 10 preguntas.',
    ['Orientación y Diagnóstico de Comunicación Técnica'],
    ['Resolver ejemplo paso a paso de Orientación', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Orientación?'],
    ['Cuaderno'],
    'Ejercicios de Orientación verificados.'
  ),
  m(1, 'READMEs reproducibles y guías operativas (Runbooks)', 'README y Runbooks', 'Fundamentos', '1,5 h', '#b45309',
    'Estructura mínima para que cualquier persona arranque un proyecto o resuelva una alerta a las 3 a.m.',
    ['READMEs reproducibles y guías operativas (Runbooks)'],
    ['Resolver ejemplo paso a paso de README y Runbooks', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de README y Runbooks?'],
    ['Cuaderno'],
    'Ejercicios de README y Runbooks verificados.'
  ),
  m(2, 'Architecture Decision Records (ADRs)', 'ADRs', 'Aplicación', '1,5 h', '#b45309',
    'Registrar decisiones de diseño con Contexto, Opciones evaluadas, Decisión y Consecuencias.',
    ['Architecture Decision Records (ADRs)'],
    ['Resolver ejemplo paso a paso de ADRs', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de ADRs?'],
    ['Cuaderno'],
    'Ejercicios de ADRs verificados.'
  ),
  m(3, 'Informes de Pentest y Auditoría de Seguridad', 'Informes Pentest', 'Aplicación', '2 h', '#b45309',
    'Resumen ejecutivo de impacto de negocio y sección técnica reproducible (PoC, CVSS, remediación).',
    ['Informes de Pentest y Auditoría de Seguridad'],
    ['Resolver ejemplo paso a paso de Informes Pentest', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Informes Pentest?'],
    ['Cuaderno'],
    'Ejercicios de Informes Pentest verificados.'
  ),
  m(4, 'Postmortems sin culpables (Blameless Postmortems)', 'Postmortems', 'Integración', '1,5 h', '#b45309',
    'Línea de tiempo exacta, causa raíz sistémica, factores contribuyentes y acciones preventivas con dueño y fecha.',
    ['Postmortems sin culpables (Blameless Postmortems)'],
    ['Resolver ejemplo paso a paso de Postmortems', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Postmortems?'],
    ['Cuaderno'],
    'Ejercicios de Postmortems verificados.'
  ),
  m(5, 'Especificaciones técnicas (RFC internos) y síntesis ejecutiva', 'RFCs internos', 'Integración', '1,5 h', '#b45309',
    'Propuestas de diseño antes de codificar grandes cambios y resúmenes en pirámide invertida.',
    ['Especificaciones técnicas (RFC internos) y síntesis ejecutiva'],
    ['Resolver ejemplo paso a paso de RFCs internos', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de RFCs internos?'],
    ['Cuaderno'],
    'Ejercicios de RFCs internos verificados.'
  ),
];
