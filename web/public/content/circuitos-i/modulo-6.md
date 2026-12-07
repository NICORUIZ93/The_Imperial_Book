# Módulo 6: Análisis nodal

**Vienes de:** [Circuitos, módulo 4](/curso/circuitos-i/5) — ya dominas LKC y LKV.
**Necesitas:** LKC ([Módulo 4](/curso/circuitos-i/5)) y sistemas lineales/Cramer ([Matemáticas Base, módulos 4 y 11](/curso/matematicas-base/11)).
**Al terminar podrás:**
- Plantear ecuaciones de voltaje de nodo de forma sistemática.
- Manejar fuentes de voltaje flotantes mediante **supernodos**.
- Resolver redes nodales con fuentes dependientes.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **Análisis nodal**.

**Ficha conceptual (las 5 preguntas clave para Análisis nodal):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Relación física entre voltaje, corriente, resistencia y potencia en redes de corriente continua. |
| **Para qué sirve** | Calcular corrientes, caídas de tensión y potencias en cualquier circuito lineal DC. |
| **De dónde sale** | De las leyes de conservación de carga (LKC) y energía (LKV) junto a la Ley de Ohm. |
| **Por qué se aplica aquí** | Porque todo diseño electrónico o de control parte de polarizar y alimentar correctamente redes DC. |
| **Cómo se comprueba** | Verificando que en cada nodo \(\sum I = 0\) y en la red completa \(\sum P_{\text{entregada}} = \sum P_{\text{absorbida}}\). |


### Tema 1: Método de nodos paso a paso · Aplicación · 35 min

#### Problema de apertura
Tienes un circuito con 3 mallas pero solo 2 nodos esenciales. ¿Cómo planteas un sistema mínimo usando los voltajes de nodo?

1. Elige un **nodo de referencia (tierra, \(0\,\text{V}\))** —conviene el que tenga más conexiones o el negativo de las fuentes—.
2. Asigna incógnitas \(V_1, V_2, \dots, V_n\) a los demás nodos esenciales.
3. Aplica **LKC** en cada nodo suponiendo que todas las corrientes por resistores salen del nodo: \(\sum \frac{V_k - V_{\text{vecino}}}{R} = \sum I_{\text{entran}}\).

![Circuito para análisis nodal de dos nodos](/content/figures/circuitos/c05-nodal.svg)

#### Ejemplo resuelto paso a paso: Método de mallas (LKV)

Dos mallas comparten una resistencia central \(R_2 = 4\,\Omega\): la malla 1 tiene una fuente de \(18\,\text{V}\) y \(R_1 = 2\,\Omega\); la malla 2 tiene \(R_3 = 6\,\Omega\) y una fuente de \(6\,\text{V}\) que se opone al sentido horario de \(I_2\).

- **Paso 1 — Asigna corrientes de malla horarias \(I_1, I_2\).**
- **Paso 2 — Escribe LKV en cada malla (caídas = subidas):**
  - Malla 1: \(2I_1 + 4(I_1 - I_2) = 18 \implies 6I_1 - 4I_2 = 18\)
  - Malla 2: \(4(I_2 - I_1) + 6I_2 + 6 = 0 \implies -4I_1 + 10I_2 = -6\)
- **Paso 3 — Resuelve:** Multiplicando la 1.ª por \(5\) y la 2.ª por \(2\): \(30I_1 - 20I_2 = 90\) y \(-8I_1 + 20I_2 = -12\).
  Sumando: \(22I_1 = 78 \implies \mathbf{I_1 \approx 3.55\,\text{A}}\), y \(\mathbf{I_2 \approx 0.82\,\text{A}}\). La corriente que baja por \(R_2\) es \(I_1 - I_2 \approx 2.73\,\text{A}\).

### Tema 2: Supernodo (fuente de voltaje entre dos nodos) · Aplicación · 30 min

