# Módulo 1: Análisis asintótico: Notación Big-O (Tiempo y Espacio)

**Objetivo:** Crecimiento \(O(1), O(\log n), O(n), O(n\log n), O(n^2)\) y peor caso vs caso promedio.

#### Problema de apertura
Determina la complejidad de buscar pares iguales con dos bucles anidados sobre una lista de tamaño \(n\).

#### Marco teórico y modelo mental
Big-O mide cómo escala el número de operaciones al crecer el tamaño de entrada \(n\), ignorando constantes multiplicativas y términos menores para enfocarse en el término dominante.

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

- **Regla aplicada y por qué (teoría):** El diseño de algoritmos elige la estructura de datos según las operaciones dominantes (tablas hash \(O(1)\) promedio en búsqueda, árboles balanceados \(O(\log n)\) en orden, BFS/DFS \(O(V+E)\) en grafos) cuidando casos base y memoria.
- **Paso 1 · Desarrollo paso a paso:** **Resultado:** Porque al tender \(n\to\infty\), las constantes no cambian la tasa lineal de crecimiento.
- **Comprobación:** Verifica la complejidad temporal y espacial obtenida y prueba con entradas límite (vacío, 1 elemento, duplicados).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno suma \(O(n) + O(n)\) diciendo que es \(O(n^2)\) en vez de \(O(n)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** El diseño de algoritmos elige la estructura de datos según las operaciones dominantes (tablas hash \(O(1)\) promedio en búsqueda, árboles balanceados \(O(\log n)\) en orden, BFS/DFS \(O(V+E)\) en grafos) cuidando casos base y memoria.
- **Comprobación:** Verifica la complejidad temporal y espacial obtenida y prueba con entradas límite (vacío, 1 elemento, duplicados).

</details>

