# Módulo 3: Resistencias en serie y divisor de voltaje

**Vienes de:** [Circuitos, módulo 1](/curso/circuitos-i/2) — ya dominas Ley de Ohm y potencia.
**Necesitas:** Ley de Ohm ([Módulo 1](/curso/circuitos-i/2)).
**Al terminar podrás:**
- Justificar por qué en elementos en serie circula exactamente la misma corriente.
- Deducir la resistencia equivalente en serie y la fórmula del divisor de voltaje.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **Resistencias en serie y divisor de voltaje**.

**Ficha conceptual (las 5 preguntas clave para Resistencias en serie y divisor de voltaje):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Relación física entre voltaje, corriente, resistencia y potencia en redes de corriente continua. |
| **Para qué sirve** | Calcular corrientes, caídas de tensión y potencias en cualquier circuito lineal DC. |
| **De dónde sale** | De las leyes de conservación de carga (LKC) y energía (LKV) junto a la Ley de Ohm. |
| **Por qué se aplica aquí** | Porque todo diseño electrónico o de control parte de polarizar y alimentar correctamente redes DC. |
| **Cómo se comprueba** | Verificando que en cada nodo \(\sum I = 0\) y en la red completa \(\sum P_{\text{entregada}} = \sum P_{\text{absorbida}}\). |


### Tema 1: Por qué en serie la corriente es la misma · Básico · 20 min

**Fundamento teórico:** Dos o más elementos están en **serie** únicamente si comparten un nodo exclusivo sin ninguna tercera rama conectada en medio. Por conservación de carga (LKC en ese nodo interno), toda la carga que sale de un elemento entra íntegramente al siguiente, garantizando que compartan exactamente la misma corriente \(i\).

#### Problema de apertura
Tienes una fuente de \(12\,\text{V}\) pero tu sensor solo soporta \(8\,\text{V}\). ¿Cómo divides exactamente el voltaje usando dos resistores en serie?

Dos elementos están en **serie** cuando comparten un único nodo y no hay ningún otro cable conectado a ese nodo intermedio. Como la carga eléctrica no puede acumularse ni desaparecer en un nodo (conservación de la carga), toda carga que sale del primer elemento entra al segundo: **la corriente \(I\) es idéntica en todos los elementos en serie**.

### Tema 2: Resistencia equivalente en serie deducida · Básico · 25 min

Aplicando la Ley de Ohm a cada resistor en serie, la suma de las caídas de voltaje debe igualar al voltaje total \(V_i\) entregado por la fuente:

\[
\begin{aligned}
V_i &= V_1 + V_2 + \dots + V_n \\
    &= I R_1 + I R_2 + \dots + I R_n = I\,(R_1 + R_2 + \dots + R_n)
\end{aligned}
\]

Para que un solo resistor equivalente \(R_{\text{eq}}\) absorba la misma corriente \(I = V_i / R_{\text{eq}}\):

\[
\boxed{\,R_{\text{eq}} = R_1 + R_2 + \dots + R_n\,}
\]

### Tema 3: Divisor de voltaje deducido · Básico · 30 min

En dos resistores en serie \(R_1\) y \(R_2\) alimentados por \(V_i\), la corriente única es \(I = \frac{V_i}{R_1 + R_2}\). Por Ley de Ohm, el voltaje sobre \(R_2\) vale:

\[
\boxed{\,V_o = I R_2 = V_i\,\frac{R_2}{R_1 + R_2}\,}
\]

![Divisor de voltaje con R1 y R2 en serie](/content/figures/circuitos/c02-divisor-voltaje.svg)

### Tema 4: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Divisor de voltaje básico](/content/figures/circuitos/ex02-1.svg)