Si una fuente de voltaje \(V_s\) conecta dos nodos no de referencia \(V_1\) y \(V_2\), no conocemos la corriente que la atraviesa. En lugar de inventar una incógnita extra:
1. Escribimos la **ecuación de restricción**: \(V_1 - V_2 = V_s\).
2. Encerramos ambos nodos y la fuente en un **supernodo** y aplicamos LKC a todas las demás ramas conectadas a ese bloque.

#### Receta infalible para cualquier circuito nodal (4 pasos)
1. **Elige tierra (0 V):** ponla en el nodo con más ramas conectadas o en el negativo de la fuente principal.
2. **Etiqueta nodos desconocidos:** si una fuente de voltaje toca tierra, fija ese nodo directamente (no necesita ecuación). Si flota entre dos nodos \(V_1, V_2\), escribe \(V_1 - V_2 = V_s\) y enciérralos en un supernodo.
3. **Aplica LKC saliendo:** en cada nodo (o supernodo) escribe \(\sum \frac{V_{\text{nodo}} - V_{\text{vecino}}}{R} = \sum I_{\text{fuentes que entran}}\).
4. **Elimina variables de control:** antes de resolver, reescribe cualquier \(I_x\) o \(V_x\) de fuente dependiente en términos de \(V_1, V_2, \dots\) usando Ley de Ohm.

### Tema 3: Nodos con fuentes dependientes · Aplicación · 25 min

Se plantea exactamente igual, y al final se expresa la variable de control (\(V_x\) o \(I_x\)) en función de los voltajes nodales antes de resolver el sistema.

### Tema 4: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Análisis nodal con 2 nodos](/content/figures/circuitos/circuitos-i-m6-fig2-405.svg)

