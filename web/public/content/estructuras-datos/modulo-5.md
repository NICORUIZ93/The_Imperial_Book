# Módulo 5: Árboles, Heaps y Grafos (BFS y DFS)

**Objetivo:** Recorridos en profundidad (DFS) y anchura (BFS), colas de prioridad (Heaps) y detección de ciclos.

#### Problema de apertura
Necesitas encontrar el menor número de saltos entre dos usuarios en una red social. ¿BFS o DFS?

#### Marco teórico y modelo mental
**BFS** explora por niveles usando una **Cola** y garantiza el camino más corto en grafos sin pesos; **DFS** explora ramas completas usando una **Pila/recursión** (ideal para detectar ciclos y ordenamiento topológico).

**Ficha conceptual (las 5 preguntas clave para Árboles, Heaps y Grafos (BFS y DFS)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Mecanismo técnico y modelo de ejecución que gobierna el componente o herramienta del módulo. |
| **Para qué sirve** | Construir software o infraestructura mantenible, predecible y verificable ante fallos. |
| **De dónde sale** | De la arquitectura subyacente del lenguaje, protocolo, sistema operativo o plataforma. |
| **Por qué se aplica aquí** | Porque conocer cómo funciona por dentro evita bugs silenciosos y facilita depurar rápido. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, inspeccionando salidas reales y validando casos borde. |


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

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Árboles, Heaps y Grafos (BFS y DFS)** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Árboles, Heaps y Grafos (BFS y DFS)** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La Infraestructura como Código (IaC) mantiene un archivo de estado (`state`) para calcular el *diff* declarativo (`plan` → `apply`), garantizando idempotencia: ejecutar el mismo código múltiples veces converge al mismo estado sin duplicar recursos.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Consultar el elemento mínimo (y extraerlo en \(O(\log n)\)).
- **Comprobación:** Ejecuta `terraform plan` tras aplicar y confirma `No changes. Infrastructure is up-to-date`.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno ejecuta BFS/DFS en un grafo con ciclos sin llevar un `set` de nodos visitados, cayendo en bucle infinito.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un alumno ejecuta BFS/DFS en un grafo con ciclos sin llevar un `set` de nodos visitados, cayendo en bucle infinito. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El diseño de algoritmos elige la estructura de datos según las operaciones dominantes (tablas hash \(O(1)\) promedio en búsqueda, árboles balanceados \(O(\log n)\) en orden, BFS/DFS \(O(V+E)\) en grafos) cuidando casos base y memoria.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Árboles, Heaps y Grafos (BFS y DFS)** y aplica la regla correcta.
- **Comprobación:** Verifica la complejidad temporal y espacial obtenida y prueba con entradas límite (vacío, 1 elemento, duplicados).

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Árboles, Heaps y Grafos (BFS y DFS)** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Árboles, Heaps y Grafos (BFS y DFS)** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
