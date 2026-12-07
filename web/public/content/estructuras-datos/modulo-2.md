# Módulo 2: Arreglos, Listas Enlazadas, Pilas y Colas

**Objetivo:** Memoria contigua vs nodos enlazados; LIFO (Stack) para llamadas/undo y FIFO (Queue) para tareas/BFS.

#### Problema de apertura
Implementa un validador de paréntesis balanceados `({[]})` usando la estructura ideal.

#### Marco teórico y modelo mental
Un arreglo permite acceso aleatorio en \(O(1)\), pero insertar al inicio cuesta \(O(n)\). Una pila (LIFO) y una cola (FIFO) restringen las operaciones a los extremos logrando \(O(1)\).

### Tema 1: Arreglos, Listas Enlazadas, Pilas y Colas · Aplicación · 2 h

Un arreglo permite acceso aleatorio en \(O(1)\), pero insertar al inicio cuesta \(O(n)\). Una pila (LIFO) y una cola (FIFO) restringen las operaciones a los extremos logrando \(O(1)\).

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Usa una **Pila**: cada apertura se apila (`push`). **Paso 2:** Cada cierre desapila (`pop`) y verifica coincidencia. Al final la pila debe quedar vacía.

#### Práctica guiada (predice antes de desplegar)
¿Qué estructura respalda la recursión en cualquier lenguaje?

<details>
<summary>Comprobar predicción</summary>

La pila de llamadas (*Call Stack*).

</details>

#### Detecta el error
Un estudiante usa `array.shift()` en un bucle grande como cola, degradando el algoritmo a \(O(n^2)\).

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Arreglos, Listas Enlazadas, Pilas y Colas** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** El diseño de algoritmos elige la estructura de datos según las operaciones dominantes (tablas hash \(O(1)\) promedio en búsqueda, árboles balanceados \(O(\log n)\) en orden, BFS/DFS \(O(V+E)\) en grafos) cuidando casos base y memoria.
- **Paso 1 · Desarrollo paso a paso:** **Resultado:** La pila de llamadas (*Call Stack*).
- **Comprobación:** Verifica la complejidad temporal y espacial obtenida y prueba con entradas límite (vacío, 1 elemento, duplicados).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un estudiante usa `array.shift()` en un bucle grande como cola, degradando el algoritmo a \(O(n^2)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** El diseño de algoritmos elige la estructura de datos según las operaciones dominantes (tablas hash \(O(1)\) promedio en búsqueda, árboles balanceados \(O(\log n)\) en orden, BFS/DFS \(O(V+E)\) en grafos) cuidando casos base y memoria.
- **Comprobación:** Verifica la complejidad temporal y espacial obtenida y prueba con entradas límite (vacío, 1 elemento, duplicados).

</details>

