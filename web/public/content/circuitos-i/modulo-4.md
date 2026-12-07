# Módulo 4: Resistencias en paralelo, divisor de corriente y redes mixtas

**Vienes de:** [Circuitos, módulo 2](/curso/circuitos-i/3) — ya analizas circuitos en serie.
**Necesitas:** Ley de Ohm y serie ([Módulo 2](/curso/circuitos-i/3)).
**Al terminar podrás:**
- Deducir la resistencia equivalente en paralelo y la fórmula del divisor de corriente.
- Reducir redes mixtas serie-paralelo ordenadamente desde el extremo opuesto a la fuente.
- Aplicar la transformación estrella-triángulo (\(Y\text{–}\Delta\)).

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **Resistencias en paralelo, divisor de corriente y redes mixtas**.

**Ficha conceptual (las 5 preguntas clave para Resistencias en paralelo, divisor de corriente y redes mixtas):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Relación física entre voltaje, corriente, resistencia y potencia en redes de corriente continua. |
| **Para qué sirve** | Calcular corrientes, caídas de tensión y potencias en cualquier circuito lineal DC. |
| **De dónde sale** | De las leyes de conservación de carga (LKC) y energía (LKV) junto a la Ley de Ohm. |
| **Por qué se aplica aquí** | Porque todo diseño electrónico o de control parte de polarizar y alimentar correctamente redes DC. |
| **Cómo se comprueba** | Verificando que en cada nodo \(\sum I = 0\) y en la red completa \(\sum P_{\text{entregada}} = \sum P_{\text{absorbida}}\). |


### Tema 1: Por qué en paralelo el voltaje es el mismo · Básico · 20 min

#### Problema de apertura
Conectas \(3\,\Omega\) y \(6\,\Omega\) en paralelo con una fuente de \(6\,\text{A}\). ¿La resistencia equivalente será mayor o menor que \(3\,\Omega\)?

Dos elementos están en **paralelo** cuando están conectados entre exactamente el **mismo par de nodos**. Como la diferencia de potencial entre dos nodos tiene un único valor \(V\), todos los elementos en paralelo comparten el **mismo voltaje \(V\)**.

### Tema 2: Resistencia equivalente en paralelo y atajo producto/suma · Básico · 25 min

La corriente total \(I\) que entra al nodo se reparte entre las ramas: \(I = I_1 + I_2 + \dots + I_n\). Por Ley de Ohm:

\[
\begin{aligned}
\frac{V}{R_{\text{eq}}} &= \frac{V}{R_1} + \frac{V}{R_2} + \dots + \frac{V}{R_n} \implies \boxed{\,\frac{1}{R_{\text{eq}}} = \frac{1}{R_1} + \frac{1}{R_2} + \dots + \frac{1}{R_n}\,}
\end{aligned}
\]

Para **dos** resistores: \(\frac{1}{R_{\text{eq}}} = \frac{R_1 + R_2}{R_1 R_2} \implies \boxed{\,R_{\text{eq}} = \frac{R_1 R_2}{R_1 + R_2}\,}\) (siempre menor que la menor resistencia).

### Tema 3: Divisor de corriente deducido · Básico · 25 min

En dos ramas paralelas alimentadas por \(I_s\), el voltaje común vale \(V = I_s R_{\text{eq}} = I_s \frac{R_1 R_2}{R_1 + R_2}\). La corriente por \(R_1\) es \(I_1 = V / R_1\):

\[
\boxed{\,I_1 = I_s\,\frac{R_2}{R_1 + R_2}, \qquad I_2 = I_s\,\frac{R_1}{R_1 + R_2}\,}
\]

(Observa que en el numerador va la resistencia **opuesta**: pasa más corriente por la rama de menor resistencia.)

![Divisor de corriente en paralelo](/content/figures/circuitos/c03-divisor-corriente.svg)

### Tema 4: Reducción de redes mixtas y transformación Y–Δ · Intermedio · 30 min

Para reducir una red mixta, identifica grupos puros en serie o paralelo empezando desde el extremo más alejado de la fuente. Cuando ninguna pareja está en serie ni en paralelo (configuración puente), convierte el triángulo (\(\Delta\)) en estrella (\(Y\)):

![Red mixta serie-paralelo](/content/figures/circuitos/c03-red-mixta.svg)

\[
R_1 = \frac{R_b R_c}{R_a + R_b + R_c}, \qquad R_2 = \frac{R_a R_c}{R_a + R_b + R_c}, \qquad R_3 = \frac{R_a R_b}{R_a + R_b + R_c}
\]

### Tema 5: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Paralelo de dos resistencias](/content/figures/circuitos/ex03-1.svg)

