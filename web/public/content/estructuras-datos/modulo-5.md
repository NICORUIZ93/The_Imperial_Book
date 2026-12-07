# Módulo 5: Árboles, Heaps y Grafos (BFS y DFS)

**Objetivo:** Recorridos en profundidad (DFS) y anchura (BFS), colas de prioridad (Heaps) y detección de ciclos.

#### Problema de apertura
Necesitas encontrar el menor número de saltos entre dos usuarios en una red social. ¿BFS o DFS?

#### Marco teórico y modelo mental
**BFS** explora por niveles usando una **Cola** y garantiza el camino más corto en grafos sin pesos; **DFS** explora ramas completas usando una **Pila/recursión** (ideal para detectar ciclos y ordenamiento topológico).

### Tema 1: Árboles, Heaps y Grafos (BFS y DFS) · Experto · 2,5 h

**BFS** explora por niveles usando una **Cola** y garantiza el camino más corto en grafos sin pesos; **DFS** explora ramas completas usando una **Pila/recursión** (ideal para detectar ciclos y ordenamiento topológico).

#### Procedimiento y ejemplo resuelto paso a paso

**BFS**, porque visita primero todos los nodos a distancia 1, luego distancia 2, etc.

#### Práctica guiada (predice antes de desplegar)
¿Qué operación resuelve un Min-Heap en \(O(1)\)?

<details>
<summary>Comprobar predicción</summary>

Consultar el elemento mínimo (y extraerlo en \(O(\log n)\)).

</details>

#### Detecta el error
Un alumno ejecuta BFS/DFS en un grafo con ciclos sin llevar un `set` de nodos visitados, cayendo en bucle infinito.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno ejecuta BFS/DFS en un grafo con ciclos sin llevar un `set` de nodos visitados, cayendo en bucle infinito.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** El diseño de algoritmos elige la estructura de datos según las operaciones dominantes (tablas hash \(O(1)\) promedio en búsqueda, árboles balanceados \(O(\log n)\) en orden, BFS/DFS \(O(V+E)\) en grafos) cuidando casos base y memoria.
- **Comprobación:** Verifica la complejidad temporal y espacial obtenida y prueba con entradas límite (vacío, 1 elemento, duplicados).

</details>