Calcula \(R_{\text{eq}}\), la corriente \(I\) y el voltaje de salida \(V_o\) sobre \(R_2 = 4\,\text{k}\Omega\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(R_{\text{eq}}\), la corriente \(I\) y el voltaje de salida \(V_o\) sobre \(R_2 = 4\,\text{k}\Omega\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Las leyes de conservación dictan que la suma algebraica de corrientes en todo nodo es cero (LKC) y la suma de voltajes en toda malla cerrada es cero (LKV). Combinadas con la Ley de Ohm (\(v = R\,i\)) reducen cualquier red resistiva a un sistema lineal.
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \[R_{\text{eq}} = 2 + 4 = \mathbf{6\,\text{k}\Omega}, \qquad I = \frac{12}{6\,\text{k}} = \mathbf{2\,\text{mA}}, \qquad V_o = 12\cdot\frac{4}{2+4} = \mathbf{8\,\text{V}}\]
- **Comprobación:** Comprueba el balance de potencia en la red (\(\sum P_{\text{entregada}} = \sum P_{\text{absorbida}}\)) y la LKC en cada nodo.

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Tres resistencias en serie](/content/figures/circuitos/ex02-2.svg)

Halla \(R_{\text{eq}}\) y el voltaje sobre la resistencia de \(5\,\Omega\) si \(V_s = 24\,\text{V}\), \(R_1 = 3\,\Omega\), \(R_2 = 5\,\Omega\), \(R_3 = 4\,\Omega\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Halla \(R_{\text{eq}}\) y el voltaje sobre la resistencia de \(5\,\Omega\) si \(V_s = 24\,\text{V}\), \(R_1 = 3\,\Omega\), \(R_2 = 5\,\Omega\), \(R_3 = 4\,\Omega\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** \(R_{\text{eq}} = 3+5+4 = \mathbf{12\,\Omega}\). \(V_{R2} = 24\cdot\frac{5}{12} = \mathbf{10\,\text{V}}\).
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

![Diseño de divisor para 3.3 V](/content/figures/circuitos/ex02-3.svg)

Con \(V_i = 12\,\text{V}\) y \(R_2 = 3.3\,\text{k}\Omega\), ¿qué valor debe tener \(R_1\) para obtener \(V_o = 3.3\,\text{V}\)?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Con \(V_i = 12\,\text{V}\) y \(R_2 = 3.3\,\text{k}\Omega\), **TE PIDEN:** ¿qué valor debe tener \(R_1\) para obtener \(V_o = 3.3\,\text{V}\)?
- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** \[3.3 = 12\cdot\frac{3.3\,\text{k}}{R_1 + 3.3\,\text{k}} \implies R_1 + 3.3\,\text{k} = 12\,\text{k} \implies \mathbf{R_1 = 8.7\,\text{k}\Omega}\]
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Divisor de potencia en serie](/content/figures/circuitos/ex02-4.svg)

En el divisor \(V_i = 15\,\text{V}\), \(R_1 = 2\,\Omega\), \(R_2 = 3\,\Omega\), halla la potencia disipada en cada resistor y comprueba el total.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En el divisor \(V_i = 15\,\text{V}\), \(R_1 = 2\,\Omega\), \(R_2 = 3\,\Omega\), **TE PIDEN:** halla la potencia disipada en cada resistor y comprueba el total.
- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** \(I = 15/5 = 3\,\text{A}\). \(P_1 = 3^2(2) = \mathbf{18\,\text{W}}\), \(P_2 = 3^2(3) = \mathbf{27\,\text{W}}\). Total \(45\,\text{W} = 15(3)\).
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

![Potenciómetro como divisor](/content/figures/circuitos/ex02-5.svg)

Un potenciómetro total de \(10\,\text{k}\Omega\) se alimenta con \(10\,\text{V}\) y su cursor está al \(30\%\) desde tierra. ¿Cuál es \(V_o\)?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un potenciómetro total de \(10\,\text{k}\Omega\) se alimenta con \(10\,\text{V}\) y su cursor está al \(30\%\) desde tierra. **TE PIDEN:** ¿Cuál es \(V_o\)?
- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** \(R_2 = 3\,\text{k}\Omega\), \(R_1 = 7\,\text{k}\Omega \implies V_o = 10\cdot\frac{3}{10} = \mathbf{3\,\text{V}}\).
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

![Divisor con punto de referencia negativo](/content/figures/circuitos/ex02-6.svg)

La fuente inferior vale \(-5\,\text{V}\) respecto a la superior de \(+5\,\text{V}\) (total \(10\,\text{V}\) sobre \(2\,\text{k}\Omega + 8\,\text{k}\Omega\)). Halla el voltaje del nodo medio \(V_o\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** La fuente inferior vale \(-5\,\text{V}\) respecto a la superior de \(+5\,\text{V}\) (total \(10\,\text{V}\) sobre \(2\,\text{k}\Omega + 8\,\text{k}\Omega\)). **TE PIDEN:** Halla el voltaje del nodo medio \(V_o\).
- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** \(I = \frac{5 - (-5)}{10\,\text{k}} = 1\,\text{mA}\). \(V_o = 5 - 1\,\text{mA}(2\,\text{k}\Omega) = \mathbf{+3\,\text{V}}\).
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

![Divisor cargado (anticipando paralelo)](/content/figures/circuitos/ex02-7.svg)

Si al nodo \(V_o\) del divisor \(V_i = 12\,\text{V}, R_1 = 2\,\text{k}\Omega, R_2 = 2\,\text{k}\Omega\) se le conecta una carga \(R_L = 2\,\text{k}\Omega\) a tierra, la resistencia inferior pasa a ser \(1\,\text{k}\Omega\). ¿Cuánto cae \(V_o\)?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Si al nodo \(V_o\) del divisor \(V_i = 12\,\text{V}, R_1 = 2\,\text{k}\Omega, R_2 = 2\,\text{k}\Omega\) se le conecta una carga \(R_L = 2\,\text{k}\Omega\) a tierra, la resistencia inferior pasa a ser \(1\,\text{k}\Omega\). ¿Cuánto cae \(V_o\)?
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** Sin carga: \(V_o = 6\,\text{V}\). Con carga (\(R_{2\parallel L} = 1\,\text{k}\Omega\)): \(V_o = 12\cdot\frac{1}{2+1} = 4\,\text{V}\), por lo que \(V_o\) cae \(\mathbf{2\,\text{V}}\) (de \(6\,\text{V}\) a \(\mathbf{4\,\text{V}}\)).
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

![Cadena de 3 resistores para 3 voltajes](/content/figures/circuitos/ex02-8.svg)

Diseña \(R_1, R_2, R_3\) en serie con \(V_i = 12\,\text{V}\) para que la corriente sea \(1\,\text{mA}\) y los nodos intermedios entreguen \(9\,\text{V}\) y \(3\,\text{V}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En una cadena de resistores en serie circula exactamente la misma corriente \(I\), y por Ley de Ohm cada caída de tensión vale \(\Delta V_k = I R_k\). La resistencia total es la suma de las resistencias individuales.
- **Mapa de la pregunta — TE DAN:** Diseña \(R_1, R_2, R_3\) en serie con \(V_i = 12\,\text{V}\) para que la corriente sea \(1\,\text{mA}\) y los nodos intermedios entreguen \(9\,\text{V}\) y \(3\,\text{V}\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Desarrollo paso a paso:** \(R_{\text{tot}} = 12\,\text{V}/1\,\text{mA} = 12\,\text{k}\Omega\). Caídas: \(3\,\text{V}\) en \(R_1\), \(6\,\text{V}\) en \(R_2\), \(3\,\text{V}\) en \(R_3\) \(\implies \mathbf{R_1 = 3\,\text{k}\Omega,\; R_2 = 6\,\text{k}\Omega,\; R_3 = 3\,\text{k}\Omega}\).
- **Comprobación:** Verifica que \(R_1 + R_2 + R_3 = 12\,\text{k}\Omega\), que las caídas sumen \(12\,\text{V}\) y que las unidades sean consistentes (V, mA, kΩ).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice sobre cuál resistor cae más voltaje: ¿el mayor o el menor?

<details>
<summary>Comprobar predicción</summary>

Sobre el mayor (\(V_k = I R_k\) con la misma \(I\)).

</details>

#### Detecta el error
Un alumno usó \(V_o = V_i \frac{R_1}{R_1+R_2}\) poniendo la resistencia superior en el numerador. Corrige la fórmula.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 1](/curso/circuitos-i/2).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 3](/curso/circuitos-i/4).

## Resumen de fórmulas

| Fórmula | Significado | Dónde se dedujo |
|---|---|---|
| \(R_{\text{eq}} = \sum R_k\) | Resistencias en serie suman | Tema 2 |
| \(V_o = V_i \frac{R_2}{R_1 + R_2}\) | Divisor de voltaje | Tema 3 |

## Bibliografía
- Sadiku, M. *Fundamentos de circuitos eléctricos*, McGraw-Hill, Cap. 2.5.