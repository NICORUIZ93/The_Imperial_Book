import { CourseModule, createModule } from '../course-module.model';

const m = createModule;

export const INSTRUMENTACION_INDUSTRIAL_MODULES: CourseModule[] = [
  m(0, 'Orientación y Puerta de Entrada', 'Orientación', 'Fundamentos', '0,5 h', '#0f766e',
    'Módulo 0 de orientación y diagnóstico sobre señales analógicas y Ley de Ohm.',
    ['Orientación y Puerta de Entrada'],
    ['Resolver procedimiento paso a paso de Orientación'],
    ['¿Qué límite físico o normativo rige Orientación?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Orientación verificados.'
  ),
  m(1, 'Estándar 4-20 mA: por qué corriente y cero vivo', 'Lazo 4-20 mA', 'Fundamentos', '2 h', '#0f766e',
    'Inmunidad a caídas de tensión en cables largos, detección de cable roto (< 4 mA) y cálculo de resistencia de carga.',
    ['Estándar 4-20 mA: por qué corriente y cero vivo'],
    ['Resolver procedimiento paso a paso de Lazo 4-20 mA'],
    ['¿Qué límite físico o normativo rige Lazo 4-20 mA?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Lazo 4-20 mA verificados.'
  ),
  m(2, 'Medición de temperatura: RTD (Pt100), Termopares y compensación de unión fría', 'Temperatura', 'Aplicación', '2 h', '#0f766e',
    'Puentes de 2, 3 y 4 hilos en Pt100, efecto Seebeck y tablas de termopares J/K.',
    ['Medición de temperatura: RTD (Pt100), Termopares y compensación de unión fría'],
    ['Resolver procedimiento paso a paso de Temperatura'],
    ['¿Qué límite físico o normativo rige Temperatura?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Temperatura verificados.'
  ),
  m(3, 'Medición de presión, nivel y caudal (DP, Coriolis, ultrasónico)', 'Presión/Nivel/Flujo', 'Aplicación', '2 h', '#0f766e',
    'Principios físicos, extracción de raíz cuadrada en flujo por placa orificio y compensación hidrostática.',
    ['Medición de presión, nivel y caudal (DP, Coriolis, ultrasónico)'],
    ['Resolver procedimiento paso a paso de Presión/Nivel/Flujo'],
    ['¿Qué límite físico o normativo rige Presión/Nivel/Flujo?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Presión/Nivel/Flujo verificados.'
  ),
  m(4, 'Válvulas de control, actuadores neumáticos e I/P (4-20 mA a 3-15 psi)', 'Válvulas y Actuadores', 'Integración', '2 h', '#0f766e',
    'Características lineal/isoporcentual, posición de falla (*fail-open/fail-close*) y posicionadores.',
    ['Válvulas de control, actuadores neumáticos e I/P (4-20 mA a 3-15 psi)'],
    ['Resolver procedimiento paso a paso de Válvulas y Actuadores'],
    ['¿Qué límite físico o normativo rige Válvulas y Actuadores?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Válvulas y Actuadores verificados.'
  ),
  m(5, 'Lectura de diagramas P&ID (Norma ISA-5.1) y protocolo HART', 'P&ID y HART', 'Integración', '2 h', '#0f766e',
    'Etiquetas (`TIC-101`, `PT-204`), simbología de campo/sala y comunicación digital superpuesta HART.',
    ['Lectura de diagramas P&ID (Norma ISA-5.1) y protocolo HART'],
    ['Resolver procedimiento paso a paso de P&ID y HART'],
    ['¿Qué límite físico o normativo rige P&ID y HART?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de P&ID y HART verificados.'
  ),
  m(6, 'Calibración de transmisores: cero, span, histéresis e incertidumbre', 'Calibración', 'Experto', '2 h', '#0f766e',
    'Ajuste de 5 puntos (0–25–50–75–100 %), error de linealidad y trazabilidad.',
    ['Calibración de transmisores: cero, span, histéresis e incertidumbre'],
    ['Resolver procedimiento paso a paso de Calibración'],
    ['¿Qué límite físico o normativo rige Calibración?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Calibración verificados.'
  ),
];
