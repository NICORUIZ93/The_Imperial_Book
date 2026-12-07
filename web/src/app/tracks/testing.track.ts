import { CourseModule, createModule } from '../course-module.model';

const m = createModule;

export const TESTING_MODULES: CourseModule[] = [
  m(0, 'Orientación y Puerta de Entrada', 'Orientación', 'Fundamentos', '0,5 h', '#15803d',
    'Módulo 0 de orientación y test diagnóstico de 10 preguntas.',
    ['Orientación y Puerta de Entrada'],
    ['Resolver ejemplo paso a paso de Orientación', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Orientación?'],
    ['Cuaderno'],
    'Ejercicios de Orientación verificados.'
  ),
  m(1, 'Anatomía de un test: Arrange-Act-Assert y casos borde', 'AAA y Casos Borde', 'Fundamentos', '1,5 h', '#15803d',
    'Estructura AAA (*Arrange, Act, Assert*), partición de equivalencias y valores límite.',
    ['Anatomía de un test: Arrange-Act-Assert y casos borde'],
    ['Resolver ejemplo paso a paso de AAA y Casos Borde', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de AAA y Casos Borde?'],
    ['Cuaderno'],
    'Ejercicios de AAA y Casos Borde verificados.'
  ),
  m(2, 'Pirámide de pruebas: Unitarias, Integración y E2E', 'Pirámide', 'Aplicación', '1,5 h', '#15803d',
    'Velocidad, costo de mantenimiento y qué probar en cada nivel sin duplicar esfuerzos.',
    ['Pirámide de pruebas: Unitarias, Integración y E2E'],
    ['Resolver ejemplo paso a paso de Pirámide', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Pirámide?'],
    ['Cuaderno'],
    'Ejercicios de Pirámide verificados.'
  ),
  m(3, 'Dobles de prueba: Stubs, Fakes, Spies y Mocks sin abuso', 'Dobles y Mocks', 'Aplicación', '2 h', '#15803d',
    'Cuándo aislar dependencias externas (reloj, pasarela de pago) y cómo evitar pruebas acopladas a implementación.',
    ['Dobles de prueba: Stubs, Fakes, Spies y Mocks sin abuso'],
    ['Resolver ejemplo paso a paso de Dobles y Mocks', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Dobles y Mocks?'],
    ['Cuaderno'],
    'Ejercicios de Dobles y Mocks verificados.'
  ),
  m(4, 'Pruebas de Integración, Contratos y Bases de Datos', 'Integración', 'Integración', '2 h', '#15803d',
    'Pruebas contra BD real efímera, aislamiento entre tests y validación de contratos API.',
    ['Pruebas de Integración, Contratos y Bases de Datos'],
    ['Resolver ejemplo paso a paso de Integración', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Integración?'],
    ['Cuaderno'],
    'Ejercicios de Integración verificados.'
  ),
  m(5, 'TDD práctico y pruebas en CI', 'TDD y CI', 'Integración', '1,5 h', '#15803d',
    'Ciclo Rojo-Verde-Refactor y métricas útiles (confianza ante refactorización, no cobertura vacía).',
    ['TDD práctico y pruebas en CI'],
    ['Resolver ejemplo paso a paso de TDD y CI', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de TDD y CI?'],
    ['Cuaderno'],
    'Ejercicios de TDD y CI verificados.'
  ),
];
