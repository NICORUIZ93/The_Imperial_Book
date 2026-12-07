# Módulo 1: Sistemas numéricos: Binario, Hexadecimal y Complemento a 2

**Objetivo:** Conversión entre bases, aritmética binaria y representación de negativos en complemento a 2.

#### Problema de apertura
Representa `-5` en binario de 4 bits usando complemento a 2.

#### Marco teórico y modelo mental
El complemento a 2 permite sumar y restar números negativos usando exactamente el mismo circuito sumador: inviertes bits y sumas 1.

**Ficha conceptual (las 5 preguntas clave para Sistemas numéricos: Binario, Hexadecimal y Complemento a 2):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


### Tema 1: Sistemas numéricos: Binario, Hexadecimal y Complemento a 2 · Fundamentos · 2 h

El complemento a 2 permite sumar y restar números negativos usando exactamente el mismo circuito sumador: inviertes bits y sumas 1.

![Diagrama conceptual de diseno-digital](/content/figures/fundamentos/gap-digital.svg)

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** `+5` en 4 bits es `0101`. **Paso 2:** Invierte bits: `1010`. **Paso 3:** Suma `1`: **`1011`**.

#### Práctica guiada (predice antes de desplegar)
¿Por qué se usa hexadecimal en direcciones de memoria y registros?

<details>
<summary>Comprobar predicción</summary>

Porque cada dígito hex agrupa exactamente 4 bits (`0`–`F`), compactando cadenas binarias largas.

</details>

#### Detecta el error
Un alumno lee `1111` en complemento a 2 de 4 bits como `15` en vez de `-1`.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Sistemas numéricos: Binario, Hexadecimal y Complemento a 2** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Resuelve el caso de *Práctica guiada* sobre **Sistemas numéricos: Binario, Hexadecimal y Complemento a 2** justificando cada paso.
- **Regla aplicada y por qué:** Álgebra de Boole, Mapa de Karnaugh, Verilog concurrente/secuencial o timing.
- **Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Porque cada dígito hex agrupa exactamente 4 bits (`0`–`F`), compactando cadenas binarias largas.
- **Comprobación:** Prueba las combinaciones de la tabla de verdad y verifica ausencia de latches.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno lee `1111` en complemento a 2 de 4 bits como `15` en vez de `-1`.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Identifica la falla lógica o técnica y corrígela: Un alumno lee `1111` en complemento a 2 de 4 bits como `15` en vez de `-1`.
- **Regla aplicada y por qué:** Álgebra de Boole, Mapa de Karnaugh, Verilog concurrente/secuencial o timing.
- **Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Sistemas numéricos: Binario, Hexadecimal y Complemento a 2** y aplica la regla correcta.
- **Comprobación:** Prueba las combinaciones de la tabla de verdad y verifica ausencia de latches.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Sistemas numéricos: Binario, Hexadecimal y Complemento a 2** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Sistemas numéricos: Binario, Hexadecimal y Complemento a 2** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
