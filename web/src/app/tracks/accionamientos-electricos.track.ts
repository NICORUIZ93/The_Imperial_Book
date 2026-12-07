import { CourseModule, createModule } from '../course-module.model';

const m = createModule;

export const ACCIONAMIENTOS_ELECTRICOS_MODULES: CourseModule[] = [
  m(0, 'Orientación y Puerta de Entrada', 'Orientación', 'Fundamentos', '0,5 h', '#1d4ed8',
    'Módulo 0 de orientación y diagnóstico sobre máquinas eléctricas e inversores PWM.',
    ['Orientación y Puerta de Entrada'],
    ['Resolver procedimiento paso a paso de Orientación'],
    ['¿Qué límite físico o normativo rige Orientación?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Orientación verificados.'
  ),
  m(1, 'Dinámica de cargas mecánicas: par constante, cuadrático y potencia constante', 'Cargas Mecánicas', 'Fundamentos', '2 h', '#1d4ed8',
    'Inercia reflejada \(J_{\text{eq}} = J_m + J_L/N^2\), cuadrantes de operación y regeneración.',
    ['Dinámica de cargas mecánicas: par constante, cuadrático y potencia constante'],
    ['Resolver procedimiento paso a paso de Cargas Mecánicas'],
    ['¿Qué límite físico o normativo rige Cargas Mecánicas?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Cargas Mecánicas verificados.'
  ),
  m(2, 'Motores paso a paso (Stepper): micropasos y resonancia', 'Stepper', 'Aplicación', '2 h', '#1d4ed8',
    'Control en lazo abierto por pulsos DIR/STEP, drivers de corriente constante y pérdida de pasos.',
    ['Motores paso a paso (Stepper): micropasos y resonancia'],
    ['Resolver procedimiento paso a paso de Stepper'],
    ['¿Qué límite físico o normativo rige Stepper?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Stepper verificados.'
  ),
  m(3, 'Variadores de frecuencia (VFD): control escalar V/f constante', 'VFD Escalar V/f', 'Aplicación', '2,5 h', '#1d4ed8',
    'Relación tensión/frecuencia para mantener flujo constante, rampa de aceleración y boost de par.',
    ['Variadores de frecuencia (VFD): control escalar V/f constante'],
    ['Resolver procedimiento paso a paso de VFD Escalar V/f'],
    ['¿Qué límite físico o normativo rige VFD Escalar V/f?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de VFD Escalar V/f verificados.'
  ),
  m(4, 'Transformadas de Clarke (αβ) y Park (dq0) para motores AC', 'Clarke y Park', 'Integración', '2,5 h', '#1d4ed8',
    'Desacoplamiento de corrientes trifásicas en flujo (\(I_d\)) y par (\(I_q\)).',
    ['Transformadas de Clarke (αβ) y Park (dq0) para motores AC'],
    ['Resolver procedimiento paso a paso de Clarke y Park'],
    ['¿Qué límite físico o normativo rige Clarke y Park?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Clarke y Park verificados.'
  ),
  m(5, 'Control Vectorial Orientado al Campo (FOC) en PMSM e inducción', 'Control FOC', 'Experto', '2,5 h', '#1d4ed8',
    'Lazos en cascada: corriente \(I_d/I_q\) interno, velocidad medio y posición externo.',
    ['Control Vectorial Orientado al Campo (FOC) en PMSM e inducción'],
    ['Resolver procedimiento paso a paso de Control FOC'],
    ['¿Qué límite físico o normativo rige Control FOC?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Control FOC verificados.'
  ),
  m(6, 'Sensores de posición (Encoders, Resolvers) y control Sensorless', 'Encoders/Sensorless', 'Experto', '2 h', '#1d4ed8',
    'Lectura en cuadratura A/B/Z, resolución e interpolación, y observadores de FEM.',
    ['Sensores de posición (Encoders, Resolvers) y control Sensorless'],
    ['Resolver procedimiento paso a paso de Encoders/Sensorless'],
    ['¿Qué límite físico o normativo rige Encoders/Sensorless?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Encoders/Sensorless verificados.'
  ),
  m(7, 'Dimensionamiento, protecciones y puesta en marcha de un accionamiento', 'Dimensionamiento', 'Experto', '2 h', '#1d4ed8',
    'Selección térmica RMS del motor, resistencias de frenado y filtros dv/dt.',
    ['Dimensionamiento, protecciones y puesta en marcha de un accionamiento'],
    ['Resolver procedimiento paso a paso de Dimensionamiento'],
    ['¿Qué límite físico o normativo rige Dimensionamiento?'],
    ['Cuaderno', 'Python 3'],
    'Ejercicios de Dimensionamiento verificados.'
  ),
];
