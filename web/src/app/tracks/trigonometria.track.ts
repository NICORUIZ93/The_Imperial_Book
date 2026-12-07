import { CourseModule, createModule } from '../course-module.model';

const m = createModule;

export const TRIGONOMETRIA_MODULES: CourseModule[] = [
  m(0, 'Orientación y Puerta de Entrada', 'Orientación', 'Fundamentos', '0,5 h', '#0284c7',
    'Módulo 0 de orientación y test diagnóstico de 10 preguntas sobre triángulos y álgebra.',
    ['Orientación y Puerta de Entrada'],
    ['Resolver ejemplo paso a paso de Orientación', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Orientación?'],
    ['Cuaderno'],
    'Ejercicios de Orientación verificados.'
  ),
  m(1, 'Radianes y el Círculo Unitario', 'Radianes', 'Fundamentos', '2 h', '#0284c7',
    'Definición geométrica de radián (\(s = r\theta\)) y coordenadas \((\cos\theta, \sin\theta)\) en el círculo de radio 1.',
    ['Radianes y el Círculo Unitario'],
    ['Resolver ejemplo paso a paso de Radianes', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Radianes?'],
    ['Cuaderno'],
    'Ejercicios de Radianes verificados.'
  ),
  m(2, 'Ondas senoidales: amplitud, frecuencia y desfase', 'Senoides', 'Aplicación', '2 h', '#0284c7',
    'Lectura y graficación de \(A\sin(\omega t + \phi)\) y relación entre \(T, f, \omega\).',
    ['Ondas senoidales: amplitud, frecuencia y desfase'],
    ['Resolver ejemplo paso a paso de Senoides', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Senoides?'],
    ['Cuaderno'],
    'Ejercicios de Senoides verificados.'
  ),
  m(3, 'Identidades trigonométricas fundamentales', 'Identidades', 'Aplicación', '2 h', '#0284c7',
    'Identidad pitagórica \(\sin^2\theta + \cos^2\theta = 1\), suma de ángulos y ángulo doble/mitad.',
    ['Identidades trigonométricas fundamentales'],
    ['Resolver ejemplo paso a paso de Identidades', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Identidades?'],
    ['Cuaderno'],
    'Ejercicios de Identidades verificados.'
  ),
  m(4, 'Rectas, pendientes y distancia en geometría analítica', 'Rectas y distancia', 'Aplicación', '1,5 h', '#0284c7',
    'Distancia euclidiana, punto medio, rectas paralelas/perpendiculares (\(m_1 m_2 = -1\)).',
    ['Rectas, pendientes y distancia en geometría analítica'],
    ['Resolver ejemplo paso a paso de Rectas y distancia', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Rectas y distancia?'],
    ['Cuaderno'],
    'Ejercicios de Rectas y distancia verificados.'
  ),
  m(5, 'Cónicas: circunferencia, elipse, parábola e hipérbola', 'Cónicas', 'Integración', '2 h', '#0284c7',
    'Ecuaciones canónicas y completación de cuadrados para identificar curvas en el plano.',
    ['Cónicas: circunferencia, elipse, parábola e hipérbola'],
    ['Resolver ejemplo paso a paso de Cónicas', 'Completar verificación autónoma'],
    ['¿Qué condición valida el método de Cónicas?'],
    ['Cuaderno'],
    'Ejercicios de Cónicas verificados.'
  ),
];
