# Módulo 15: Estabilidad y criterio de Routh-Hurwitz

Para un polinomio de tercer orden o superior, hallar raíces a mano es impráctico. El criterio de Routh-Hurwitz determina cuántas raíces viven en el semiplano derecho sin factorizar el polinomio y permite calcular el rango exacto de ganancias \(K\) que mantienen el lazo estable.

## Aprende construyendo

### Tema 1: Qué es estabilidad BIBO y relación con los polos · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- definir estabilidad **BIBO** (*Bounded-Input Bounded-Output*) de forma precisa;
- distinguir entre sistema **estable**, **marginalmente estable** e **inestable** según la parte real de sus polos;
- verificar que basta un solo polo en el semiplano derecho para volver inestable todo el lazo.

**Conceptos clave:** `estabilidad BIBO`, `semiplano izquierdo`, `polos`, `marginalmente estable`

**Problema real:** Un controlador funciona perfecto en simulación ideal, pero al subir la ganancia un polo cruza al semiplano derecho (\(+\sigma > 0\)): ante un pequeño escalón de entrada, la salida crece exponencialmente sin control hasta saturar o dañar el actuador.

**Modelo mental:** Cada polo es un modo natural \(e^{\sigma t}\). Si todos los polos viven en el semiplano izquierdo (\(\sigma < 0\)), las perturbaciones se apagan solas; si al menos uno cruza al lado derecho (\(\sigma > 0\)), la energía se amplifica sola sin freno.

#### Conceptos clave
- **estabilidad BIBO:** Propiedad de un sistema lineal por la cual toda entrada acotada produce una salida acotada para condiciones iniciales nulas, equivalente a que todos los polos de \(G(s)\) tengan parte real estrictamente negativa.
- **Dónde se rompe la comparación:** Un polo simple sobre el eje imaginario (\(s = 0\) o \(\pm j\omega\)) parece estable ante el impulso, pero un integrador puro \(1/s\) diverge ante un escalón constante; por eso **no es BIBO estable**, sino marginalmente estable.

#### CÓMO FUNCIONA

- Todos los polos con \(\operatorname{Re}(p_i) < 0\) → **estable**.
- Algún polo con \(\operatorname{Re}(p_i) > 0\) o polo repetido sobre el eje \(j\omega\) → **inestable**.
- Polos simples sobre el eje \(j\omega\) (y resto a la izquierda) → **marginalmente estable**.

> **Trampa común:** Un solo coeficiente faltante o negativo en el polinomio característico \(a_n s^n + \dots + a_0\) ya garantiza inmediatamente que el sistema NO es estable (condición necesaria de Routh).

#### Checkpoint 1.1
Si un sistema tiene polos en \(-4, -1, +0.2\), ¿es BIBO estable?

Respuesta: No; basta un polo con parte real positiva (`+0.2`) en el semiplano derecho para volver inestable todo el sistema.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Código y verificación
```python
# verificacion.py
from sympy import symbols, solve

s = symbols("s")
polos = solve((s + 1) * (s + 3), s)
print("polos:", polos)
print("estable:", all(p < 0 for p in polos))
```

```bash
python3 verificacion.py
```

#### Ejercicio verificable 1
Avanzado. Para que un sistema LTI sea BIBO estable, ¿qué signo debe tener la parte real de **todos** sus polos?

<details>
<summary>Ver solución comentada</summary>

Todos los polos deben ubicarse en el semiplano izquierdo abierto, es decir, con parte real estrictamente **negativa** (\(\operatorname{Re}(s) < 0\)).

</details>

**Respuesta esperada:** negativa

</details>

### Tema 2: El arreglo de Routh · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- construir la tabla o arreglo de Routh a partir de los coeficientes del polinomio característico;
- contar exactamente cuántas raíces existen en el semiplano derecho mediante los cambios de signo en la primera columna;
- interpretar la condición necesaria antes de calcular toda la tabla.

**Conceptos clave:** `arreglo de Routh`, `primera columna`, `cambios de signo`

