import { CourseModule, createModule } from '../course-module.model';

const m = createModule;

export const INGLES_TECNICO_MODULES: CourseModule[] = [
  m(0, 'Orientación y Diagnóstico de Lectura Técnica', 'Orientación', 'Fundamentos', '0,5 h', '#0f766e',
    'Módulo 0 de orientación y puerta de entrada diagnóstica de 10 preguntas en inglés técnico.',
    ['Orientación y Diagnóstico de Lectura Técnica'],
    ['Resolver ejemplo paso a paso de Orientación', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Orientación?'],
    ['Cuaderno'],
    'Ejercicios de Orientación verificados.'
  ),
  m(1, 'Anatomía de un Stack Trace y mensajes de error', 'Stack Traces', 'Fundamentos', '1,5 h', '#0f766e',
    'Lectura rápida de excepciones, códigos de salida, causas raíz y falsos cognados en consola.',
    ['Anatomía de un Stack Trace y mensajes de error'],
    ['Resolver ejemplo paso a paso de Stack Traces', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Stack Traces?'],
    ['Cuaderno'],
    'Ejercicios de Stack Traces verificados.'
  ),
  m(2, 'Lectura eficiente de Documentación Oficial y APIs', 'Docs y APIs', 'Aplicación', '1,5 h', '#0f766e',
    'Estrategia de escaneo para MDN, Spring Docs, Kubernetes Docs y man pages (`Synopsis`, `Flags`, `Caveats`).',
    ['Lectura eficiente de Documentación Oficial y APIs'],
    ['Resolver ejemplo paso a paso de Docs y APIs', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Docs y APIs?'],
    ['Cuaderno'],
    'Ejercicios de Docs y APIs verificados.'
  ),
  m(3, 'Datasheets, RFCs y palabras clave normativas (MUST, SHOULD, MAY)', 'RFCs y Datasheets', 'Aplicación', '1,5 h', '#0f766e',
    'Interpretación exacta de requisitos RFC 2119 y hojas de datos de componentes electrónicos.',
    ['Datasheets, RFCs y palabras clave normativas (MUST, SHOULD, MAY)'],
    ['Resolver ejemplo paso a paso de RFCs y Datasheets', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de RFCs y Datasheets?'],
    ['Cuaderno'],
    'Ejercicios de RFCs y Datasheets verificados.'
  ),
  m(4, 'Verbos técnicos y redacción concisa en Pull Requests e Issues', 'PRs e Issues', 'Integración', '1,5 h', '#0f766e',
    'Vocabulario activo para describir bugs (`Steps to reproduce`, `Expected`, `Actual`), commits y revisiones.',
    ['Verbos técnicos y redacción concisa en Pull Requests e Issues'],
    ['Resolver ejemplo paso a paso de PRs e Issues', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de PRs e Issues?'],
    ['Cuaderno'],
    'Ejercicios de PRs e Issues verificados.'
  ),
  m(5, 'Vocabulario de Arquitectura, Cloud y Seguridad', 'Glosario Cloud/Sec', 'Integración', '1,5 h', '#0f766e',
    'Términos clave de sistemas distribuidos y seguridad (`Stateless`, `Idempotency`, `Blast radius`, `Least privilege`).',
    ['Vocabulario de Arquitectura, Cloud y Seguridad'],
    ['Resolver ejemplo paso a paso de Glosario Cloud/Sec', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Glosario Cloud/Sec?'],
    ['Cuaderno'],
    'Ejercicios de Glosario Cloud/Sec verificados.'
  ),
];
