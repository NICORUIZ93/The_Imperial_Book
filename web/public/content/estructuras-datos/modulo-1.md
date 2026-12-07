# Módulo 1: Análisis asintótico: Notación Big-O (Tiempo y Espacio)

**Objetivo:** Crecimiento \(O(1), O(\log n), O(n), O(n\log n), O(n^2)\) y peor caso vs caso promedio.

#### Problema de apertura
Determina la complejidad de buscar pares iguales con dos bucles anidados sobre una lista de tamaño \(n\).

#### Marco teórico y modelo mental
Big-O mide cómo escala el número de operaciones al crecer el tamaño de entrada \(n\), ignorando constantes multiplicativas y términos menores para enfocarse en el término dominante.

**Ficha conceptual (las 5 preguntas clave para Análisis asintótico: Notación Big-O (Tiempo y Espacio)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Mecanismo técnico y modelo de ejecución que gobierna el componente o herramienta del módulo. |
| **Para qué sirve** | Construir software o infraestructura mantenible, predecible y verificable ante fallos. |
| **De dónde sale** | De la arquitectura subyacente del lenguaje, protocolo, sistema operativo o plataforma. |
| **Por qué se aplica aquí** | Porque conocer cómo funciona por dentro evita bugs silenciosos y facilita depurar rápido. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, inspeccionando salidas reales y validando casos borde. |


### Tema 1: Análisis asintótico: Notación Big-O (Tiempo y Espacio) · Fundamentos · 2 h

Big-O mide cómo escala el número de operaciones al crecer el tamaño de entrada \(n\), ignorando constantes multiplicativas y términos menores para enfocarse en el término dominante.

![Diagrama conceptual de estructuras-datos](/content/figures/fundamentos/gap-eda.svg)

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Bucle externo recorre \(n\) veces; interno ~\(n/2\). **Paso 2:** \(n(n-1)/2 \in \mathbf{O(n^2)}\).

#### Práctica guiada (predice antes de desplegar)
¿Por qué \(O(2n + 50)\) se simplifica a \(O(n)\)?

<details>
<summary>Comprobar predicción</summary>

Porque al tender \(n\to\infty\), las constantes no cambian la tasa lineal de crecimiento.

</details>

#### Detecta el error
Un alumno suma \(O(n) + O(n)\) diciendo que es \(O(n^2)\) en vez de \(O(n)\).

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Análisis asintótico: Notación Big-O (Tiempo y Espacio)** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Resuelve el caso de *Práctica guiada* sobre **Análisis asintótico: Notación Big-O (Tiempo y Espacio)** justificando cada paso.
- **Regla aplicada y por qué:** Separación de responsabilidades, manejo explícito de errores/tipos y validación de bordes.
- **Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Porque al tender \(n\to\infty\), las constantes no cambian la tasa lineal de crecimiento.
- **Comprobación:** Ejecuta la prueba, comando o petición HTTP verificando el estado y la salida esperada.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno suma \(O(n) + O(n)\) diciendo que es \(O(n^2)\) en vez de \(O(n)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Identifica la falla lógica o técnica y corrígela: Un alumno suma \(O(n) + O(n)\) diciendo que es \(O(n^2)\) en vez de \(O(n)\).
- **Regla aplicada y por qué:** Separación de responsabilidades, manejo explícito de errores/tipos y validación de bordes.
- **Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Análisis asintótico: Notación Big-O (Tiempo y Espacio)** y aplica la regla correcta.
- **Comprobación:** Ejecuta la prueba, comando o petición HTTP verificando el estado y la salida esperada.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Análisis asintótico: Notación Big-O (Tiempo y Espacio)** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Análisis asintótico: Notación Big-O (Tiempo y Espacio)** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
