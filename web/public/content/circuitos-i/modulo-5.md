# Módulo 5: Leyes de Kirchhoff

**Vienes de:** [Circuitos, módulo 3](/curso/circuitos-i/4) — ya reduces redes serie-paralelo.
**Necesitas:** Corriente, voltaje y potencia ([Módulo 0](/curso/circuitos-i/1)).
**Al terminar podrás:**
- Justificar LKC desde la conservación de la carga y LKV desde la conservación de la energía.
- Aplicar LKC y LKV con convenio de signos consistente en cualquier red.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **Leyes de Kirchhoff**.

**Ficha conceptual (las 5 preguntas clave para Leyes de Kirchhoff):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Relación física entre voltaje, corriente, resistencia y potencia en redes de corriente continua. |
| **Para qué sirve** | Calcular corrientes, caídas de tensión y potencias en cualquier circuito lineal DC. |
| **De dónde sale** | De las leyes de conservación de carga (LKC) y energía (LKV) junto a la Ley de Ohm. |
| **Por qué se aplica aquí** | Porque todo diseño electrónico o de control parte de polarizar y alimentar correctamente redes DC. |
| **Cómo se comprueba** | Verificando que en cada nodo \(\sum I = 0\) y en la red completa \(\sum P_{\text{entregada}} = \sum P_{\text{absorbida}}\). |


### Tema 1: Ley de corrientes (LKC) desde la conservación de la carga · Básico · 25 min

#### Problema de apertura
Un circuito tiene dos fuentes en lazos distintos y no puede reducirse a serie ni paralelo. ¿Qué dos leyes físicas garantizan resolver cualquier red?

Un nodo es un punto de unión sin capacidad de almacenar carga. Por conservación de la carga, la suma algebraica de todas las corrientes que entran a un nodo en cualquier instante es cero:

\[
\boxed{\,\sum I_{\text{entran}} = \sum I_{\text{salen}}\,}
\]

#### Ejemplo resuelto paso a paso: Método de nodos (LKC)

En un circuito con nodo de referencia en tierra (\(0\,\text{V}\)), nodo \(V_1\) conectado a una fuente de corriente entrante de \(3\,\text{A}\), una resistencia \(R_1 = 4\,\Omega\) a tierra y una resistencia \(R_2 = 6\,\Omega\) hacia el nodo \(V_2\) (conectado a tierra mediante \(R_3 = 6\,\Omega\)):

- **Paso 1 — Elige referencia y asigna tensiones de nodo:** Toma el nodo inferior como referencia (\(0\,\text{V}\)) y define \(V_1, V_2\).
- **Paso 2 — Plantea LKC en cada nodo no referido (corrientes salientes = entrantes):**
  - Nodo 1: \(\frac{V_1}{4} + \frac{V_1 - V_2}{6} = 3 \implies 5V_1 - 2V_2 = 36\)
  - Nodo 2: \(\frac{V_2 - V_1}{6} + \frac{V_2}{6} = 0 \implies -V_1 + 2V_2 = 0 \implies V_1 = 2V_2\)
- **Paso 3 — Resuelve el sistema y verifica:**
  Sustituyendo \(V_1 = 2V_2\): \(5(2V_2) - 2V_2 = 36 \implies 8V_2 = 36 \implies \mathbf{V_2 = 4.5\,\text{V}},\; \mathbf{V_1 = 9\,\text{V}}\).
  Comprobación en nodo 1: \(9/4 + (9-4.5)/6 = 2.25 + 0.75 = 3\,\text{A}\).

### Tema 2: Ley de voltajes (LKV) desde la conservación de la energía · Básico · 25 min

El voltaje es energía por unidad de carga. Si una carga da una vuelta completa por cualquier lazo cerrado y regresa al mismo punto de partida, el cambio neto de energía potencial eléctrica es cero:

\[
\boxed{\,\sum_{\text{lazo}} v_k = 0\,}
\]

### Tema 3: Aplicar LKC y LKV con signos sin errores · Básico · 30 min

**Regla infalible para LKV:** elige un sentido de recorrido (horario). Si al atravesar un elemento pasas de **\(-\) a \(+\)** (subida de potencial), anota **\(+v\)**; si pasas de **\(+\) a \(-\)** (caída de potencial), anota **\(-v\)**.

