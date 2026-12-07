# Módulo 1: Análisis asintótico: Notación Big-O (Tiempo y Espacio)

**Objetivo:** Crecimiento \(O(1), O(\log n), O(n), O(n\log n), O(n^2)\) y peor caso vs caso promedio.

#### Problema de apertura
Determina la complejidad de buscar pares iguales con dos bucles anidados sobre una lista de tamaño \(n\).

#### Marco teórico y modelo mental
Big-O mide cómo escala el número de operaciones al crecer el tamaño de entrada \(n\), ignorando constantes multiplicativas y términos menores para enfocarse en el término dominante.

**Ficha conceptual (las 5 preguntas clave para Análisis asintótico: Notación Big-O (Tiempo y Espacio)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Análisis asintótico: Notación Big-O (Tiempo y Espacio)** dentro de `estructuras-datos`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Análisis asintótico: Notación Big-O (Tiempo y Espacio)** en proyectos de estructuras datos. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `estructuras-datos`. |
| **Por qué se aplica aquí** | Porque dominar **Análisis asintótico: Notación Big-O (Tiempo y Espacio)** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Análisis asintótico: Notación Big-O (Tiempo y Espacio)**. |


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

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Análisis asintótico: Notación Big-O (Tiempo y Espacio)** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El diseño de algoritmos elige la estructura de datos según las operaciones dominantes (tablas hash \(O(1)\) promedio en búsqueda, árboles balanceados \(O(\log n)\) en orden, BFS/DFS \(O(V+E)\) en grafos) cuidando casos base y memoria.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Porque al tender \(n\to\infty\), las constantes no cambian la tasa lineal de crecimiento.
- **Comprobación:** Verifica la complejidad temporal y espacial obtenida y prueba con entradas límite (vacío, 1 elemento, duplicados).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno suma \(O(n) + O(n)\) diciendo que es \(O(n^2)\) en vez de \(O(n)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un alumno suma \(O(n) + O(n)\) diciendo que es \(O(n^2)\) en vez de \(O(n)\). **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El diseño de algoritmos elige la estructura de datos según las operaciones dominantes (tablas hash \(O(1)\) promedio en búsqueda, árboles balanceados \(O(\log n)\) en orden, BFS/DFS \(O(V+E)\) en grafos) cuidando casos base y memoria.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Análisis asintótico: Notación Big-O (Tiempo y Espacio)** y aplica la regla correcta.
- **Comprobación:** Verifica la complejidad temporal y espacial obtenida y prueba con entradas límite (vacío, 1 elemento, duplicados).

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Análisis asintótico: Notación Big-O (Tiempo y Espacio)** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Análisis asintótico: Notación Big-O (Tiempo y Espacio)** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