Calcula \(R_{\text{eq}}\) y las corrientes \(I_1, I_2\) para \(I_s = 6\,\text{A}\), \(R_1 = 3\,\Omega\), \(R_2 = 6\,\Omega\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(R_{\text{eq}}\) y las corrientes \(I_1, I_2\) para \(I_s = 6\,\text{A}\), \(R_1 = 3\,\Omega\), \(R_2 = 6\,\Omega\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Las leyes de conservación dictan que la suma algebraica de corrientes en todo nodo es cero (LKC) y la suma de voltajes en toda malla cerrada es cero (LKV). Combinadas con la Ley de Ohm (\(v = R\,i\)) reducen cualquier red resistiva a un sistema lineal.
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \[R_{\text{eq}} = \frac{3\cdot 6}{3+6} = \mathbf{2\,\Omega}, \quad I_1 = 6\cdot\frac{6}{9} = \mathbf{4\,\text{A}}, \quad I_2 = 6\cdot\frac{3}{9} = \mathbf{2\,\text{A}}\]
- **Comprobación:** Comprueba el balance de potencia en la red (\(\sum P_{\text{entregada}} = \sum P_{\text{absorbida}}\)) y la LKC en cada nodo.

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Paralelo de tres resistencias](/content/figures/circuitos/ex03-2.svg)

Calcula \(R_{\text{eq}}\) de \(10\,\Omega \parallel 20\,\Omega \parallel 20\,\Omega\) alimentadas con \(I_s = 10\,\text{A}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(R_{\text{eq}}\) de \(10\,\Omega \parallel 20\,\Omega \parallel 20\,\Omega\) alimentadas con \(I_s = 10\,\text{A}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** \(20\parallel 20 = 10\,\Omega\); luego \(10\parallel 10 = \mathbf{5\,\Omega}\). Voltaje común \(V = 10\cdot 5 = \mathbf{50\,\text{V}}\).
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

![Divisor de corriente](/content/figures/circuitos/ex03-3.svg)

Si \(I_s = 15\,\text{mA}\) se reparte entre \(R_1 = 4\,\text{k}\Omega\) y \(R_2 = 6\,\text{k}\Omega\), halla \(I_1\) e \(I_2\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Si \(I_s = 15\,\text{mA}\) se reparte entre \(R_1 = 4\,\text{k}\Omega\) y \(R_2 = 6\,\text{k}\Omega\), **TE PIDEN:** halla \(I_1\) e \(I_2\).
- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** \[I_1 = 15\cdot\frac{6}{10} = \mathbf{9\,\text{mA}}, \qquad I_2 = 15\cdot\frac{4}{10} = \mathbf{6\,\text{mA}}\]
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Red mixta escalera](/content/figures/circuitos/circuitos-i-m4-fig2-791.svg)

Reduce la red mixta desde la derecha: \(2\,\Omega\) en serie con \(4\,\Omega\), en paralelo con \(12\,\Omega\), y todo en serie con \(4\,\Omega\). Halla \(R_{\text{eq}}\) e \(I_{\text{total}}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reduce la red mixta desde la derecha: \(2\,\Omega\) en serie con \(4\,\Omega\), en paralelo con \(12\,\Omega\), y todo en serie con \(4\,\Omega\). **TE PIDEN:** Halla \(R_{\text{eq}}\) e \(I_{\text{total}}\).
- **Regla aplicada y por qué (teoría):** Las leyes de conservación dictan que la suma algebraica de corrientes en todo nodo es cero (LKC) y la suma de voltajes en toda malla cerrada es cero (LKV). Combinadas con la Ley de Ohm (\(v = R\,i\)) reducen cualquier red resistiva a un sistema lineal.
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento:** Reducir desde el extremo derecho hacia la fuente identificando grupos puros en serie y en paralelo.
- **Paso 3 · Despeje y cálculo:** Serie derecha: \(2+4 = 6\,\Omega\). Paralelo: \(12\parallel 6 = \frac{72}{18} = 4\,\Omega\).
- **Paso 4 · Resultado final:** Serie izquierda: \(R_{\text{eq}} = 4 + 4 = \mathbf{8\,\Omega}\). Corriente total: \(I_{\text{total}} = 18/8 = \mathbf{2.25\,\text{A}}\).
- **Comprobación:** Comprueba el balance de potencia en la red (\(\sum P_{\text{entregada}} = \sum P_{\text{absorbida}}\)) y la LKC en cada nodo.

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

![Red mixta con puente simple](/content/figures/circuitos/ex03-5.svg)

Halla \(R_{\text{eq}}\) visto por la fuente de \(24\,\text{V}\) si \(R_1 = 4\,\Omega\) está en serie con \((6\,\Omega \parallel 3\,\Omega)\) y \(2\,\Omega\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Halla \(R_{\text{eq}}\) visto por la fuente de \(24\,\text{V}\) si \(R_1 = 4\,\Omega\) está en serie con \((6\,\Omega \parallel 3\,\Omega)\) y \(2\,\Omega\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** \(6\parallel 3 = 2\,\Omega\); en serie con \(4\,\Omega\) y \(2\,\Omega\): \(R_{\text{eq}} = 4 + 2 + 2 = \mathbf{8\,\Omega}\), \(I = \mathbf{3\,\text{A}}\).
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

![Transformación Δ → Y simétrica](/content/figures/circuitos/ex03-6.svg)

Un triángulo (\(\Delta\)) equilibrado tiene tres resistencias iguales \(R_\Delta = 12\,\Omega\). Halla las tres resistencias equivalentes en estrella (Y).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un triángulo (\(\Delta\)) equilibrado tiene tres resistencias iguales \(R_\Delta = 12\,\Omega\). **TE PIDEN:** Halla las tres resistencias equivalentes en estrella (Y).
- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** Por la fórmula \(R_Y = R_\Delta / 3\): cada rama de la estrella vale \(12 / 3 = \mathbf{4\,\Omega}\).
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

![Transformación Δ → Y general](/content/figures/circuitos/ex03-7.svg)

Un triángulo tiene lados \(R_a = 10\,\Omega, R_b = 15\,\Omega, R_c = 25\,\Omega\). Calcula las resistencias de la estrella equivalente \(R_1, R_2, R_3\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En la transformación \(\Delta \to Y\) en DC, cada resistencia de la estrella equivale al producto de las dos resistencias del triángulo adyacentes a ese nodo dividido entre la suma de las tres resistencias del triángulo.
- **Mapa de la pregunta — TE DAN:** Un triángulo tiene lados \(R_a = 10\,\Omega, R_b = 15\,\Omega, R_c = 25\,\Omega\). Calcula las resistencias de la estrella equivalente \(R_1, R_2, R_3\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Desarrollo paso a paso:** Suma \(S = 10+15+25 = 50\,\Omega\).
\(R_1 = \frac{15\cdot 25}{50} = \mathbf{7.5\,\Omega}\), \(R_2 = \frac{10\cdot 25}{50} = \mathbf{5\,\Omega}\), \(R_3 = \frac{10\cdot 15}{50} = \mathbf{3\,\Omega}\).
- **Comprobación:** Verifica que cada resistencia de la estrella sea menor que las del triángulo y que las unidades estén en \(\Omega\).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

![Corriente en rama profunda de red mixta](/content/figures/circuitos/circuitos-i-m4-fig3-791.svg)

En la red mixta del ejercicio 4 (\(V_s = 18\,\text{V}\)), halla la corriente que circula por el resistor final de \(4\,\Omega\) a la derecha.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** Al llegar a un nodo con dos ramas en paralelo, la corriente total se reparte según el divisor de corriente (\(I_1 = I_s \frac{R_2}{R_1+R_2}\)): pasa más corriente por la rama de menor resistencia.
- **Mapa de la pregunta — TE DAN:** En la red mixta del ejercicio 4 (\(V_s = 18\,\text{V}\)), halla la corriente que circula por el resistor final de \(4\,\Omega\) a la derecha.
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Desarrollo paso a paso:** La corriente total es \(2.25\,\text{A}\). Al llegar al paralelo \(12\,\Omega \parallel 6\,\Omega\), la corriente por la rama derecha (\(6\,\Omega\)) vale \(2.25\cdot\frac{12}{12+6} = \mathbf{1.5\,\text{A}}\).
- **Comprobación:** Verifica que la suma de corrientes en el nodo paralelo sea \(1.5 + 0.75 = 2.25\,\text{A}\) (LKC) y que las unidades sean consistentes (V, A, \(\Omega\)).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice por cuál rama pasa más corriente: ¿por la de \(3\,\Omega\) o la de \(6\,\Omega\)?

<details>
<summary>Comprobar predicción</summary>

Por la de \(3\,\Omega\) (el doble de corriente: \(4\,\text{A}\) vs \(2\,\text{A}\)).

</details>

#### Detecta el error
Un compañero escribió \(I_1 = I_s \frac{R_1}{R_1+R_2}\) copiando el divisor de voltaje. Explica por qué en paralelo va la resistencia opuesta.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 2](/curso/circuitos-i/3).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 4](/curso/circuitos-i/5).

## Resumen de fórmulas

| Fórmula | Significado | Dónde se dedujo |
|---|---|---|
| \(R_{\text{eq}} = \frac{R_1 R_2}{R_1+R_2}\) | Paralelo de dos resistores | Tema 2 |
| \(I_1 = I_s \frac{R_2}{R_1+R_2}\) | Divisor de corriente | Tema 3 |

## Bibliografía
- Sadiku, M. *Fundamentos de circuitos eléctricos*, McGraw-Hill, Cap. 2.6–2.7.