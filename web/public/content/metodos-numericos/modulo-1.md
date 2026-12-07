# Módulo 1: Búsqueda de raíces: Bisección y Newton-Raphson

**Objetivo:** Convergencia lineal garantizada (bisección) vs convergencia cuadrática usando derivadas (Newton-Raphson).

#### Problema de apertura
Aplica una iteración de Newton-Raphson a \(f(x) = x^2 - 5\) partiendo de \(x_0 = 2\).

#### Marco teórico y modelo mental
La bisección encierra una raíz donde hay cambio de signo y parte el intervalo a la mitad (lento pero infalible). Newton-Raphson sigue la recta tangente \(x_{n+1} = x_n - f(x_n)/f'(x_n)\) (ultrarrápido si empieza cerca).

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

- **Regla aplicada y por qué (teoría):** Los métodos numéricos aproximan soluciones continuas mediante discretización finita o iteraciones sucesivas. La precisión mejora al reducir el paso \(h\) o aumentar el orden del método (por ejemplo \(O(h^4)\) en RK4 frente a \(O(h)\) en Euler).
- **Paso 1 · Planteamiento y cálculo:** **Resultado:** Cuando \(f'(x_n) = 0\) (tangente horizontal) o el punto inicial cae en un ciclo divergente.
- **Comprobación:** Evalúa el residuo \(|f(x_k)|\) o compara el resultado con una iteración adicional / paso más fino.

</details>

