# Módulo 2: Puertas lógicas y Álgebra de Boole

**Objetivo:** Puertas AND, OR, NOT, NAND, NOR, XOR; leyes de identidad, absorción y De Morgan.

#### Problema de apertura
Simplifica \(F = A\cdot B + A\cdot\overline{B}\).

#### Marco teórico y modelo mental
NAND y NOR son **puertas universales**: cualquier circuito lógico combinacional del mundo puede construirse usando únicamente puertas NAND.

**Ficha conceptual (las 5 preguntas clave para Puertas lógicas y Álgebra de Boole):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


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

- **Mapa de la pregunta:** Resuelve el caso de *Práctica guiada* sobre **Puertas lógicas y Álgebra de Boole** justificando cada paso.
- **Regla aplicada y por qué:** Álgebra de Boole, Mapa de Karnaugh, Verilog concurrente/secuencial o timing.
- **Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** `0` (XOR detecta diferencia entre entradas).
- **Comprobación:** Prueba las combinaciones de la tabla de verdad y verifica ausencia de latches.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un diseñador construye 5 puertas en hardware cuando la expresión booleana se reducía a un solo cable.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Identifica la falla lógica o técnica y corrígela: Un diseñador construye 5 puertas en hardware cuando la expresión booleana se reducía a un solo cable.
- **Regla aplicada y por qué:** Álgebra de Boole, Mapa de Karnaugh, Verilog concurrente/secuencial o timing.
- **Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Puertas lógicas y Álgebra de Boole** y aplica la regla correcta.
- **Comprobación:** Prueba las combinaciones de la tabla de verdad y verifica ausencia de latches.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Puertas lógicas y Álgebra de Boole** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Puertas lógicas y Álgebra de Boole** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
