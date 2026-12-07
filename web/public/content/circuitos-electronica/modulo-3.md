# Módulo 3: Resistencias en paralelo, divisor de corriente y redes mixtas

**Vienes de:** [Circuitos, módulo 2](/curso/circuitos-electronica/2) — ya analizas circuitos en serie.
**Necesitas:** Ley de Ohm y serie ([Módulo 2](/curso/circuitos-electronica/2)).
**Al terminar podrás:**
- Deducir la resistencia equivalente en paralelo y la fórmula del divisor de corriente.
- Reducir redes mixtas serie-paralelo ordenadamente desde el extremo opuesto a la fuente.
- Aplicar la transformación estrella-triángulo (\(Y\text{–}\Delta\)).

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **Resistencias en paralelo, divisor de corriente y redes mixtas**.

### Tema 1: Por qué en paralelo el voltaje es el mismo · Básico · 20 min

**Fundamento teórico:** En **Por qué en paralelo el voltaje es el mismo**, las relaciones entre tensión, corriente y potencia derivan directamente de las leyes de Kirchhoff (conservación de carga en nodos y conservación de energía en lazos) combinadas con la ecuación constitutiva de cada elemento lineal o semiconductor. Antes de sustituir valores numéricos, define explícitamente tus nodos de referencia, sentidos positivos de corriente y polaridades para evitar inconsistencias de signo.

#### Problema de apertura
Conectas \(3\,\Omega\) y \(6\,\Omega\) en paralelo con una fuente de \(6\,\text{A}\). ¿La resistencia equivalente será mayor o menor que \(3\,\Omega\)?

Dos elementos están en **paralelo** cuando están conectados entre exactamente el **mismo par de nodos**. Como la diferencia de potencial entre dos nodos tiene un único valor \(V\), todos los elementos en paralelo comparten el **mismo voltaje \(V\)**.

#### Procedimiento y ejemplo resuelto paso a paso (Por qué en paralelo el voltaje es el mismo)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Por qué en paralelo el voltaje es el mismo**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Por qué en paralelo el voltaje es el mismo** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

### Tema 2: Resistencia equivalente en paralelo y atajo producto/suma · Básico · 25 min

**Fundamento teórico:** En **Resistencia equivalente en paralelo y atajo producto/suma**, las relaciones entre tensión, corriente y potencia derivan directamente de las leyes de Kirchhoff (conservación de carga en nodos y conservación de energía en lazos) combinadas con la ecuación constitutiva de cada elemento lineal o semiconductor. Antes de sustituir valores numéricos, define explícitamente tus nodos de referencia, sentidos positivos de corriente y polaridades para evitar inconsistencias de signo.

La corriente total \(I\) que entra al nodo se reparte entre las ramas: \(I = I_1 + I_2 + \dots + I_n\). Por Ley de Ohm:

\[
\begin{aligned}
\frac{V}{R_{\text{eq}}} &= \frac{V}{R_1} + \frac{V}{R_2} + \dots + \frac{V}{R_n} \implies \boxed{\,\frac{1}{R_{\text{eq}}} = \frac{1}{R_1} + \frac{1}{R_2} + \dots + \frac{1}{R_n}\,}
\end{aligned}
\]

Para **dos** resistores: \(\frac{1}{R_{\text{eq}}} = \frac{R_1 + R_2}{R_1 R_2} \implies \boxed{\,R_{\text{eq}} = \frac{R_1 R_2}{R_1 + R_2}\,}\) (siempre menor que la menor resistencia).

#### Procedimiento y ejemplo resuelto paso a paso (Resistencia equivalente en paralelo y atajo producto/suma)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Resistencia equivalente en paralelo y atajo producto/suma**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Resistencia equivalente en paralelo y atajo producto/suma** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

### Tema 3: Divisor de corriente deducido · Básico · 25 min

**Fundamento teórico:** En **Divisor de corriente deducido**, las relaciones entre tensión, corriente y potencia derivan directamente de las leyes de Kirchhoff (conservación de carga en nodos y conservación de energía en lazos) combinadas con la ecuación constitutiva de cada elemento lineal o semiconductor. Antes de sustituir valores numéricos, define explícitamente tus nodos de referencia, sentidos positivos de corriente y polaridades para evitar inconsistencias de signo.

