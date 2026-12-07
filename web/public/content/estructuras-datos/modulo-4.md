# Módulo 4: Recursión, Búsqueda Binaria y Ordenamiento eficiente

**Objetivo:** Divide y vencerás, búsqueda binaria \(O(\log n)\), MergeSort y QuickSort \(O(n\log n)\).

#### Problema de apertura
¿Por qué la búsqueda binaria falla si el arreglo no está previamente ordenado?

#### Marco teórico y modelo mental
Divide y vencerás parte el problema a la mitad en cada nivel formando un árbol de profundidad \(\log_2 n\), reduciendo drásticamente el trabajo total.

**Ficha conceptual (las 5 preguntas clave para Recursión, Búsqueda Binaria y Ordenamiento eficiente):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Recursión, Búsqueda Binaria y Ordenamiento eficiente** dentro de `estructuras-datos`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Recursión, Búsqueda Binaria y Ordenamiento eficiente** en proyectos de estructuras datos. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `estructuras-datos`. |
| **Por qué se aplica aquí** | Porque dominar **Recursión, Búsqueda Binaria y Ordenamiento eficiente** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Recursión, Búsqueda Binaria y Ordenamiento eficiente**. |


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

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Recursión, Búsqueda Binaria y Ordenamiento eficiente** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Recursión, Búsqueda Binaria y Ordenamiento eficiente** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La observabilidad correlaciona métricas (series temporales agregadas para SLIs/SLOs), logs estructurados (JSON con `trace_id`) y trazas distribuidas para localizar cuellos de botella en microservicios.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** \(O(n\log n)\) en tiempo y \(O(n)\) en espacio.
- **Comprobación:** Verifica que la métrica o traza aparezca etiquetada correctamente sin explosión de cardinalidad.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un estudiante escribe una función recursiva sin caso base, causando `StackOverflowError` / `RecursionError`.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un estudiante escribe una función recursiva sin caso base, causando `StackOverflowError` / `RecursionError`. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El diseño de algoritmos elige la estructura de datos según las operaciones dominantes (tablas hash \(O(1)\) promedio en búsqueda, árboles balanceados \(O(\log n)\) en orden, BFS/DFS \(O(V+E)\) en grafos) cuidando casos base y memoria.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Recursión, Búsqueda Binaria y Ordenamiento eficiente** y aplica la regla correcta.
- **Comprobación:** Verifica la complejidad temporal y espacial obtenida y prueba con entradas límite (vacío, 1 elemento, duplicados).

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Recursión, Búsqueda Binaria y Ordenamiento eficiente** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Recursión, Búsqueda Binaria y Ordenamiento eficiente** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
