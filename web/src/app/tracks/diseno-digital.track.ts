import { CourseModule, createModule } from '../course-module.model';

const m = createModule;

export const DISENO_DIGITAL_MODULES: CourseModule[] = [
  m(0, 'Orientación y Puerta de Entrada', 'Orientación', 'Fundamentos', '0,5 h', '#4f46e5',
    'Módulo 0 de orientación y test diagnóstico de 10 preguntas.',
    ['Orientación y Puerta de Entrada'],
    ['Resolver ejemplo paso a paso de Orientación', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Orientación?'],
    ['Cuaderno'],
    'Ejercicios de Orientación verificados.'
  ),
  m(1, 'Sistemas numéricos: Binario, Hexadecimal y Complemento a 2', 'Binario y C2', 'Fundamentos', '2 h', '#4f46e5',
    'Conversión entre bases, aritmética binaria y representación de negativos en complemento a 2.',
    ['Sistemas numéricos: Binario, Hexadecimal y Complemento a 2'],
    ['Resolver ejemplo paso a paso de Binario y C2', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Binario y C2?'],
    ['Cuaderno'],
    'Ejercicios de Binario y C2 verificados.'
  ),
  m(2, 'Puertas lógicas y Álgebra de Boole', 'Boole', 'Fundamentos', '2 h', '#4f46e5',
    'Puertas AND, OR, NOT, NAND, NOR, XOR; leyes de identidad, absorción y De Morgan.',
    ['Puertas lógicas y Álgebra de Boole'],
    ['Resolver ejemplo paso a paso de Boole', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Boole?'],
    ['Cuaderno'],
    'Ejercicios de Boole verificados.'
  ),
  m(3, 'Mapas de Karnaugh y minimización combinacional', 'Karnaugh', 'Aplicación', '2 h', '#4f46e5',
    'Código Gray en ejes, agrupación en potencias de 2 (1, 2, 4, 8) y condiciones *don\'t care* (`X`).',
    ['Mapas de Karnaugh y minimización combinacional'],
    ['Resolver ejemplo paso a paso de Karnaugh', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Karnaugh?'],
    ['Cuaderno'],
    'Ejercicios de Karnaugh verificados.'
  ),
  m(4, 'Bloques combinacionales: Multiplexores, Decodificadores y Sumadores', 'MUX y Sumadores', 'Aplicación', '2 h', '#4f46e5',
    'Selector MUX, decodificador de direcciones, Half-Adder y Full-Adder con acarreo.',
    ['Bloques combinacionales: Multiplexores, Decodificadores y Sumadores'],
    ['Resolver ejemplo paso a paso de MUX y Sumadores', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de MUX y Sumadores?'],
    ['Cuaderno'],
    'Ejercicios de MUX y Sumadores verificados.'
  ),
  m(5, 'Lógica secuencial: Flip-Flops D, Reloj y Máquinas de Estados (FSM)', 'Flip-Flops y FSM', 'Integración', '2,5 h', '#4f46e5',
    'Latches vs Flip-Flops disparados por flanco, registros, contadores y diagramas Moore vs Mealy.',
    ['Lógica secuencial: Flip-Flops D, Reloj y Máquinas de Estados (FSM)'],
    ['Resolver ejemplo paso a paso de Flip-Flops y FSM', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Flip-Flops y FSM?'],
    ['Cuaderno'],
    'Ejercicios de Flip-Flops y FSM verificados.'
  ),
];
