# Módulo 2: Puertas lógicas y Álgebra de Boole

**Objetivo:** Puertas AND, OR, NOT, NAND, NOR, XOR; leyes de identidad, absorción y De Morgan.

#### Problema de apertura
Simplifica \(F = A\cdot B + A\cdot\overline{B}\).

#### Marco teórico y modelo mental
NAND y NOR son **puertas universales**: cualquier circuito lógico combinacional del mundo puede construirse usando únicamente puertas NAND.

**Ficha conceptual (las 5 preguntas clave para Puertas lógicas y Álgebra de Boole):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de lógica combinacional, secuencial y descripción de hardware (HDL/FPGA) centrada en **Puertas lógicas y Álgebra de Boole**. |
| **Para qué sirve** | Para construir circuitos digitales síncronos verificables en silicio/FPGA dentro del flujo de Puertas lógicas y Álgebra de Boole. |
| **De dónde sale** | Surge del álgebra de Boole y máquinas de estados finitos (FSM). |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Puertas lógicas y Álgebra de Boole** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: valida tabla de verdad, simulación y tiempos setup/hold. |


### Tema 1: Puertas lógicas y Álgebra de Boole · Fundamentos · 2 h

NAND y NOR son **puertas universales**: cualquier circuito lógico combinacional del mundo puede construirse usando únicamente puertas NAND.

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Factoriza \(A\): \(F = A(B + \overline{B})\). **Paso 2:** Como \(B + \overline{B} = 1\), resulta \(F = \mathbf{A}\).

#### Práctica guiada (predice antes de desplegar)
¿Cuál es la salida de una puerta XOR cuando ambas entradas son iguales (`1` y `1`)?

<details>
<summary>Comprobar predicción</summary>

`0` (XOR detecta diferencia entre entradas).

</details>

#### Detecta el error
Un diseñador construye 5 puertas en hardware cuando la expresión booleana se reducía a un solo cable.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Puertas lógicas y Álgebra de Boole** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Puertas lógicas y Álgebra de Boole** justificando cada paso. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En diseño digital, la lógica combinacional minimiza compuertas mediante leyes booleanas y mapas de Karnaugh; la lógica secuencial sincroniza transiciones de estado con flancos de reloj respetando los tiempos de establecimiento (\(t_{\text{setup}}\)) y retención (\(t_{\text{hold}}\)).
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** `0` (XOR detecta diferencia entre entradas).
- **Comprobación:** Comprueba las filas clave de la tabla de verdad / mapa K y verifica que no queden latches no deseados ni violaciones de timing.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un diseñador construye 5 puertas en hardware cuando la expresión booleana se reducía a un solo cable.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un diseñador construye 5 puertas en hardware cuando la expresión booleana se reducía a un solo cable. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En diseño digital, la lógica combinacional minimiza compuertas mediante leyes booleanas y mapas de Karnaugh; la lógica secuencial sincroniza transiciones de estado con flancos de reloj respetando los tiempos de establecimiento (\(t_{\text{setup}}\)) y retención (\(t_{\text{hold}}\)).
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Puertas lógicas y Álgebra de Boole** y aplica la regla correcta.
- **Comprobación:** Comprueba las filas clave de la tabla de verdad / mapa K y verifica que no queden latches no deseados ni violaciones de timing.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Puertas lógicas y Álgebra de Boole** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Puertas lógicas y Álgebra de Boole** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
