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
];
