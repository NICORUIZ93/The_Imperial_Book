import { CourseModule, createModule as m } from '../course-module.model';

export const CALCULO_MODULES: CourseModule[] = [
  m(0, 'Funciones, tasas de cambio e intuición gráfica desde cero', 'Funciones y tasas', 'Fundamentos', '2 h', '#475569',
    'Construye la base algebraica y visual del cálculo: entiende qué es una función, interpreta dominio y rango en gráficas, mide tasas de cambio promedio y verifica todo en Python con SymPy y NumPy.',
    [
      'Qué es una función, dominio, rango y lectura visual de gráficas en el plano',
      'Pendiente como tasa de cambio promedio en funciones lineales y no lineales',
      'Entorno de verificación matemática en Python con SymPy y NumPy',
    ],
    [
      'Calcula tasas de cambio promedio de una curva cuadrática en intervalos cada vez más cortos',
      'Verifica evaluación simbólica y numérica de funciones con Python, SymPy y NumPy',
    ],
    [
      '¿Qué diferencia hay entre la pendiente constante de una recta y la tasa promedio de una curva?',
      '¿Por qué usar Python con SymPy en paralelo al cálculo manual acelera el aprendizaje?',
    ],
    ['Python 3', 'SymPy', 'NumPy'],
    'Script verificador de funciones, tasas promedio y entorno Python + SymPy/NumPy listo.'),
  m(1, 'Límites, formas indeterminadas y continuidad', 'Límites y continuidad', 'Fundamentos', '2 h 30 min', '#475569',
    'Domina la piedra angular del cálculo: el límite como comportamiento cercano a un punto, límites laterales, indeterminaciones 0/0 resueltas por álgebra y continuidad comprobada con SymPy.',
    [
      'El concepto de límite: acercarse arbitrariamente sin exigir evaluar en el punto',
      'Límites laterales, asíntotas y resolución algebraica de la forma indeterminada 0/0',
      'Continuidad en un punto e intervalo, y verificación exacta con sympy.limit',
    ],
    [
      'Resuelve indeterminaciones 0/0 factorizando y racionalizando a mano y contrasta con sympy.limit',
      'Comprueba continuidad lateral en funciones a trozos como ReLU y escalón',
    ],
    [
      '¿Por qué puede existir el límite en x = a aunque f(a) esté indefinida o tenga otro valor?',
      '¿Qué tres condiciones exige la continuidad matemática en un punto a?',
    ],
    ['Python 3', 'SymPy', 'NumPy'],
    'Cuaderno de límites resueltos analíticamente y validados con sympy.limit.'),
  m(2, 'La derivada: de la recta secante a la tasa de cambio instantánea', 'Derivadas y reglas', 'Aplicación', '2 h 30 min', '#475569',
    'Conecta el límite del cociente incremental con la recta tangente, domina las reglas de derivación (potencia, producto, cociente) y deriva exponenciales, logaritmos y trigonométricas.',
    [
      'Del cociente incremental (recta secante) a la derivada como límite (recta tangente)',
      'Reglas fundamentales de derivación: constantes, potencias, sumas, producto y cociente',
      'Derivadas de funciones exponenciales, logarítmicas y trigonométricas en SymPy',
    ],
    [
      'Deriva desde la definición formal con sympy.limit y confirma igualdad con sympy.diff',
      'Calcula derivadas de productos, cocientes y funciones sigmoides/exponenciales',
    ],
    [
      '¿Por qué la derivada del producto u*v es u\'v + uv\' y no simplemente u\'*v\'?',
      '¿Qué propiedad única hace a e^x indispensable en modelado y aprendizaje automático?',
    ],
    ['Python 3', 'SymPy'],
    'Script verificador de cociente incremental, reglas básicas y derivadas elementales.'),
  m(3, 'Regla de la cadena, diferenciación implícita y aproximación lineal', 'Cadena, implícita y Taylor', 'Aplicación', '3 h', '#475569',
    'Descompón funciones anidadas con la regla de la cadena (motor de backpropagation en redes neuronales), resuelve curvas implícitas y aproxima funciones con rectas tangentes y Taylor.',
    [
      'Regla de la cadena paso a paso para funciones compuestas (base de backpropagation)',
      'Derivación implícita y tasas relacionadas para magnitudes acopladas en el tiempo',
      'Aproximación lineal por tangente y polinomios de Taylor (sympy.series)',
    ],
    [
      'Aplica regla de la cadena en composiciones multicapa y verifica numéricamente frente a sympy.diff',
      'Genera expansiones de Taylor con sympy.series y mide el error de aproximación cerca del centro',
    ],
    [
      '¿Cómo conecta la regla de la cadena con el algoritmo de backpropagation en redes neuronales?',
      '¿Cuándo resulta imprescindible usar derivación implícita en lugar de despejar y = f(x)?',
    ],
    ['Python 3', 'SymPy', 'NumPy'],
    'Laboratorio de regla de la cadena, tasas implícitas y aproximación polinómica de Taylor.'),
  m(4, 'Extremos, concavidad y optimización en una variable', 'Optimización 1D', 'Integración', '3 h', '#475569',
    'Localiza y clasifica máximos, mínimos y puntos de inflexión usando primera y segunda derivada, y resuelve problemas aplicados de optimización de costos y pérdidas en Python.',
    [
      'Puntos críticos y criterio de la primera derivada para localizar máximos y mínimos',
      'Segunda derivada, concavidad, puntos de inflexión y extremos en intervalos cerrados',
      'Problemas reales de optimización en ingeniería y ajuste de parámetros con Python',
    ],
    [
      'Encuentra extremos globales en un intervalo cerrado comprobando críticos y fronteras',
      'Formula y minimiza una función de costo cuadrática de ingeniería con SymPy y NumPy',
    ],
    [
      '¿Por qué un punto con f\'(c) = 0 puede no ser ni máximo ni mínimo?',
      '¿Qué indica una segunda derivada positiva sobre la concavidad y la estabilidad de un mínimo?',
    ],
    ['Python 3', 'SymPy', 'NumPy'],
    'Resolución analítica y numérica de problemas de optimización con verificación de extremos.'),
  m(5, 'La integral: acumulación, sumas de Riemann y Teorema Fundamental', 'Integrales y Riemann', 'Integración', '3 h', '#475569',
    'Comprende la integral como suma continua de pequeños incrementos, une el área bajo la curva con las antiderivadas mediante el Teorema Fundamental y compara integración numérica con simbólica.',
    [
      'Área bajo la curva y sumas de Riemann: sumar rectángulos cada vez más finos',
      'Antiderivadas e integral definida mediante el Teorema Fundamental del Cálculo',
      'Integración numérica (trapecio/Simpson en NumPy) frente a integración simbólica en SymPy',
    ],
    [
      'Implementa sumas de Riemann en NumPy y observa su convergencia hacia sympy.integrate',
      'Aplica el Teorema Fundamental para calcular desplazamientos y acumulados exactos',
    ],
    [
      '¿Cómo invierte el Teorema Fundamental del Cálculo la operación de derivar?',
      '¿Cuándo necesitas recurrir a integración numérica en lugar de una antiderivada cerrada?',
    ],
    ['Python 3', 'SymPy', 'NumPy'],
    'Comparador de sumas de Riemann, regla del trapecio en NumPy e integral simbólica SymPy.'),
  m(6, 'Técnicas de integración, valor esperado e integrales impropias', 'Integración y probabilidad', 'Experto', '3 h 30 min', '#475569',
    'Domina sustitución e integración por partes, evalúa integrales impropias convergentes hacia el infinito y conecta directamente las integrales con distribuciones de probabilidad y valor esperado en ML.',
    [
      'Cambio de variable (sustitución) e integración por partes paso a paso',
      'Integrales impropias y convergencia hacia el infinito en colas y probabilidades',
      'Valor promedio, área entre curvas y conexión con densidad de probabilidad en ML',
    ],
    [
      'Resuelve integrales por sustitución y por partes verificando el resultado derivando con SymPy',
      'Verifica normalización y esperanza matemática de una distribución exponencial continua',
    ],
    [
      '¿Por qué al usar cambio de variable en una integral definida conviene actualizar también los límites?',
      '¿Qué condición debe cumplir una función de densidad de probabilidad f(x) sobre todo su dominio?',
    ],
    ['Python 3', 'SymPy', 'NumPy'],
    'Cuaderno de técnicas de integración, integrales impropias y esperanza continua verificada.'),
  m(7, 'Gradientes, Jacobianos, optimización (gradient descent) y ecuaciones diferenciales básicas', 'Gradientes, Descent y EDOs', 'Experto', '3 h 30 min', '#475569',
    'Da el salto al cálculo multivariable y dinámico para software e IA: calcula derivadas parciales, gradientes y Jacobianos, programa Gradient Descent desde cero y resuelve EDOs separables.',
    [
      'Derivadas parciales, vector gradiente ∇f y dirección de máximo ascenso',
      'Matriz Jacobiana, regla de la cadena multivariable y algoritmo de Gradient Descent en NumPy',
      'Ecuaciones diferenciales ordinarias básicas (EDOs separables y crecimiento/decaimiento exponencial)',
    ],
    [
      'Implementa Gradient Descent en NumPy para minimizar una función multivariable verificando contra el gradiente simbólico',
      'Calcula una matriz Jacobiana con SymPy y resuelve una EDO de decaimiento con dsolve',
    ],
    [
      '¿Por qué el algoritmo de Gradient Descent da pasos en dirección opuesta al vector gradiente (-∇f)?',
      '¿Qué representa cada fila de una matriz Jacobiana para una transformación vectorial?',
    ],
    ['Python 3', 'SymPy', 'NumPy'],
    'Optimizador Gradient Descent en NumPy, Jacobiano multivariable y modelo EDO verificado.'),
];
