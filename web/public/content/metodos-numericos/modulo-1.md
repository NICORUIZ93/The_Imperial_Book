# Módulo 1: Búsqueda de raíces: Bisección y Newton-Raphson

**Objetivo:** Convergencia lineal garantizada (bisección) vs convergencia cuadrática usando derivadas (Newton-Raphson).

#### Problema de apertura
Aplica una iteración de Newton-Raphson a \(f(x) = x^2 - 5\) partiendo de \(x_0 = 2\).

#### Marco teórico y modelo mental
La bisección encierra una raíz donde hay cambio de signo y parte el intervalo a la mitad (lento pero infalible). Newton-Raphson sigue la recta tangente \(x_{n+1} = x_n - f(x_n)/f'(x_n)\) (ultrarrápido si empieza cerca).

**Ficha conceptual (las 5 preguntas clave para Búsqueda de raíces: Bisección y Newton-Raphson):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de algoritmos iterativos y discretos de aproximación matemática centrada en **Búsqueda de raíces: Bisección y Newton-Raphson**. |
| **Para qué sirve** | Para resolver ecuaciones, integrales y EDOs sin solución analítica cerrada dentro del flujo de Búsqueda de raíces: Bisección y Newton-Raphson. |
| **De dónde sale** | Surge del desarrollo de Taylor y discretización en diferencias finitas. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Búsqueda de raíces: Bisección y Newton-Raphson** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: evalúa residuo |f(x)| y convergencia al refinar el paso h. |


### Tema 1: Búsqueda de raíces: Bisección y Newton-Raphson · Fundamentos · 2 h

La bisección encierra una raíz donde hay cambio de signo y parte el intervalo a la mitad (lento pero infalible). Newton-Raphson sigue la recta tangente \(x_{n+1} = x_n - f(x_n)/f'(x_n)\) (ultrarrápido si empieza cerca).

![Diagrama conceptual de metodos-numericos](/content/figures/fundamentos/gap-numericos.svg)

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** \(f'(x) = 2x\). **Paso 2:** \(x_1 = 2 - \frac{2^2 - 5}{2(2)} = 2 - (-0.25) = \mathbf{2.25}\) (el valor real es \(\sqrt{5} \approx 2.236\)).

#### Práctica guiada (predice antes de desplegar)
¿Cuándo falla Newton-Raphson?

<details>
<summary>Comprobar predicción</summary>

Cuando \(f'(x_n) = 0\) (tangente horizontal) o el punto inicial cae en un ciclo divergente.

</details>

#### Detecta el error
Un alumno ejecuta bisección en \([a, b]\) donde \(f(a)\cdot f(b) > 0\).

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Búsqueda de raíces: Bisección y Newton-Raphson** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Búsqueda de raíces: Bisección y Newton-Raphson** justificando cada paso. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Los métodos numéricos aproximan soluciones continuas mediante discretización finita o iteraciones sucesivas. La precisión mejora al reducir el paso \(h\) o aumentar el orden del método (por ejemplo \(O(h^4)\) en RK4 frente a \(O(h)\) en Euler).
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Cuando \(f'(x_n) = 0\) (tangente horizontal) o el punto inicial cae en un ciclo divergente.
- **Comprobación:** Evalúa el residuo \(|f(x_k)|\) o compara el resultado con una iteración adicional / paso más fino.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno ejecuta bisección en \([a, b]\) donde \(f(a)\cdot f(b) > 0\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un alumno ejecuta bisección en \([a, b]\) donde \(f(a)\cdot f(b) > 0\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** El cálculo de probabilidades exige definir el espacio muestral, verificar independencia o aplicar Teorema de Bayes para probabilidades condicionales. Las variables aleatorias se caracterizan por su esperanza, varianza y distribución acumulada.
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Búsqueda de raíces: Bisección y Newton-Raphson** y aplica la regla correcta.
- **Comprobación:** Comprueba que toda probabilidad pertenezca a \([0, 1]\) y que la suma o integral sobre todo el espacio sea \(1\).

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Búsqueda de raíces: Bisección y Newton-Raphson** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Búsqueda de raíces: Bisección y Newton-Raphson** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
