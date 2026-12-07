# Módulo 1: Magnitudes eléctricas: carga, corriente, voltaje, potencia y energía

**Vienes de:** [Cálculo, módulo 15](/curso/calculo/15) — ya dominas derivadas, integrales y ecuaciones diferenciales básicas.
**Necesitas:** Derivada como razón de cambio ([Cálculo, módulo 2](/curso/calculo/2)) e integral definida ([Cálculo, módulo 6](/curso/calculo/6)).
**Al terminar podrás:**
- Definir carga \(q\), corriente \(i = dq/dt\) y voltaje \(v = dw/dq\) en unidades SI.
- Deducir \(p = v\,i\) y aplicar la convención pasiva de signos para saber qué elemento entrega o absorbe potencia.
- Verificar la conservación de energía (balance de potencias \(\sum p_k = 0\)) en cualquier circuito.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **Magnitudes eléctricas: carga, corriente, voltaje, potencia y energía**.

**Ficha conceptual (las 5 preguntas clave para Magnitudes eléctricas: carga, corriente, voltaje, potencia y energía):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Relación física entre voltaje, corriente, resistencia y potencia en redes de corriente continua. |
| **Para qué sirve** | Calcular corrientes, caídas de tensión y potencias en cualquier circuito lineal DC. |
| **De dónde sale** | De las leyes de conservación de carga (LKC) y energía (LKV) junto a la Ley de Ohm. |
| **Por qué se aplica aquí** | Porque todo diseño electrónico o de control parte de polarizar y alimentar correctamente redes DC. |
| **Cómo se comprueba** | Verificando que en cada nodo \(\sum I = 0\) y en la red completa \(\sum P_{\text{entregada}} = \sum P_{\text{absorbida}}\). |


### Tema 1: Carga eléctrica y corriente i = dq/dt · Básico · 25 min

**Fundamento teórico:** La carga eléctrica \(q\) (en culombios, \(\text{C}\)) es una propiedad conservada de la materia. La **corriente eléctrica** \(i(t) = \frac{dq}{dt}\) (en amperios, \(1\,\text{A} = 1\,\text{C/s}\)) mide el flujo neto de carga positiva que atraviesa una sección transversal del conductor por unidad de tiempo. Por convención histórica, la corriente apunta en sentido del flujo de carga positiva (opuesto al movimiento real de los electrones).

#### Problema de apertura
Un resistor de \(6\,\Omega\) recibe \(12\,\text{V}\), pero una fuente entrega \(2\,\text{A}\) saliendo de su terminal positivo. ¿Cómo distingues quién absorbe energía y quién la entrega?

#### Idea intuitiva
La materia contiene electrones (carga negativa \(-1.602\times 10^{-19}\,\text{C}\)) y protones (carga positiva). Cuando una fuerza externa empuja cargas ordenadamente a través de un conductor, aparece una **corriente eléctrica** \(i(t)\), definida como la rapidez con la que cruza la carga por una sección transversal:

\[
\boxed{\,i(t) = \frac{dq(t)}{dt} \quad [\text{A} = \text{C/s}], \qquad q(t) = \int_{t_0}^t i(\tau)\,d\tau + q(t_0)\,}
\]

Por convención histórica, la flecha de corriente apunta en el sentido en que se moverían cargas **positivas**.

### Tema 2: Voltaje como energía por unidad de carga · Básico · 20 min

**Fundamento teórico:** El **voltaje o tensión** \(v_{ab} = \frac{dw}{dq}\) (en voltios, \(1\,\text{V} = 1\,\text{J/C}\)) es el trabajo o energía necesaria para trasladar una carga unitaria positiva desde el terminal \(b\) hasta el terminal \(a\). A diferencia de la corriente (que *atraviesa* un elemento), el voltaje siempre se mide **entre dos puntos** como diferencia de potencial.

Para mover una carga \(dq\) desde un punto \(b\) (menor potencial) hasta un punto \(a\) (mayor potencial) hace falta realizar un trabajo \(dw\). El **voltaje** (o diferencia de potencial) \(v_{ab}\) es esa energía por unidad de carga:

\[
\boxed{\,v_{ab} = \frac{dw}{dq} \quad [\text{V} = \text{J/C}]\,}
\]

### Tema 3: Potencia p = v·i deducida y convención pasiva de signos · Básico · 30 min

#### De dónde sale \(p = v \cdot i\)
La **potencia** \(p(t)\) es la rapidez con la que se entrega o consume energía (\(dw/dt\)). Aplicando la **regla de la cadena** ([Cálculo, módulo 3](/curso/calculo/3)):

\[
\begin{aligned}
p(t) &= \frac{dw}{dt} = \frac{dw}{dq} \cdot \frac{dq}{dt} = \boxed{\,v(t)\,i(t)\,} \quad [\text{W} = \text{J/s}]
\end{aligned}
\]

**Convención pasiva de signos:** Si la flecha de corriente \(i\) **entra por el terminal positivo (\(+\))** del elemento, entonces \(p = +v i\) representa la potencia **absorbida** por el elemento (si \(p > 0\) absorbe energía; si \(p < 0\) entrega energía al resto del circuito).