En el circuito de la figura (\(I_1 = 3\,\text{A}, I_2 = 2\,\text{A}\)), halla los voltajes nodales \(V_1\) y \(V_2\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Tienes un circuito con 3 mallas pero solo 2 nodos esenciales. **TE PIDEN:** ¿Cómo planteas un sistema mínimo usando los voltajes de nodo? 1. Elige un **nodo de referencia (tierra, \(0\,\text{V}\))** —conviene el que tenga más conexiones o el negativo de las fuentes—. 2. Asigna incógnitas \(V_1, V_2, \dots, V_n\) a los demás nodos esenciales. 3. Aplica **LKC** en cada nodo suponiendo que todas las corrientes por resistores salen del nodo: \(\sum \frac{V_k - V_{\text{vecino}}}{R} = \sum I_{\text{entran}}\). Dos mallas comparten una resistencia central \(R_2 = 4\,\Omega\): la malla 1 tiene una fuente de \(18\,\text{V}\) y \(R_1 = 2\,\Omega\); la malla 2 tiene \(R_3 = 6\,\Omega\) y una fuente de \(6\,\text{V}\) que se opone al sentido horario de \(I_2\). - **Paso 1 — Asigna corrientes de malla horarias \(I_1, I_2\).** - **Paso 2 — Escribe LKV en cada malla (caídas = subidas):** - Malla 1: \(2I_1 + 4(I_1 - I_2) = 18 \implies 6I_1 - 4I_2 = 18\) - Malla 2: \(4(I_2 - I_1) + 6I_2 + 6 = 0 \implies -4I_1 + 10I_2 = -6\) - **Paso 3 — Resuelve:** Multiplicando la 1.ª por \(5\) y la 2.ª por \(2\): \(30I_1 - 20I_2 = 90\) y \(-8I_1 + 20I_2 = -12\). Sumando: \(22I_1 = 78 \implies \mathbf{I_1 \approx 3.55\,\text{A}}\), y \(\mathbf{I_2 \approx 0.82\,\text{A}}\). La corriente que baja por \(R_2\) es \(I_1 - I_2 \approx 2.73\,\text{A}\). Si una fuente de voltaje \(V_s\) conecta dos nodos no de referencia \(V_1\) y \(V_2\), no conocemos la corriente que la atraviesa. En lugar de inventar una incógnita extra: 1. Escribimos la **ecuación de restricción**: \(V_1 - V_2 = V_s\). 2. Encerramos ambos nodos y la fuente en un **supernodo** y aplicamos LKC a todas las demás ramas conectadas a ese bloque. 1. **Elige tierra (0 V):** ponla en el nodo con más ramas conectadas o en el negativo de la fuente principal. 2. **Etiqueta nodos desconocidos:** si una fuente de voltaje toca tierra, fija ese nodo directamente (no necesita ecuación). Si flota entre dos nodos \(V_1, V_2\), escribe \(V_1 - V_2 = V_s\) y enciérralos en un supernodo. 3. **Aplica LKC saliendo:** en cada nodo (o supernodo) escribe \(\sum \frac{V_{\text{nodo}} - V_{\text{vecino}}}{R} = \sum I_{\text{fuentes que entran}}\). 4. **Elimina variables de control:** antes de resolver, reescribe cualquier \(I_x\) o \(V_x\) de fuente dependiente en términos de \(V_1, V_2, \dots\) usando Ley de Ohm. Se plantea exactamente igual, y al final se expresa la variable de control (\(V_x\) o \(I_x\)) en función de los voltajes nodales antes de resolver el sistema. En el circuito de la figura (\(I_1 = 3\,\text{A}, I_2 = 2\,\text{A}\)), halla los voltajes nodales \(V_1\) y \(V_2\).
- **Regla aplicada y por qué (teoría):** Las leyes de conservación dictan que la suma algebraica de corrientes en todo nodo es cero (LKC) y la suma de voltajes en toda malla cerrada es cero (LKV). Combinadas con la Ley de Ohm (\(v = R\,i\)) reducen cualquier red resistiva a un sistema lineal.
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** Nodo 1: \(3 = \frac{V_1}{4} + \frac{V_1 - V_2}{2} \implies 3V_1 - 2V_2 = 12\).\nNodo 2: \(\frac{V_1 - V_2}{2} + 2 = \frac{V_2}{6} \implies -3V_1 + 4V_2 = 12\).\nSumando: \(2V_2 = 24 \implies \mathbf{V_2 = 12\,\text{V}}\), y \(3V_1 = 36 \implies \mathbf{V_1 = 12\,\text{V}}\).
- **Comprobación:** Comprueba el balance de potencia en la red (\(\sum P_{\text{entregada}} = \sum P_{\text{absorbida}}\)) y la LKC en cada nodo.

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Un solo nodo no de referencia](/content/figures/circuitos/ex05-2.svg)

Halla \(V_1\) en el nodo central si entran \(5\,\text{A}\) y salen corrientes por \(4\,\Omega\), \(4\,\Omega\) y \(2\,\Omega\) a tierra.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** \(5 = V_1(\frac{1}{4} + \frac{1}{4} + \frac{1}{2}) = 1\cdot V_1 \implies \mathbf{V_1 = 5\,\text{V}}\).
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

![Nodos con fuente de voltaje a tierra](/content/figures/circuitos/c04-kirchhoff.svg)

Si \(V_1\) está fijado a \(12\,\text{V}\) por una fuente a tierra, halla \(V_2\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Si \(V_1\) está fijado a \(12\,\text{V}\) por una fuente a tierra, **TE PIDEN:** halla \(V_2\).
- **Regla aplicada y por qué (teoría):** Las leyes de conservación dictan que la suma algebraica de corrientes en todo nodo es cero (LKC) y la suma de voltajes en toda malla cerrada es cero (LKV). Combinadas con la Ley de Ohm (\(v = R\,i\)) reducen cualquier red resistiva a un sistema lineal.
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento:** En el nodo 2: \(\frac{V_2 - 12}{2} + \frac{V_2}{4} + \frac{V_2 - 4}{2} = 0\).
- **Paso 3 · Despeje y cálculo:** Multiplicando por 4: \(2V_2 - 24 + V_2 + 2V_2 - 8 = 0 \implies 5V_2 = 32 \implies \mathbf{V_2 = 6.4\,\text{V}}\).
- **Comprobación:** Comprueba el balance de potencia en la red (\(\sum P_{\text{entregada}} = \sum P_{\text{absorbida}}\)) y la LKC en cada nodo.

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Supernodo entre V1 y V2](/content/figures/circuitos/ex05-4.svg)