![Circuito de dos lazos para aplicar LKC y LKV](/content/figures/circuitos/c04-kirchhoff.svg)

### Tema 4: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![LKC en un nodo](/content/figures/circuitos/ex04-1.svg)

En el nodo \(A\), entra \(I_1 = 5\,\text{A}\) desde la izquierda y salen \(I_2 = 2\,\text{A}\) hacia abajo. ¿Cuánto vale \(I_3\) saliendo hacia la derecha?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En el nodo \(A\), entra \(I_1 = 5\,\text{A}\) desde la izquierda y salen \(I_2 = 2\,\text{A}\) hacia abajo. **TE PIDEN:** ¿Cuánto vale \(I_3\) saliendo hacia la derecha?
- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** Por LKC (\(\sum I_{\text{entran}} = \sum I_{\text{salen}}\)): \(5 = 2 + I_3 \implies \mathbf{I_3 = 3\,\text{A}}\).
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![LKV en un lazo único](/content/figures/circuitos/ex04-2.svg)

Recorriendo el lazo en sentido horario: fuente \(12\,\text{V}\) (de \(-\) a \(+\)), caída \(V_1 = 4\,\text{V}\), caída \(V_2\) y fuente opuesta de \(3\,\text{V}\) (de \(+\) a \(-\)). Halla \(V_2\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Recorriendo el lazo en sentido horario: fuente \(12\,\text{V}\) (de \(-\) a \(+\)), caída \(V_1 = 4\,\text{V}\), caída \(V_2\) y fuente opuesta de \(3\,\text{V}\) (de \(+\) a \(-\)). **TE PIDEN:** Halla \(V_2\).
- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** LKV: \(+12 - 4 - V_2 - 3 = 0 \implies \mathbf{V_2 = 5\,\text{V}}\).
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

![Corrientes en nodo con 4 ramas](/content/figures/circuitos/ex04-3.svg)

Al nodo \(A\) entran \(3\,\text{A}\) y \(I_x\), y salen \(4\,\text{A}\) y \(1.5\,\text{A}\). Halla \(I_x\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Al nodo \(A\) entran \(3\,\text{A}\) y \(I_x\), y salen \(4\,\text{A}\) y \(1.5\,\text{A}\). **TE PIDEN:** Halla \(I_x\).
- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** \(3 + I_x = 4 + 1.5 \implies \mathbf{I_x = 2.5\,\text{A}}\).
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![LKC + LKV combinadas en dos lazos](/content/figures/circuitos/circuitos-i-m5-fig2-224.svg)

Resuelve el circuito de dos lazos del Tema 3 (\(12\,\text{V}, 2\,\Omega, 4\,\Omega, 2\,\Omega, 4\,\text{V}\)) para hallar \(V_A\), \(I_1, I_2, I_3\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el circuito de dos lazos del Tema 3 (\(12\,\text{V}, 2\,\Omega, 4\,\Omega, 2\,\Omega, 4\,\text{V}\)) para hallar \(V_A\), \(I_1, I_2, I_3\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Las leyes de conservación dictan que la suma algebraica de corrientes en todo nodo es cero (LKC) y la suma de voltajes en toda malla cerrada es cero (LKV). Combinadas con la Ley de Ohm (\(v = R\,i\)) reducen cualquier red resistiva a un sistema lineal.
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento:** Por LKC en \(A\): \(\frac{12 - V_A}{2} = \frac{V_A}{4} + \frac{V_A - 4}{2}\).
- **Paso 3 · Despeje y cálculo:** Multiplicamos por 4: \(24 - 2V_A = V_A + 2V_A - 8 \implies 5V_A = 32 \implies \mathbf{V_A = 6.4\,\text{V}}\).\nCorrientes: \(I_1 = 2.8\,\text{A},\; I_2 = 1.6\,\text{A},\; I_3 = 1.2\,\text{A}\).
- **Comprobación:** Comprueba el balance de potencia en la red (\(\sum P_{\text{entregada}} = \sum P_{\text{absorbida}}\)) y la LKC en cada nodo.

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

![Lazo con fuente dependiente](/content/figures/circuitos/ex04-5.svg)

En el lazo, una fuente de \(10\,\text{V}\) alimenta \(2\,\Omega\), \(3\,\Omega\) y una fuente controlada \(2V_x\) (opuesta) donde \(V_x\) es la caída en \(2\,\Omega\). Halla la corriente \(I\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En el lazo, una fuente de \(10\,\text{V}\) alimenta \(2\,\Omega\), \(3\,\Omega\) y una fuente controlada \(2V_x\) (opuesta) donde \(V_x\) es la caída en \(2\,\Omega\). **TE PIDEN:** Halla la corriente \(I\).
- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** \(V_x = 2I\). LKV: \(10 - 2I - 3I - 2(2I) = 0 \implies 9I = 10 \implies \mathbf{I = \frac{10}{9}\,\text{A} \approx 1.11\,\text{A}}\).
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

![Lazo abierto (voltaje \(V_{ab}\))](/content/figures/circuitos/c02-divisor-voltaje.svg)

En el circuito abierto a la derecha, usa LKV en la trayectoria cerrada izquierda para hallar \(V_x\) y luego el voltaje abierto \(V_{ab}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En el circuito abierto a la derecha, usa LKV en la trayectoria cerrada izquierda para hallar \(V_x\) y luego el voltaje abierto \(V_{ab}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** En la malla cerrada izquierda: \(I = 12/(4+8) = 1\,\text{A}\). \(V_{ab} = 8(1) = \mathbf{8\,\text{V}}\) (por la rama de \(2\,\Omega\) no circula corriente).
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

![Dos mallas con polaridad invertida](/content/figures/circuitos/ex04-7.svg)

Si la fuente derecha de la figura se invierte (ahora \(-4\,\text{V}\) respecto a tierra), recalcula \(V_A\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Si la fuente derecha de la figura se invierte (ahora \(-4\,\text{V}\) respecto a tierra), recalcula \(V_A\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** \(\frac{12 - V_A}{2} = \frac{V_A}{4} + \frac{V_A - (-4)}{2} \implies 24 - 2V_A = V_A + 2V_A + 8 \implies 5V_A = 16 \implies \mathbf{V_A = 3.2\,\text{V}}\).
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

![Potencias con LKC/LKV](/content/figures/circuitos/circuitos-i-m5-fig3-224.svg)

Comprueba el balance de potencia para el circuito del ejercicio 4 (\(V_A = 6.4\,\text{V}\)).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** Las leyes de conservación dictan que la suma algebraica de corrientes en todo nodo es cero (LKC) y la suma de voltajes en toda malla cerrada es cero (LKV). Combinadas con la Ley de Ohm (\(v = R\,i\)) reducen cualquier red resistiva a un sistema lineal.
- **Mapa de la pregunta — TE DAN:** Comprueba el balance de potencia para el circuito del ejercicio 4 (\(V_A = 6.4\,\text{V}\)).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
Fuente \(12\,\text{V}\): \(-12(2.8) = -33.6\,\text{W}\). Fuente \(4\,\text{V}\) (absorbe \(1.2\,\text{A}\)): \(+4(1.2) = +4.8\,\text{W}\). Resistores: \(2.8^2(2) + 1.6^2(4) + 1.2^2(2) = 15.68 + 10.24 + 2.88 = +28.8\,\text{W}\). Total: \(-33.6 + 4.8 + 28.8 = \mathbf{0\,\text{W}}\).
- **Comprobación:** Comprueba el balance de potencia en la red (\(\sum P_{\text{entregada}} = \sum P_{\text{absorbida}}\)) y la LKC en cada nodo.

</details>

#### Práctica guiada (predice antes de desplegar)
Predice la suma de voltajes alrededor de cualquier lazo cerrado.

<details>
<summary>Comprobar predicción</summary>

Exactamente \(0\,\text{V}\) (conservación de la energía).

</details>

#### Detecta el error
Un alumno escribió una LKV sumando \(+V\) al pasar de \(+\) a \(-\) en un resistor. Corrige el convenio de signos.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 3](/curso/circuitos-i/4).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 5](/curso/circuitos-i/6).

## Resumen de fórmulas

| Ley | Principio físico | Dónde se dedujo |
|---|---|---|
| \(\sum I_{\text{entran}} = \sum I_{\text{salen}}\) | Conservación de la carga (LKC) | Tema 1 |
| \(\sum_{\text{lazo}} v_k = 0\) | Conservación de la energía (LKV) | Tema 2 |

## Bibliografía
- Sadiku, M. *Fundamentos de circuitos eléctricos*, McGraw-Hill, Cap. 2.4.