**Problema real:** Tienes \(s^4 + 2s^3 + 3s^2 + 4s + 5 = 0\). Todos los coeficientes son positivos, así que la inspección rápida parece aprobarlo, pero ¿seguro que no tiene un par de polos en el semiplano derecho?

**Modelo mental:** La primera columna de Routh es un detector de cruces: cada vez que cambias de signo al bajar de una fila a la siguiente en esa columna izquierda, hay exactamente un polo escondido en el lado derecho inestable.

#### CÓMO FUNCIONA

Para \(s^3 + 6s^2 + 11s + 6 = 0\):
- Fila \(s^3\): `1   11`
- Fila \(s^2\): `6    6`
- Fila \(s^1\): \(\frac{6\cdot 11 - 1\cdot 6}{6} = 10\)
- Fila \(s^0\): `6`
Primera columna: `[1, 6, 10, 6]` → **0 cambios de signo** → 0 polos inestables (raíces en `-1, -2, -3`).

> **Trampa común:** Invertir los productos cruzados en la fórmula del determinante: recuerda que el primer término es `(fila_anterior[0] * dos_filas_atras[1] - dos_filas_atras[0] * fila_anterior[1]) / fila_anterior[0]`.

#### Checkpoint 2.1
Si la primera columna del arreglo de Routh resulta `[1, 3, -2, 5]`, ¿cuántas raíces hay en el semiplano derecho?

