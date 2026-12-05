import { CourseModule, createModule } from '../course-module.model';

// Cálculo — de cero a experto. Cada módulo m(N) corresponde a
// web/public/content/calculo/modulo-N.md. Las fórmulas se escriben en TeX
// (\(...\) y \[...\]) y el visor las renderiza con KaTeX. El código de
// verificación es Python + SymPy, igual que en el curso de Control.
const m = createModule;

export const CALCULO_MODULES: CourseModule[] = [
  m(0,
    'Cómo estudiar Cálculo',
    'Cómo estudiar',
    'Fundamentos', '0,5 h', '#475569',
    'Cómo está armado el curso, los prerrequisitos (álgebra, funciones, trigonometría) y cómo montar Python/SymPy para verificar cada resultado.',
    ['El mapa del curso y el orden de estudio', 'Prerrequisitos y dónde repasarlos', 'El método: a mano y luego verificar'],
    ['Ejecuta el verificador de entorno e imprime la versión de SymPy', 'Deriva 3x^2 a mano y confírmalo con diff', 'Copia el plan de módulos en tu cuaderno'],
    ['¿Por qué el orden de los módulos es acumulativo?', '¿Qué prerrequisito sientes más flojo y dónde lo repasas?'],
    ['Python 3', 'SymPy'],
    'Entorno listo y plan de estudio personal de los módulos.'
  ),
  m(1,
    'Límites y continuidad',
    'Límites',
    'Fundamentos', '3 h', '#1d4ed8',
    'El límite como "acercarse a", el caso indeterminado 0/0, límites laterales y la definición de continuidad, todo verificado con SymPy.',
    ['¿Qué es un límite?', 'El caso indeterminado 0/0 (factorizar y cancelar)', 'Límites laterales y cuándo no existe', 'Continuidad en un punto'],
    ['Calcula lim(x->3) (x^2-9)/(x-3) factorizando y verifica con SymPy', 'Muestra que lim(x->0) |x|/x no existe usando los laterales', 'Comprueba que x^2 es continua en x=2'],
    ['¿Por qué un límite puede existir aunque f(a) no esté definida?', '¿Qué significa que 0/0 sea una forma indeterminada?'],
    ['Python 3', 'SymPy'],
    'Hoja de límites resuelta a mano y verificada con SymPy.'
  ),
  m(2,
    'La derivada como razón de cambio y reglas de derivación',
    'Derivadas y reglas',
    'Aplicación', '4 h', '#1d4ed8',
    'Conecta la pendiente tangente mediante el límite del cociente incremental, domina producto, cociente, cadena y derivación implícita con verificación SymPy.',
    ['Cociente incremental y definición formal de derivada', 'Reglas de potencia, producto y cociente', 'Regla de la cadena y derivación implícita (sp.idiff)'],
    [
      'Verifica la definición formal de derivada con sp.limit frente a sp.diff',
      'Deriva funciones producto y cociente comparando cálculo manual con sp.factor',
      'Aplica regla de la cadena y halla pendientes implícitas con sp.idiff',
    ],
    ['¿Por qué la derivada del producto u*v no es u\'*v\'?', '¿Cómo funciona la regla de la cadena en funciones compuestas?'],
    ['Python 3', 'SymPy'],
    'Cuaderno de derivadas manuales comprobadas simbólicamente con derivadas_check.py.'
  ),
  m(3,
    'Aplicaciones de la derivada: extremos, optimización y Taylor',
    'Optimización y Taylor',
    'Integración', '4 h', '#1d4ed8',
    'Clasifica máximos, mínimos y puntos de inflexión, resuelve problemas de optimización con restricciones reales y construye aproximaciones polinómicas de Taylor.',
    ['Puntos críticos, concavidad y criterio de la segunda derivada', 'Optimización aplicada con restricciones en intervalos cerrados', 'Aproximación lineal y polinomios de Taylor (sp.series)'],
    [
      'Localiza puntos críticos y clasifícalos evaluando el signo de la segunda derivada',
      'Formula y resuelve un problema de optimización con ligadura validando extremos del dominio',
      'Genera un polinomio de Taylor con sp.series y mide el error numérico frente al valor exacto',
    ],
    ['¿Por qué debes comprobar también los extremos del intervalo [a, b] al buscar un óptimo global?', '¿Por qué un polinomio de Taylor centrado en 0 pierde precisión lejos de 0?'],
    ['Python 3', 'SymPy'],
    'Informe de optimización resuelta analíticamente y aproximaciones de Taylor verificadas.'
  ),
  m(4,
    'Integrales, Teorema Fundamental y cálculo multivariable básico',
    'Integrales y gradiente',
    'Integración', '4 h 30 min', '#1d4ed8',
    'Une sumas de Riemann y antiderivadas mediante el Teorema Fundamental del Cálculo, integra por sustitución y aplica derivadas parciales con descenso de gradiente.',
    ['Sumas de Riemann, integral definida y Teorema Fundamental', 'Cambio de variable (sustitución) y valor promedio integral', 'Derivadas parciales, gradiente y descenso hacia el mínimo'],
    [
      'Compara una suma de Riemann con sp.integrate en un intervalo cerrado',
      'Resuelve integrales mediante sustitución actualizando los límites de integración',
      'Calcula el vector gradiente con SymPy y ejecuta pasos iterativos de descenso de gradiente',
    ],
    ['¿Qué relación une a la integral definida con las antiderivadas en el Teorema Fundamental?', '¿Hacia dónde apunta el vector gradiente ∇f en una función multivariable?'],
    ['Python 3', 'SymPy'],
    'Script integrales_gradiente.py verificando Riemann, sustitución y convergencia de gradiente.'
  ),
];
