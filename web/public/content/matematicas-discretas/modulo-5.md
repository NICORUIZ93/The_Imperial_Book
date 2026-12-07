# Módulo 5: Teoría de grafos y recurrencias de algoritmos

**Objetivo:** Grafos dirigidos/no dirigidos, árboles (\(|E| = |V|-1\)), grados y recurrencias tipo Divide y Vencerás.

#### Problema de apertura
Un árbol tiene 12 nodos. ¿Cuántas aristas tiene exactamente?

#### Marco teórico y modelo mental
Un grafo \(G=(V,E)\) modela redes, dependencias de paquetes (DAG) y rutas. En todo grafo no dirigido, la suma de grados de todos los vértices es exactamente \(2|E|\).

**Ficha conceptual (las 5 preguntas clave para Teoría de grafos y recurrencias de algoritmos):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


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

- **Mapa de la pregunta:** Resuelve el caso de *Práctica guiada* sobre **Teoría de grafos y recurrencias de algoritmos** justificando cada paso.
- **Regla aplicada y por qué:** Leyes lógicas (De Morgan), conteo, inducción o propiedades de grafos.
- **Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Es un grafo dirigido sin ciclos.
- **Comprobación:** Verifica el caso base (n=0/1) y un ejemplo pequeño a mano.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un estudiante cuenta cada arista una sola vez al sumar los grados de los vértices.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Identifica la falla lógica o técnica y corrígela: Un estudiante cuenta cada arista una sola vez al sumar los grados de los vértices.
- **Regla aplicada y por qué:** Leyes lógicas (De Morgan), conteo, inducción o propiedades de grafos.
- **Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Teoría de grafos y recurrencias de algoritmos** y aplica la regla correcta.
- **Comprobación:** Verifica el caso base (n=0/1) y un ejemplo pequeño a mano.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Teoría de grafos y recurrencias de algoritmos** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Teoría de grafos y recurrencias de algoritmos** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