Entre \(V_1\) y \(V_2\) hay una fuente de \(10\,\text{V}\) (con \(+\) en \(V_1\)). Además \(V_1\) tiene \(2\,\Omega\) a tierra y entra \(4\,\text{A}\); \(V_2\) tiene \(4\,\Omega\) a tierra. Halla \(V_1, V_2\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Entre \(V_1\) y \(V_2\) hay una fuente de \(10\,\text{V}\) (con \(+\) en \(V_1\)). Además \(V_1\) tiene \(2\,\Omega\) a tierra y entra \(4\,\text{A}\); \(V_2\) tiene \(4\,\Omega\) a tierra. **TE PIDEN:** Halla \(V_1, V_2\).
- **Regla aplicada y por qué (teoría):** Las leyes de conservación dictan que la suma algebraica de corrientes en todo nodo es cero (LKC) y la suma de voltajes en toda malla cerrada es cero (LKV). Combinadas con la Ley de Ohm (\(v = R\,i\)) reducen cualquier red resistiva a un sistema lineal.
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento:** Restricción: \(V_1 - V_2 = 10\).
- **Paso 3 · Despeje y cálculo:** Supernodo: \(4 = \frac{V_1}{2} + \frac{V_2}{4} \implies 2V_1 + V_2 = 16\).\nSustituyendo \(V_1 = V_2 + 10\): \(2V_2 + 20 + V_2 = 16 \implies \mathbf{V_2 = -\frac{4}{3}\,\text{V}},\; \mathbf{V_1 = \frac{26}{3}\,\text{V}}\).
- **Comprobación:** Comprueba el balance de potencia en la red (\(\sum P_{\text{entregada}} = \sum P_{\text{absorbida}}\)) y la LKC en cada nodo.

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

![Nodos con fuente dependiente](/content/figures/circuitos/circuitos-i-m6-fig3-405.svg)

En el nodo 1 entra \(2\,\text{A}\) y hay \(4\,\Omega\) a tierra; entre nodo 1 y 2 hay \(2\,\Omega\); en nodo 2 hay \(2\,\Omega\) a tierra y entra una fuente controlada \(0.5 V_1\). Halla \(V_1, V_2\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En el nodo 1 entra \(2\,\text{A}\) y hay \(4\,\Omega\) a tierra; entre nodo 1 y 2 hay \(2\,\Omega\); en nodo 2 hay \(2\,\Omega\) a tierra y entra una fuente controlada \(0.5 V_1\). **TE PIDEN:** Halla \(V_1, V_2\).
- **Regla aplicada y por qué (teoría):** Las leyes de conservación dictan que la suma algebraica de corrientes en todo nodo es cero (LKC) y la suma de voltajes en toda malla cerrada es cero (LKV). Combinadas con la Ley de Ohm (\(v = R\,i\)) reducen cualquier red resistiva a un sistema lineal.
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** Nodo 1: \(2 = \frac{V_1}{4} + \frac{V_1 - V_2}{2} \implies 3V_1 - 2V_2 = 8\).\nNodo 2: \(0.5V_1 + \frac{V_1 - V_2}{2} = \frac{V_2}{2} \implies V_1 = V_2\).\nSustituyendo: \(V_1 = \mathbf{8\,\text{V}},\; V_2 = \mathbf{8\,\text{V}}\).
- **Comprobación:** Comprueba el balance de potencia en la red (\(\sum P_{\text{entregada}} = \sum P_{\text{absorbida}}\)) y la LKC en cada nodo.

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

![Corriente por rama entre nodos](/content/figures/circuitos/circuitos-i-m6-fig4-405.svg)

En el ejercicio 1 (\(V_1 = 12\,\text{V}, V_2 = 12\,\text{V}\)), ¿qué corriente pasa por la resistencia central de \(2\,\Omega\)?

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** \(I_{2\Omega} = \frac{V_1 - V_2}{2} = \frac{12 - 12}{2} = \mathbf{0\,\text{A}}\).
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

![Tres nodos por inspección](/content/figures/circuitos/circuitos-i-m6-fig5-405.svg)

Resuelve: \(V_1\) conectado a tierra por \(2\,\Omega\) y entra \(6\,\text{A}\); \(V_1\text{–}V_2\) por \(2\,\Omega\); \(V_2\) a tierra por \(4\,\Omega\); \(V_2\text{–}V_3\) por \(4\,\Omega\); \(V_3\) a tierra por \(2\,\Omega\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Resuelve: \(V_1\) conectado a tierra por \(2\,\Omega\) y entra \(6\,\text{A}\); \(V_1\text{–}V_2\) por \(2\,\Omega\); \(V_2\) a tierra por \(4\,\Omega\); \(V_2\text{–}V_3\) por \(4
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
Sistema simétrico: \(V_1 - 0.5V_2 = 6\), \(-0.5V_1 + V_2 - 0.25V_3 = 0\), \(-0.25V_2 + 0.75V_3 = 0 \implies V_2 = 3V_3\).\nResolviendo: \(V_3 = 48/31\), \(\mathbf{V_2 = 144/31 \approx 4.65\,\text{V}}\), \(\mathbf{V_1 = 258/31 \approx 8.32\,\text{V}}\).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

![Supernodo con fuente dependiente](/content/figures/circuitos/ex05-8.svg)

Entre \(V_1\) y \(V_2\) hay \(2 I_x\) (\(+\) en \(V_1\)), donde \(I_x = V_2/4\) baja por la resistencia de \(4\,\Omega\) del nodo 2. Al nodo 1 entra \(3\,\text{A}\) y tiene \(2\,\Omega\) a tierra. Halla \(V_1, V_2\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Entre \(V_1\) y \(V_2\) hay \(2 I_x\) (\(+\) en \(V_1\)), donde \(I_x = V_2/4\) baja por la resistencia de \(4\,\Omega\) del nodo 2. Al nodo 1 entra \(3\,\text{A}\) y tiene \(2\,\O
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\(V_1 - V_2 = 2(V_2/4) = 0.5 V_2 \implies V_1 = 1.5 V_2\).\nSupernodo: \(3 = \frac{V_1}{2} + \frac{V_2}{4} = \frac{1.5V_2}{2} + 0.25 V_2 = V_2 \implies \mathbf{V_2 = 3\,\text{V},\; V_1 = 4.5\,\text{V}}\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice cuántas ecuaciones nodales requiere un circuito con 3 nodos (incluida tierra).

<details>
<summary>Comprobar predicción</summary>

\(3 - 1 = \mathbf{2}\) ecuaciones.

</details>

#### Detecta el error
Un compañero ignoró una fuente de voltaje flotante entre \(V_1\) y \(V_2\) tratando de escribir LKC en \(V_1\) como si no existiera corriente por la fuente. Explica cómo se resuelve con supernodo.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 4](/curso/circuitos-i/5).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 6](/curso/circuitos-i/7).

## Resumen de fórmulas

| Regla | Significado | Dónde se dedujo |
|---|---|---|
| \(\sum \frac{V_k - V_j}{R_{kj}} = I_{\text{entra}}\) | Ecuación sistemática de nodo | Tema 1 |
| \(V_1 - V_2 = V_s\) + LKC supernodo | Manejo de fuente de voltaje flotante | Tema 2 |

## Bibliografía
- Sadiku, M. *Fundamentos de circuitos eléctricos*, McGraw-Hill, Cap. 3.1–3.3.