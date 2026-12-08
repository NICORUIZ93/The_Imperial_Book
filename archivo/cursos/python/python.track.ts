import { CourseModule, createModule } from '../course-module.model';

const m = createModule;

export const PYTHON_MODULES: CourseModule[] = [
  m(0, 'Orientación, entorno Python 3 y Diagnóstico', 'Orientación', 'Fundamentos', '0,5 h', '#2563eb',
    'Instalación de Python 3, entornos virtuales `venv` y puerta de entrada diagnóstica.',
    ['Orientación, entorno Python 3 y Diagnóstico'],
    ['Resolver ejemplo paso a paso de Orientación', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Orientación?'],
    ['Cuaderno'],
    'Ejercicios de Orientación verificados.'
  ),
  m(1, 'Variables, tipos, cadenas y control de flujo', 'Sintaxis base', 'Fundamentos', '1,5 h', '#2563eb',
    'Tipado dinámico fuerte, `f-strings`, condicionales `if/elif/else` y bucles `for`/`while`.',
    ['Variables, tipos, cadenas y control de flujo'],
    ['Resolver ejemplo paso a paso de Sintaxis base', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Sintaxis base?'],
    ['Cuaderno'],
    'Ejercicios de Sintaxis base verificados.'
  ),
  m(2, 'Estructuras de datos: listas, diccionarios, tuplas y sets', 'Estructuras', 'Fundamentos', '2 h', '#2563eb',
    'Indexación, slicing, comprehensions, tablas hash (`dict` y `set`) e inmutabilidad (`tuple`).',
    ['Estructuras de datos: listas, diccionarios, tuplas y sets'],
    ['Resolver ejemplo paso a paso de Estructuras', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Estructuras?'],
    ['Cuaderno'],
    'Ejercicios de Estructuras verificados.'
  ),
  m(3, 'Funciones, módulos y manejo de excepciones', 'Funciones', 'Aplicación', '2 h', '#2563eb',
    'Definición `def`, argumentos por defecto, type hints, importación de módulos y bloques `try/except`.',
    ['Funciones, módulos y manejo de excepciones'],
    ['Resolver ejemplo paso a paso de Funciones', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Funciones?'],
    ['Cuaderno'],
    'Ejercicios de Funciones verificados.'
  ),
  m(4, 'Archivos, JSON, Regex y scripting CLI', 'Archivos y CLI', 'Aplicación', '2 h', '#2563eb',
    'Context managers (`with open(...)`), lectura/escritura JSON, expresiones regulares (`re`) y `argparse`.',
    ['Archivos, JSON, Regex y scripting CLI'],
    ['Resolver ejemplo paso a paso de Archivos y CLI', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Archivos y CLI?'],
    ['Cuaderno'],
    'Ejercicios de Archivos y CLI verificados.'
  ),
  m(5, 'Networking, HTTP y automatización práctica', 'HTTP y sockets', 'Aplicación', '2,5 h', '#2563eb',
    'Clientes HTTP (`urllib`/`requests`), códigos de estado, timeouts obligatorios y sockets TCP básicos.',
    ['Networking, HTTP y automatización práctica'],
    ['Resolver ejemplo paso a paso de HTTP y sockets', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de HTTP y sockets?'],
    ['Cuaderno'],
    'Ejercicios de HTTP y sockets verificados.'
  ),
  m(6, 'Testing con pytest y proyecto CLI verificable', 'Testing pytest', 'Integración', '2 h', '#2563eb',
    'Aserciones limpias con `pytest`, parametrización, mocks simples y empaquetado CLI.',
    ['Testing con pytest y proyecto CLI verificable'],
    ['Resolver ejemplo paso a paso de Testing pytest', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Testing pytest?'],
    ['Cuaderno'],
    'Ejercicios de Testing pytest verificados.'
  ),
];