![Convención pasiva de signos en un circuito simple](/content/figures/circuitos/c00-convencion-pasiva.svg)

#### Ejemplo resuelto 3.1: Verificación de balance de potencia
En la figura anterior, \(V = 12\,\text{V}\) e \(I = 2\,\text{A}\) sale del terminal \(+\) de la fuente y entra al terminal \(+\) del resistor de \(6\,\Omega\).
- Para la fuente: \(I\) entra por el terminal \(-\) \(\implies p_{\text{fuente}} = -12(2) = -24\,\text{W}\) (entrega \(24\,\text{W}\)).
- Para el resistor: \(I\) entra por el terminal \(+\) \(\implies p_R = +12(2) = +24\,\text{W}\) (absorbe \(24\,\text{W}\)).
- Suma total: \(-24 + 24 = \mathbf{0\,\text{W}}\) (conservación de la energía).

### Tema 4: Energía y balance de potencia en un circuito · Básico · 20 min

**Fundamento teórico:** La potencia instantánea es \(p(t) = v(t)i(t)\) (en vatios, \(\text{W} = \text{J/s}\)). Según la **convención pasiva de signos**, si la corriente entra por el terminal positivo (+), \(p > 0\) indica potencia *absorbida* (disipada o almacenada) y \(p < 0\) potencia *suministrada*. Por conservación de la energía (Teorema de Tellegen), la suma algebraica de todas las potencias en cualquier circuito cerrado es siempre exactamente cero: \(\sum p_k = 0\).

La energía total transferida entre \(t_0\) y \(t_1\) es la integral de la potencia: \(w = \int_{t_0}^{t_1} p(t)\,dt\) (en julios \(\text{J}\), o \(\text{kWh}\) donde \(1\,\text{kWh} = 3.6\times 10^6\,\text{J}\)). En todo circuito cerrado, \(\sum p_{\text{absorbida}} + \sum p_{\text{entregada}} = 0\).

### Tema 5: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Corriente y potencia en resistor](/content/figures/circuitos/ex00-1.svg)

Calcula la corriente \(I\) y la potencia \(P\) absorbida por el resistor de \(2\,\text{k}\Omega\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula la corriente \(I\) y la potencia \(P\) absorbida por el resistor de \(2\,\text{k}\Omega\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** \[I = \frac{V}{R} = \frac{12\,\text{V}}{2\times 10^3\,\Omega} = \mathbf{6\,\text{mA}}, \qquad P = V I = 12(6\times 10^{-3}) = \mathbf{72\,\text{mW}}\]
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Carga acumulada](/content/figures/circuitos/ex00-2.svg)

Por el circuito circula \(I = 2.5\,\text{A}\) constante durante \(4\,\text{min}\). ¿Cuánta carga total \(\Delta q\) atraviesa la sección del conductor?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Por el circuito circula \(I = 2.5\,\text{A}\) constante durante \(4\,\text{min}\). **TE PIDEN:** ¿Cuánta carga total \(\Delta q\) atraviesa la sección del conductor?
- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** Convertimos a segundos: \(\Delta t = 4 \times 60 = 240\,\text{s}\).
\[\Delta q = I \Delta t = 2.5 \times 240 = \mathbf{600\,\text{C}}\]
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

![Convención pasiva de signos](/content/figures/circuitos/ex00-3.svg)

El elemento recibe \(I = -3\,\text{A}\) entrando por el terminal positivo con \(V = 8\,\text{V}\). Calcula \(p\) e indica si absorbe o entrega potencia.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** El elemento recibe \(I = -3\,\text{A}\) entrando por el terminal positivo con \(V = 8\,\text{V}\). **TE PIDEN:** Calcula \(p\) e indica si absorbe o entrega potencia.
- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** \[p = V I = (8)(-3) = \mathbf{-24\,\text{W}}\]
Al ser negativa en convención pasiva, el elemento **entrega \(24\,\text{W}\)** al circuito.
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Corriente variable i = dq/dt](/content/figures/circuitos/ex00-4.svg)

