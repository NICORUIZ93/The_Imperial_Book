# Módulo 4: Recursión, Búsqueda Binaria y Ordenamiento eficiente

**Objetivo:** Divide y vencerás, búsqueda binaria \(O(\log n)\), MergeSort y QuickSort \(O(n\log n)\).

#### Problema de apertura
¿Por qué la búsqueda binaria falla si el arreglo no está previamente ordenado?

### Tema 1: Recursión, Búsqueda Binaria y Ordenamiento eficiente · Integración · 2,5 h

Divide y vencerás parte el problema a la mitad en cada nivel formando un árbol de profundidad \(\log_2 n\), reduciendo drásticamente el trabajo total.

#### Procedimiento y ejemplo resuelto paso a paso

Porque al comparar con el punto medio, asume que todos los menores están a la izquierda y los mayores a la derecha.

#### Práctica guiada (predice antes de desplegar)
¿Cuál es la complejidad promedio de MergeSort?

<details>
<summary>Comprobar predicción</summary>

\(O(n\log n)\) en tiempo y \(O(n)\) en espacio.

</details>

#### Detecta el error
Un estudiante escribe una función recursiva sin caso base, causando `StackOverflowError` / `RecursionError`.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un estudiante escribe una función recursiva sin caso base, causando `StackOverflowError` / `RecursionError`.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** El diseño de algoritmos elige la estructura de datos según las operaciones dominantes (tablas hash \(O(1)\) promedio en búsqueda, árboles balanceados \(O(\log n)\) en orden, BFS/DFS \(O(V+E)\) en grafos) cuidando casos base y memoria.
- **Comprobación:** Verifica la complejidad temporal y espacial obtenida y prueba con entradas límite (vacío, 1 elemento, duplicados).

</details>

