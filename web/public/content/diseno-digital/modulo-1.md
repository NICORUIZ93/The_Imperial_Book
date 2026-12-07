# Módulo 1: Sistemas numéricos: Binario, Hexadecimal y Complemento a 2

**Objetivo:** Conversión entre bases, aritmética binaria y representación de negativos en complemento a 2.

#### Problema de apertura
Representa `-5` en binario de 4 bits usando complemento a 2.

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

- **Regla aplicada y por qué (teoría):** Como \(16 = 2^4\), existe una correspondencia exacta uno a uno entre **1 dígito hexadecimal** (`0`–`9`, `A`–`F`) y un grupo de **4 bits** (un *nibble*).
- **Paso 1 · Planteamiento y cálculo:** Una palabra de 32 bits requiere 32 dígitos en binario, pero solo \(32 / 4 = 8\) dígitos en hexadecimal (por ejemplo, `1111 1010` = `0xFA`), sin necesidad de potencias intermedias de 10.
- **Comprobación:** Convierte cada dígito hexadecimal de `0xFA` a su grupo de 4 bits (`F = 1111`, `A = 1010`) y verifica que al concatenarlos se recupera la cadena binaria original de 8 bits.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno lee `1111` en complemento a 2 de 4 bits como `15` en vez de `-1`.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En complemento a 2 de \(N\) bits, el bit más significativo (MSB) tiene peso negativo \(-2^{N-1}\); por tanto, si el MSB es `1`, el número es negativo (rango de 4 bits: \([-8, +7]\)).
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** El alumno interpretó `1111` como entero *sin signo* (\(8+4+2+1 = 15\)). **Corrección:** En complemento a 2 de 4 bits, el valor es \(-8 + 4 + 2 + 1 = \mathbf{-1}\) (o invirtiendo bits `0000` y sumando 1: `0001` \(\to -1\)).
- **Comprobación:** Suma `0001` (\(+1\)) + `1111` (\(-1\)) en 4 bits: se obtiene `(1)0000`, cuyo resultado truncado a 4 bits es `0000` (\(0\)) ✓.

</details>