La carga que entra por la terminal positiva es \(q(t) = 4t^2 + 2t\,\text{mC}\). Calcula la corriente \(i(t)\) en \(t = 1.5\,\text{s}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** La carga que entra por la terminal positiva es \(q(t) = 4t^2 + 2t\,\text{mC}\). **TE PIDEN:** Calcula la corriente \(i(t)\) en \(t = 1.5\,\text{s}\).
- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** Por definición \(i(t) = \frac{dq}{dt} = 8t + 2\,\text{mA}\). En \(t = 1.5\,\text{s}\): \(i(1.5) = 8(1.5) + 2 = \mathbf{14\,\text{mA}}\).
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

![Energía en kWh](/content/figures/circuitos/ex00-5.svg)

Un calentador consume \(24\,\text{V}\) y \(10\,\text{A}\) durante \(5\,\text{h}\). Halla la energía consumida en \(\text{kWh}\) y en \(\text{MJ}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un calentador consume \(24\,\text{V}\) y \(10\,\text{A}\) durante \(5\,\text{h}\). **TE PIDEN:** Halla la energía consumida en \(\text{kWh}\) y en \(\text{MJ}\).
- **Regla aplicada y por qué (teoría):** Las leyes de conservación dictan que la suma algebraica de corrientes en todo nodo es cero (LKC) y la suma de voltajes en toda malla cerrada es cero (LKV). Combinadas con la Ley de Ohm (\(v = R\,i\)) reducen cualquier red resistiva a un sistema lineal.
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \(P = 24\times 10 = 240\,\text{W} = 0.24\,\text{kW}\). \(E = 0.24\,\text{kW}\times 5\,\text{h} = \mathbf{1.2\,\text{kWh}} = 1.2 \times 3.6\,\text{MJ} = \mathbf{4.32\,\text{MJ}}\).
- **Comprobación:** Comprueba el balance de potencia en la red (\(\sum P_{\text{entregada}} = \sum P_{\text{absorbida}}\)) y la LKC en cada nodo.

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

![Carga desde corriente senoidal](/content/figures/circuitos/ex00-6.svg)

Si \(i(t) = 5\operatorname{sen}(10t)\,\text{A}\), calcula la carga transferida entre \(t = 0\) y \(t = \pi/10\,\text{s}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Si \(i(t) = 5\operatorname{sen}(10t)\,\text{A}\), **TE PIDEN:** calcula la carga transferida entre \(t = 0\) y \(t = \pi/10\,\text{s}\).
- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** \[q = \int_0^{\pi/10} 5\operatorname{sen}(10t)\,dt = \left[-\frac{5}{10}\cos(10t)\right]_0^{\pi/10} = -0.5(-1 - 1) = \mathbf{1\,\text{C}}\]
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

![Balance de potencia en lazo cerrado](/content/figures/circuitos/ex00-7.svg)

En el lazo, la fuente entrega \(15\,\text{V}\) a un resistor de \(5\,\Omega\) en serie con un motor de \(10\,\text{V}\) que absorbe corriente. Verifica el balance de potencia.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** Las leyes de conservación dictan que la suma algebraica de corrientes en todo nodo es cero (LKC), la suma de voltajes en toda malla cerrada es cero (LKV) y la potencia total en una red cerrada suma cero (\(\sum p_k = 0\)). Con la convención pasiva de signos se distingue qué elementos entregan potencia (\(p < 0\)) y cuáles la absorben (\(p > 0\)).
- **Mapa de la pregunta — TE DAN:** En el lazo, la fuente entrega \(15\,\text{V}\) a un resistor de \(5\,\Omega\) en serie con un motor de \(10\,\text{V}\) que absorbe corriente. Verifica el balance de potencia.
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Desarrollo paso a paso:** \(I = (15 - 10)/5 = 1\,\text{A}\). Fuente de \(15\,\text{V}\): \(p = -15(1) = -15\,\text{W}\) (entrega). Resistor: \(5(1)^2 = +5\,\text{W}\). Motor: \(+10(1) = +10\,\text{W}\). Suma: \(-15 + 5 + 10 = \mathbf{0\,\text{W}}\).
- **Comprobación:** Comprueba el balance de potencia en la red (\(\sum P_{\text{entregada}} = \sum P_{\text{absorbida}}\)) y las unidades SI (V, A, Ω, W).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

![Potencia con resistencia mínima](/content/figures/circuitos/ex00-8.svg)

Un resistor de \(1\,\text{k}\Omega\) está especificado para máximo \(0.25\,\text{W}\). ¿Cuál es el voltaje máximo seguro aplicable?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Un resistor de \(1\,\text{k}\Omega\) está especificado para máximo \(0.25\,\text{W}\). ¿Cuál es el voltaje máximo seguro aplicable?
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** \(P = \frac{V^2}{R} \le 0.25 \implies V^2 \le 0.25 \times 1000 = 250 \implies V_{\max} = \sqrt{250} \approx \mathbf{15.81\,\text{V}}\).
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

#### Práctica guiada (predice antes de desplegar)
Predice el signo de \(p = v i\) si la corriente entra por el terminal negativo.

<details>
<summary>Comprobar predicción</summary>

Negativo (entrega potencia al circuito).

</details>

#### Detecta el error
Un alumno midió \(I = -3\,\text{A}\) entrando por el terminal positivo con \(V = 8\,\text{V}\) y dijo que el elemento absorbe \(24\,\text{W}\). Corrige el signo.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa el inicio de esta unidad.
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 1](/curso/circuitos-i/2).

## Resumen de fórmulas

| Fórmula | Significado | Dónde se dedujo |
|---|---|---|
| \(i = dq/dt\) | Corriente como tasa de carga | Tema 1 |
| \(v = dw/dq\) | Voltaje como energía por carga | Tema 2 |
| \(p = v\,i\) | Potencia instantánea (regla de la cadena) | Tema 3 |

## Bibliografía
- Sadiku, M. *Fundamentos de circuitos eléctricos*, McGraw-Hill, Cap. 1.