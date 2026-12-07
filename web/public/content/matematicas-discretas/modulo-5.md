# Módulo 5: Teoría de grafos y recurrencias de algoritmos

**Objetivo:** Grafos dirigidos/no dirigidos, árboles (\(|E| = |V|-1\)), grados y recurrencias tipo Divide y Vencerás.

#### Problema de apertura
Un árbol tiene 12 nodos. ¿Cuántas aristas tiene exactamente?

#### Marco teórico y modelo mental
Un grafo \(G=(V,E)\) modela redes, dependencias de paquetes (DAG) y rutas. En todo grafo no dirigido, la suma de grados de todos los vértices es exactamente \(2|E|\).

### Tema 1: Teoría de grafos y recurrencias de algoritmos · Integración · 2 h

Un grafo \(G=(V,E)\) modela redes, dependencias de paquetes (DAG) y rutas. En todo grafo no dirigido, la suma de grados de todos los vértices es exactamente \(2|E|\).

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Todo árbol conexo acíclico cumple \(|E| = |V| - 1\). **Paso 2:** \(12 - 1 = 11\) aristas.

#### Práctica guiada (predice antes de desplegar)
¿Qué propiedad define a un DAG (como el historial de Git)?

<details>
<summary>Comprobar predicción</summary>

Es un grafo dirigido sin ciclos.

</details>

#### Detecta el error
Un estudiante cuenta cada arista una sola vez al sumar los grados de los vértices.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Teoría de grafos y recurrencias de algoritmos** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

**Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Es un grafo dirigido sin ciclos.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un estudiante cuenta cada arista una sola vez al sumar los grados de los vértices.

<details>
<summary>Ver solución paso a paso</summary>

**Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Teoría de grafos y recurrencias de algoritmos** y aplica la regla correcta.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Teoría de grafos y recurrencias de algoritmos** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Teoría de grafos y recurrencias de algoritmos** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
