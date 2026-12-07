import { CourseModule, createModule } from '../course-module.model';

const m = createModule;

export const FISICA_EM_MODULES: CourseModule[] = [
  m(0, 'Orientación y Puerta de Entrada', 'Orientación', 'Fundamentos', '0,5 h', '#0f766e',
    'Módulo 0 de orientación y test diagnóstico de 10 preguntas sobre vectores y derivadas.',
    ['Orientación y Puerta de Entrada'],
    ['Resolver ejemplo paso a paso de Orientación', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Orientación?'],
    ['Cuaderno'],
    'Ejercicios de Orientación verificados.'
  ),
  m(1, 'Carga eléctrica, Ley de Coulomb y Campo Eléctrico', 'Coulomb y Campo E', 'Fundamentos', '2 h', '#0f766e',
    'Fuerza electrostática \(F = k\frac{q_1 q_2}{r^2}\) y campo \(\mathbf{E} = \mathbf{F}/q_0\).',
    ['Carga eléctrica, Ley de Coulomb y Campo Eléctrico'],
    ['Resolver ejemplo paso a paso de Coulomb y Campo E', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Coulomb y Campo E?'],
    ['Cuaderno'],
    'Ejercicios de Coulomb y Campo E verificados.'
  ),
  m(2, 'Potencial eléctrico y Capacitancia (origen de i = C dv/dt)', 'Potencial y C', 'Aplicación', '2 h', '#0f766e',
    'Diferencia de potencial \(V = -\int \mathbf{E}\cdot d\mathbf{l}\), condensador de placas paralelas \(C = \varepsilon A/d\).',
    ['Potencial eléctrico y Capacitancia (origen de i = C dv/dt)'],
    ['Resolver ejemplo paso a paso de Potencial y C', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Potencial y C?'],
    ['Cuaderno'],
    'Ejercicios de Potencial y C verificados.'
  ),
  m(3, 'Corriente, densidad de corriente y campo magnético (Biot-Savart)', 'Campo B', 'Aplicación', '2 h', '#0f766e',
    'Fuerza de Lorentz \(\mathbf{F} = q(\mathbf{E} + \mathbf{v}\times\mathbf{B})\) y regla de la mano derecha.',
    ['Corriente, densidad de corriente y campo magnético (Biot-Savart)'],
    ['Resolver ejemplo paso a paso de Campo B', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Campo B?'],
    ['Cuaderno'],
    'Ejercicios de Campo B verificados.'
  ),
  m(4, 'Ley de Faraday, Ley de Lenz e Inductancia (origen de v = L di/dt)', 'Faraday y L', 'Integración', '2,5 h', '#0f766e',
    'Flujo magnético \(\Phi_B\), fuerza electromotriz inducida \(\mathcal{E} = -N\frac{d\Phi_B}{dt}\) e inductancia \(L\).',
    ['Ley de Faraday, Ley de Lenz e Inductancia (origen de v = L di/dt)'],
    ['Resolver ejemplo paso a paso de Faraday y L', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Faraday y L?'],
    ['Cuaderno'],
    'Ejercicios de Faraday y L verificados.'
  ),
  m(5, 'Ondas electromagnéticas, ruido EMI y líneas de transmisión', 'EMI y Líneas', 'Integración', '1,5 h', '#0f766e',
    'Acoplamiento capacitivo/inductivo en PCBs y velocidad de propagación de señales.',
    ['Ondas electromagnéticas, ruido EMI y líneas de transmisión'],
    ['Resolver ejemplo paso a paso de EMI y Líneas', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de EMI y Líneas?'],
    ['Cuaderno'],
    'Ejercicios de EMI y Líneas verificados.'
  ),
];
