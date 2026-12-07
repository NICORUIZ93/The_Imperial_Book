# Módulo 2: Puertas lógicas y Álgebra de Boole

**Objetivo:** Puertas AND, OR, NOT, NAND, NOR, XOR; leyes de identidad, absorción y De Morgan.

#### Problema de apertura
Simplifica \(F = A\cdot B + A\cdot\overline{B}\).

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

- **Regla aplicada y por qué (teoría):** La operación XOR (*OR exclusivo*) se define algebraicamente como \(A \oplus B = A\overline{B} + \overline{A}B\): entrega `1` únicamente cuando las dos entradas son distintas entre sí.
- **Paso 1 · Planteamiento y cálculo:** Sustituyendo \(A = 1\) y \(B = 1\): \(Y = 1\cdot\overline{1} + \overline{1}\cdot 1 = 1\cdot 0 + 0\cdot 1 = \mathbf{0}\).
- **Comprobación:** Verifica la tabla de verdad de XOR (`00->0`, `01->1`, `10->1`, `11->0`): con ambas entradas iguales a `1`, la salida es `0` ✓.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un diseñador construye 5 puertas en hardware cuando la expresión booleana se reducía a un solo cable.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** El álgebra de Boole (leyes de identidad, complemento \(X + \overline{X} = 1\), absorción \(X + XY = X\) y De Morgan) permite simplificar expresiones redundantes antes de llevarlas a silicio o FPGA, reduciendo área, consumo y retardo de propagación.
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** El diseñador sintetizó la expresión sin simplificarla algebraicamente. **Corrección:** Aplica las leyes booleanas (por ejemplo \(A\cdot B + A\cdot\overline{B} = A(B+\overline{B}) = A\)) y reemplaza las 5 puertas por una conexión directa.
- **Comprobación:** Compara la tabla de verdad del circuito original de 5 puertas con la del cable simplificado en las \(2^n\) combinaciones de entrada: deben ser idénticas.

</details>