En dos ramas paralelas alimentadas por \(I_s\), el voltaje común vale \(V = I_s R_{\text{eq}} = I_s \frac{R_1 R_2}{R_1 + R_2}\). La corriente por \(R_1\) es \(I_1 = V / R_1\):

\[
\boxed{\,I_1 = I_s\,\frac{R_2}{R_1 + R_2}, \qquad I_2 = I_s\,\frac{R_1}{R_1 + R_2}\,}
\]

(Observa que en el numerador va la resistencia **opuesta**: pasa más corriente por la rama de menor resistencia.)

![Divisor de corriente en paralelo](/content/figures/circuitos/c03-divisor-corriente.svg)

#### Procedimiento y ejemplo resuelto paso a paso (Divisor de corriente deducido)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Divisor de corriente deducido**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Divisor de corriente deducido** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

### Tema 4: Reducción de redes mixtas y transformación Y–Δ · Intermedio · 30 min

**Fundamento teórico:** En **Reducción de redes mixtas y transformación Y–Δ**, las relaciones entre tensión, corriente y potencia derivan directamente de las leyes de Kirchhoff (conservación de carga en nodos y conservación de energía en lazos) combinadas con la ecuación constitutiva de cada elemento lineal o semiconductor. Antes de sustituir valores numéricos, define explícitamente tus nodos de referencia, sentidos positivos de corriente y polaridades para evitar inconsistencias de signo.

Para reducir una red mixta, identifica grupos puros en serie o paralelo empezando desde el extremo más alejado de la fuente. Cuando ninguna pareja está en serie ni en paralelo (configuración puente), convierte el triángulo (\(\Delta\)) en estrella (\(Y\)):

![Red mixta serie-paralelo](/content/figures/circuitos/c03-red-mixta.svg)

\[
R_1 = \frac{R_b R_c}{R_a + R_b + R_c}, \qquad R_2 = \frac{R_a R_c}{R_a + R_b + R_c}, \qquad R_3 = \frac{R_a R_b}{R_a + R_b + R_c}
\]

#### Procedimiento y ejemplo resuelto paso a paso (Reducción de redes mixtas y transformación Y–Δ)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Reducción de redes mixtas y transformación Y–Δ**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Reducción de redes mixtas y transformación Y–Δ** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

### Tema 5: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Paralelo de dos resistencias](/content/figures/circuitos/ex03-1.svg)

Calcula \(R_{\text{eq}}\) y las corrientes \(I_1, I_2\) para \(I_s = 6\,\text{A}\), \(R_1 = 3\,\Omega\), \(R_2 = 6\,\Omega\).

<details>
<summary>Ver solución paso a paso</summary>

\[R_{\text{eq}} = \frac{3\cdot 6}{3+6} = \mathbf{2\,\Omega}, \quad I_1 = 6\cdot\frac{6}{9} = \mathbf{4\,\text{A}}, \quad I_2 = 6\cdot\frac{3}{9} = \mathbf{2\,\text{A}}\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Paralelo de tres resistencias](/content/figures/circuitos/ex03-2.svg)

Calcula \(R_{\text{eq}}\) de \(10\,\Omega \parallel 20\,\Omega \parallel 20\,\Omega\) alimentadas con \(I_s = 10\,\text{A}\).

<details>
<summary>Ver solución paso a paso</summary>

\(20\parallel 20 = 10\,\Omega\); luego \(10\parallel 10 = \mathbf{5\,\Omega}\). Voltaje común \(V = 10\cdot 5 = \mathbf{50\,\text{V}}\).

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

![Divisor de corriente](/content/figures/circuitos/ex03-3.svg)

Si \(I_s = 15\,\text{mA}\) se reparte entre \(R_1 = 4\,\text{k}\Omega\) y \(R_2 = 6\,\text{k}\Omega\), halla \(I_1\) e \(I_2\).

<details>
<summary>Ver solución paso a paso</summary>

\[I_1 = 15\cdot\frac{6}{10} = \mathbf{9\,\text{mA}}, \qquad I_2 = 15\cdot\frac{4}{10} = \mathbf{6\,\text{mA}}\]

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Red mixta escalera](/content/figures/circuitos/c03-red-mixta.svg)

