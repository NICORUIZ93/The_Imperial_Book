# Módulo 2: Arreglos, Listas Enlazadas, Pilas y Colas

**Objetivo:** Memoria contigua vs nodos enlazados; LIFO (Stack) para llamadas/undo y FIFO (Queue) para tareas/BFS.

#### Problema de apertura
Implementa un validador de paréntesis balanceados `({[]})` usando la estructura ideal.

#### Marco teórico y modelo mental
Un arreglo permite acceso aleatorio en \(O(1)\), pero insertar al inicio cuesta \(O(n)\). Una pila (LIFO) y una cola (FIFO) restringen las operaciones a los extremos logrando \(O(1)\).

**Ficha conceptual (las 5 preguntas clave para Arreglos, Listas Enlazadas, Pilas y Colas):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Mecanismo técnico y modelo de ejecución que gobierna el componente o herramienta del módulo. |
| **Para qué sirve** | Construir software o infraestructura mantenible, predecible y verificable ante fallos. |
| **De dónde sale** | De la arquitectura subyacente del lenguaje, protocolo, sistema operativo o plataforma. |
| **Por qué se aplica aquí** | Porque conocer cómo funciona por dentro evita bugs silenciosos y facilita depurar rápido. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, inspeccionando salidas reales y validando casos borde. |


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

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Arreglos, Listas Enlazadas, Pilas y Colas** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** La pila de llamadas (*Call Stack*).
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un estudiante usa `array.shift()` en un bucle grande como cola, degradando el algoritmo a \(O(n^2)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un estudiante usa `array.shift()` en un bucle grande como cola, degradando el algoritmo a \(O(n^2)\). **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En mensajería asíncrona, la entrega *at-least-once* puede producir duplicados; por ello los consumidores deben ser **idempotentes** (clave de deduplicación), las fallas persistentes se aíslan en *Dead Letter Queues* (DLQ) y el patrón *Outbox* garantiza atomicidad entre DB y broker.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Arreglos, Listas Enlazadas, Pilas y Colas** y aplica la regla correcta.
- **Comprobación:** Comprueba que reprocesar el mismo evento no duplique efectos y que los mensajes inválidos terminen en la DLQ.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Arreglos, Listas Enlazadas, Pilas y Colas** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Arreglos, Listas Enlazadas, Pilas y Colas** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