Respuesta: **2 raíces** (un cambio de `+3` a `-2` y otro cambio de `-2` a `+5`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Código y verificación
```python
# verificacion.py
from sympy import symbols, solve, re

s = symbols("s")
raices = solve(s ** 3 + 6 * s ** 2 + 11 * s + 6, s)
inestables = sum(1 for r in raices if re(r) > 0)
print("raices:", raices)
print("raices_en_semiplano_derecho:", inestables)
```

```bash
python3 verificacion.py
```

#### Ejercicio verificable 2
Avanzado. Si la primera columna completa de Routh es `[1, 4, -3, 12]`, ¿cuántos polos están en el semiplano derecho?

<details>
<summary>Ver solución comentada</summary>

Hay 2 cambios de signo (`+4 → -3` y `-3 → +12`), por lo que hay exactamente **2** raíces en el semiplano derecho.

</details>

**Respuesta esperada:** 2

</details>

### Tema 3: Casos especiales del arreglo de Routh · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- resolver el caso de **cero en la primera columna** (sustituyendo por \(\varepsilon \to 0^+\));
- resolver el caso de **fila completa de ceros** construyendo el polinomio auxiliar \(A(s)\) y su derivada \(dA/ds\);
- identificar raíces simétricas respecto al origen (por ejemplo polos oscilatorios puros \(\pm j\omega\)).

**Conceptos clave:** `cero aislado ε`, `fila de ceros`, `polinomio auxiliar`, `derivada dA/ds`

**Problema real:** Al calcular la fila de \(s^1\) te queda `0 0`. Si te detienes ahí pierdes la cuenta de estabilidad o ignoras que el sistema está oscilando sostenidamente sobre el eje imaginario.

**Modelo mental:** Una fila completa de ceros no es un error de cálculo: es una alarma que avisa que hay raíces simétricas (como \(\pm j\omega\)). El polinomio auxiliar \(A(s)\) de la fila de arriba guarda exactamente esas raíces simétricas, y su derivada desatasca la tabla para seguir contando.

#### CÓMO FUNCIONA

En \(s^3 + 2s^2 + 4s + 8\):
- Fila \(s^3\): `1   4`
- Fila \(s^2\): `2   8` → Polinomio auxiliar \(A(s) = 2s^2 + 8\).
- Fila \(s^1\) da `0`: derivas \(A'(s) = 4s\) y pones `4` en \(s^1\).
- \(A(s) = 0 \implies 2s^2 + 8 = 0 \implies s = \pm 2j\) (oscilación sostenida).

**Trampa común:** En una fila completa de ceros, NO sustituyas la fila por \(\varepsilon\); usa siempre la derivada del polinomio auxiliar de la fila inmediatamente superior.

#### Checkpoint 3.1
¿Qué indica físicamente una fila completa de ceros en Routh cuando no hay cambios de signo arriba ni abajo?

Respuesta: Presencia de raíces simétricas sobre el eje imaginario (\(\pm j\omega\)), es decir, oscilación marginal sostenida.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Código y verificación
```python
# verificacion.py
from sympy import symbols, solve

s = symbols("s")
raices = solve(s ** 3 + 2 * s ** 2 + 4 * s + 8, s)
print("raices:", raices)
```

```bash
python3 verificacion.py
```

#### Ejercicio verificable 3
Avanzado. Cuando aparece una fila completa de ceros en el arreglo de Routh, ¿qué operación aplicas sobre el polinomio auxiliar \(A(s)\) de la fila superior para rellenar la fila nula?

<details>
<summary>Ver solución comentada</summary>

Calculas la **derivada** \(dA(s)/ds\) respecto a \(s\) y usas sus coeficientes para reemplazar la fila completa de ceros.

</details>

**Respuesta esperada:** derivada

</details>

### Tema 4: Rango de K para estabilidad · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- dejar la ganancia \(K\) simbólica dentro de la tabla de Routh;
- plantear todas las desigualdades de la primera columna \(> 0\) para encontrar el rango estable de \(K\);
- hallar la frecuencia \(\omega\) exacta donde el lazo empieza a oscilar sostenidamente cuando \(K = K_{\text{crit}}\).

**Conceptos clave:** `ganancia crítica`, `rango estable`, `frecuencia de oscilación`

#### CÓMO FUNCIONA

Para \(s(s+1)(s+2) + K = s^3 + 3s^2 + 2s + K = 0\):
- Fila \(s^3\): `1   2`
- Fila \(s^2\): `3   K`
- Fila \(s^1\): \(\frac{6 - K}{3}\)
- Fila \(s^0\): `K`
Exigiendo todos \(> 0\): \(0 < K < 6\). En \(K_{\text{crit}} = 6\), la fila \(s^2\) da \(A(s) = 3s^2 + 6 = 0 \implies s = \pm j\sqrt{2}\text{ rad/s}\).

**Trampa común:** Olvidar la condición de la última fila (`K > 0`): un rango incompleto como `K < 6` permitiría ganancias negativas inestables.

#### Checkpoint 4.1
En \(s^3 + 3s^2 + 2s + K = 0\), ¿qué rango exacto de \(K\) hace que la primera columna sea estrictamente positiva?

Respuesta: \(0 < K < 6\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Código y verificación
```python
# verificacion.py
from sympy import symbols, solve

s, K = symbols("s K")
char = s * (s + 1) * (s + 2) + K
print("raices en K=6:", solve(char.subs(K, 6), s))
```

```bash
python3 verificacion.py
```

#### Resumen
- Todos los polos con \(\operatorname{Re}(s) < 0\) equivale a estabilidad BIBO.
- Cero cambios de signo en la primera columna de Routh garantiza estabilidad sin factorizar.
- Con \(K\) simbólica en Routh determinas el intervalo exacto de ganancias seguras y \(K_{\text{crit}}\).

#### Ejercicio verificable 4
Avanzado. Para \(s^3 + 3s^2 + 2s + K = 0\), ¿cuál es la ganancia crítica máxima positiva \(K_{\text{crit}}\) en el límite de estabilidad?

<details>
<summary>Ver solución comentada</summary>

De \(\frac{6 - K}{3} > 0\) resulta \(K < 6\), luego en \(K = 6\) la fila de \(s^1\) se anula y aparecen polos en \(\pm j\sqrt{2}\).

</details>

**Respuesta esperada:** 6

</details>

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Estabilidad y criterio de Routh-Hurwitz** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Estabilidad y criterio de Routh-Hurwitz** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Estabilidad y criterio de Routh-Hurwitz** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.

</details>