Reduce la red mixta desde la derecha: \(2\,\Omega\) en serie con \(4\,\Omega\), en paralelo con \(12\,\Omega\), y todo en serie con \(4\,\Omega\). Halla \(R_{\text{eq}}\) e \(I_{\text{total}}\).

<details>
<summary>Ver solución paso a paso</summary>

1. Serie derecha: \(2+4 = 6\,\Omega\).
2. Paralelo: \(12\parallel 6 = \frac{72}{18} = 4\,\Omega\).
3. Serie izquierda: \(R_{\text{eq}} = 4 + 4 = \mathbf{8\,\Omega}\).
4. \(I_{\text{total}} = 18/8 = \mathbf{2.25\,\text{A}}\).

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

![Red mixta con puente simple](/content/figures/circuitos/ex03-5.svg)

Halla \(R_{\text{eq}}\) visto por la fuente de \(24\,\text{V}\) si \(R_1 = 4\,\Omega\) está en serie con \((6\,\Omega \parallel 3\,\Omega)\) y \(2\,\Omega\).

<details>
<summary>Ver solución paso a paso</summary>

\(6\parallel 3 = 2\,\Omega\); en serie con \(4\,\Omega\) y \(2\,\Omega\): \(R_{\text{eq}} = 4 + 2 + 2 = \mathbf{8\,\Omega}\), \(I = \mathbf{3\,\text{A}}\).

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

![Transformación Δ → Y simétrica](/content/figures/circuitos/ex03-6.svg)

Un triángulo (\(\Delta\)) equilibrado tiene tres resistencias iguales \(R_\Delta = 12\,\Omega\). Halla las tres resistencias equivalentes en estrella (Y).

<details>
<summary>Ver solución paso a paso</summary>

Por la fórmula \(R_Y = R_\Delta / 3\): cada rama de la estrella vale \(12 / 3 = \mathbf{4\,\Omega}\).

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

![Transformación Δ → Y general](/content/figures/circuitos/ex03-7.svg)

Un triángulo tiene lados \(R_a = 10\,\Omega, R_b = 15\,\Omega, R_c = 25\,\Omega\). Calcula las resistencias de la estrella equivalente \(R_1, R_2, R_3\).

<details>
<summary>Ver solución paso a paso</summary>

Suma \(S = 10+15+25 = 50\,\Omega\).
\(R_1 = \frac{15\cdot 25}{50} = \mathbf{7.5\,\Omega}\), \(R_2 = \frac{10\cdot 25}{50} = \mathbf{5\,\Omega}\), \(R_3 = \frac{10\cdot 15}{50} = \mathbf{3\,\Omega}\).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

![Corriente en rama profunda de red mixta](/content/figures/circuitos/c03-red-mixta.svg)

En la red mixta del ejercicio 4 (\(V_s = 18\,\text{V}\)), halla la corriente que circula por el resistor final de \(4\,\Omega\) a la derecha.

<details>
<summary>Ver solución paso a paso</summary>

La corriente total es \(2.25\,\text{A}\). Al llegar al paralelo \(12\,\Omega \parallel 6\,\Omega\), la corriente por la rama derecha (\(6\,\Omega\)) vale \(2.25\cdot\frac{12}{12+6} = \mathbf{1.5\,\text{A}}\).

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
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 2](/curso/circuitos-electronica/2).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 4](/curso/circuitos-electronica/4).

## Resumen de fórmulas

| Fórmula | Significado | Dónde se dedujo |
|---|---|---|
| \(R_{\text{eq}} = \frac{R_1 R_2}{R_1+R_2}\) | Paralelo de dos resistores | Tema 2 |
| \(I_1 = I_s \frac{R_2}{R_1+R_2}\) | Divisor de corriente | Tema 3 |

## Bibliografía
- Sadiku, M. *Fundamentos de circuitos eléctricos*, McGraw-Hill, Cap. 2.6–2.7.

#### Procedimiento y ejemplo resuelto paso a paso (Ejercicios propuestos)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Ejercicios propuestos**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Ejercicios propuestos** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

