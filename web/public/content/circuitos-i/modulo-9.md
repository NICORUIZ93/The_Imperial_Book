# Módulo 9: Teoremas de Thévenin y Norton y máxima transferencia de potencia

**Vienes de:** [Circuitos, módulo 7](/curso/circuitos-i/8) — ya dominas transformación de fuentes.
**Necesitas:** Transformación de fuentes ([Módulo 7](/curso/circuitos-i/8)) y optimización por derivada ([Cálculo, módulo 4](/curso/calculo/4)).
**Al terminar podrás:**
- Reemplazar cualquier red lineal compleja vista desde dos terminales por su equivalente de Thévenin o Norton.
- Calcular \(R_{\text{th}}\) cuando existen fuentes dependientes mediante fuente de prueba.
- Calcular la máxima potencia transferible a una carga \(R_L\).

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **Teoremas de Thévenin y Norton y máxima transferencia de potencia**.

**Ficha conceptual (las 5 preguntas clave para Teoremas de Thévenin y Norton y máxima transferencia de potencia):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Relación física entre voltaje, corriente, resistencia y potencia en redes de corriente continua. |
| **Para qué sirve** | Calcular corrientes, caídas de tensión y potencias en cualquier circuito lineal DC. |
| **De dónde sale** | De las leyes de conservación de carga (LKC) y energía (LKV) junto a la Ley de Ohm. |
| **Por qué se aplica aquí** | Porque todo diseño electrónico o de control parte de polarizar y alimentar correctamente redes DC. |
| **Cómo se comprueba** | Verificando que en cada nodo \(\sum I = 0\) y en la red completa \(\sum P_{\text{entregada}} = \sum P_{\text{absorbida}}\). |


### Tema 1: Teorema de Thévenin y Norton · Aplicación · 35 min

#### Problema de apertura
Solo te interesa cambiar la resistencia de carga \(R_L\) en un puerto \(a\text{–}b\) sin volver a resolver toda la red cada vez. ¿Cómo reduces todo el circuito a una fuente y una resistencia?

Cualquier red lineal vista desde dos terminales \(a\text{–}b\) se comporta hacia afuera exactamente igual que una fuente \(V_{\text{th}} = V_{ab\text{ (abierto)}}\) en serie con \(R_{\text{th}}\) (o su transformada de **Norton** \(I_N = I_{ab\text{ (corto)}}\) en paralelo con \(R_{\text{th}}\)):

![Red original y equivalente de Thévenin](/content/figures/circuitos/c08-thevenin.svg)

![Circuito equivalente de Thévenin entre a y b](/content/figures/circuitos/c08-thevenin-eq.svg)

#### Por qué no puedes usar \(R_{\text{th}} = \text{serie/paralelo}\) cuando hay fuentes dependientes
Una fuente dependiente responde al voltaje o corriente de otra parte del circuito; por tanto cambia la pendiente \(\Delta V / \Delta I\) vista desde los terminales \(a\text{–}b\) (incluso puede hacer que \(R_{\text{th}}\) parezca menor o mayor que cualquier resistor aislado). Por eso **nunca se apagan las fuentes dependientes**: apagas solo las independientes, conectas una fuente de prueba \(V_t = 1\,\text{V}\) en \(a\text{–}b\), calculas la corriente \(I_t\) que entra al puerto y obtienes \(R_{\text{th}} = V_t / I_t\).

### Tema 2: Thévenin con fuentes dependientes y máxima transferencia de potencia · Aplicación · 35 min

Si hay fuentes dependientes, no se pueden apagar; para hallar \(R_{\text{th}}\), apagamos solo las fuentes independientes y conectamos una **fuente de prueba** \(V_t = 1\,\text{V}\) en \(a\text{–}b\) para medir \(I_t\): entonces \(R_{\text{th}} = V_t / I_t\).

Conectando una carga \(R_L\) al equivalente de Thévenin, la potencia en la carga es \(P = \frac{V_{\text{th}}^2 R_L}{(R_{\text{th}} + R_L)^2}\). Como demostramos derivando en [Cálculo, módulo 4](/curso/calculo/4):

\[
\boxed{\,R_L = R_{\text{th}} \implies P_{\max} = \frac{V_{\text{th}}^2}{4 R_{\text{th}}}\,}
\]

### Tema 3: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Equivalente de Thévenin básico](/content/figures/circuitos/circuitos-i-m9-fig2-705.svg)

Halla \(V_{\text{th}}\) y \(R_{\text{th}}\) entre los terminales \(a\text{–}b\) de la figura (\(15\,\text{V}, 6\,\Omega, 3\,\Omega, 2\,\Omega\)).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Solo te interesa cambiar la resistencia de carga \(R_L\) en un puerto \(a\text{–}b\) sin volver a resolver toda la red cada vez. **TE PIDEN:** ¿Cómo reduces todo el circuito a una fuente y una resistencia? Cualquier red lineal vista desde dos terminales \(a\text{–}b\) se comporta hacia afuera exactamente igual que una fuente \(V_{\text{th}} = V_{ab\text{ (abierto)}}\) en serie con \(R_{\text{th}}\) (o su transformada de **Norton** \(I_N = I_{ab\text{ (corto)}}\) en paralelo con \(R_{\text{th}}\)): Una fuente dependiente responde al voltaje o corriente de otra parte del circuito; por tanto cambia la pendiente \(\Delta V / \Delta I\) vista desde los terminales \(a\text{–}b\) (incluso puede hacer que \(R_{\text{th}}\) parezca menor o mayor que cualquier resistor aislado). Por eso **nunca se apagan las fuentes dependientes**: apagas solo las independientes, conectas una fuente de prueba \(V_t = 1\,\text{V}\) en \(a\text{–}b\), calculas la corriente \(I_t\) que entra al puerto y obtienes \(R_{\text{th}} = V_t / I_t\). Si hay fuentes dependientes, no se pueden apagar; para hallar \(R_{\text{th}}\), apagamos solo las fuentes independientes y conectamos una **fuente de prueba** \(V_t = 1\,\text{V}\) en \(a\text{–}b\) para medir \(I_t\): entonces \(R_{\text{th}} = V_t / I_t\). Conectando una carga \(R_L\) al equivalente de Thévenin, la potencia en la carga es \(P = \frac{V_{\text{th}}^2 R_L}{(R_{\text{th}} + R_L)^2}\). Como demostramos derivando en [Cálculo, módulo 4](/curso/calculo/4): \[ \boxed{\,R_L = R_{\text{th}} \implies P_{\max} = \frac{V_{\text{th}}^2}{4 R_{\text{th}}}\,} \] Halla \(V_{\text{th}}\) y \(R_{\text{th}}\) entre los terminales \(a\text{–}b\) de la figura (\(15\,\text{V}, 6\,\Omega, 3\,\Omega, 2\,\Omega\)).
- **Regla aplicada y por qué (teoría):** Todo circuito lineal visto desde dos terminales equivale a una fuente \(V_{\text{th}}\) en serie con \(R_{\text{th}}\) (hallada apagando fuentes independientes: voltaje en corto, corriente abiertas). La máxima transferencia de potencia ocurre cuando \(R_L = R_{\text{th}}\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento:** 1.
- **Paso 3 · Despeje y cálculo:** Con \(a\text{–}b\) abierto, por \(2\,\Omega\) no pasa corriente: \(V_{\text{th}} = 15\cdot\frac{3}{6+3} = \mathbf{5\,\text{V}}\).
- **Paso 4 · Resultado final:** 2. Apagando \(15\,\text{V}\) (corto): \(R_{\text{th}} = (6\parallel 3) + 2 = 2 + 2 = \mathbf{4\,\Omega}\).
- **Comprobación:** Verifica que con la carga reconectada el divisor \(V_{\text{th}} R_L / (R_{\text{th}} + R_L)\) coincida con el análisis directo.

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Equivalente de Norton](/content/figures/circuitos/circuitos-i-m9-fig2-558.svg)

Convierte el Thévenin del ejercicio 1 (\(V_{\text{th}} = 5\,\text{V}, R_{\text{th}} = 4\,\Omega\)) a su equivalente de Norton.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** \[I_N = \frac{V_{\text{th}}}{R_{\text{th}}} = \frac{5}{4} = \mathbf{1.25\,\text{A}} \quad \text{en paralelo con } \mathbf{R_N = 4\,\Omega}\]
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

![Máxima transferencia de potencia](/content/figures/circuitos/circuitos-i-m9-fig3-558.svg)

¿Qué resistencia de carga \(R_L\) conectada entre \(a\text{–}b\) en el ejercicio 1 extrae la potencia máxima, y cuánto vale esa potencia?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** ¿Qué resistencia de carga \(R_L\) conectada entre \(a\text{–}b\) en el ejercicio 1 extrae la potencia máxima, y cuánto vale esa potencia? **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Todo circuito lineal visto desde dos terminales equivale a una fuente \(V_{\text{th}}\) en serie con \(R_{\text{th}}\) (hallada apagando fuentes independientes: voltaje en corto, corriente abiertas). La máxima transferencia de potencia ocurre cuando \(R_L = R_{\text{th}}\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento:** Por el teorema demostrado con derivadas: \(R_L = R_{\text{th}} = \mathbf{4\,\Omega}\).
- **Paso 3 · Despeje y cálculo:** \[P_{\max} = \frac{V_{\text{th}}^2}{4 R_{\text{th}}} = \frac{25}{16} = \mathbf{1.5625\,\text{W}}\]
- **Comprobación:** Verifica que con la carga reconectada el divisor \(V_{\text{th}} R_L / (R_{\text{th}} + R_L)\) coincida con el análisis directo.

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Thévenin con dos fuentes](/content/figures/circuitos/c07-superposicion.svg)

En el circuito de superposición del Módulo 7 (\(12\,\text{V}, 6\,\Omega, 3\,\Omega, 2\,\text{A}\)), halla el equivalente de Thévenin visto desde el nodo \(V_x\) respecto a tierra.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En el circuito de superposición del Módulo 7 (\(12\,\text{V}, 6\,\Omega, 3\,\Omega, 2\,\text{A}\)), **TE PIDEN:** halla el equivalente de Thévenin visto desde el nodo \(V_x\) respecto a tierra.
- **Regla aplicada y por qué (teoría):** Todo circuito lineal visto desde dos terminales equivale a una fuente \(V_{\text{th}}\) en serie con \(R_{\text{th}}\) (hallada apagando fuentes independientes: voltaje en corto, corriente abiertas). La máxima transferencia de potencia ocurre cuando \(R_L = R_{\text{th}}\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento:** Ya hallamos \(V_{\text{th}} = V_x = \mathbf{8\,\text{V}}\).
- **Paso 3 · Despeje y cálculo:** Apagando \(12\,\text{V}\) (corto) y \(2\,\text{A}\) (abierto): \(R_{\text{th}} = 6\parallel 3 = \mathbf{2\,\Omega}\).
- **Comprobación:** Verifica que con la carga reconectada el divisor \(V_{\text{th}} R_L / (R_{\text{th}} + R_L)\) coincida con el análisis directo.

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

![Thévenin con fuente dependiente (fuente de prueba)](/content/figures/circuitos/circuitos-i-m9-fig4-558.svg)

Un circuito sin fuentes independientes tiene entre \(a\text{–}b\) un resistor de \(4\,\Omega\) en paralelo con una fuente de corriente dependiente \(0.5 V_o\), donde \(V_o\) es el voltaje en terminales \(a\text{–}b\) (la flecha de \(0.5V_o\) baja hacia tierra). Halla \(R_{\text{th}}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un circuito sin fuentes independientes tiene entre \(a\text{–}b\) un resistor de \(4\,\Omega\) en paralelo con una fuente de corriente dependiente \(0.5 V_o\), donde \(V_o\) es el voltaje en terminales \(a\text{–}b\) (la flecha de \(0.5V_o\) baja hacia tierra). **TE PIDEN:** Halla \(R_{\text{th}}\).
- **Regla aplicada y por qué (teoría):** Todo circuito lineal visto desde dos terminales equivale a una fuente \(V_{\text{th}}\) en serie con \(R_{\text{th}}\) (hallada apagando fuentes independientes: voltaje en corto, corriente abiertas). La máxima transferencia de potencia ocurre cuando \(R_L = R_{\text{th}}\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento:** Aplicamos una fuente de prueba \(V_t = 1\,\text{V}\) (\(V_o = 1\,\text{V}\)).
- **Paso 3 · Despeje y cálculo:** La corriente entrante por \(a\) es \(I_t = \frac{1}{4} + 0.5(1) = 0.75\,\text{A}\).
- **Paso 4 · Resultado final:** \[R_{\text{th}} = \frac{V_t}{I_t} = \frac{1}{0.75} = \mathbf{\frac{4}{3}\,\Omega \approx 1.333\,\Omega}\]
- **Comprobación:** Verifica que con la carga reconectada el divisor \(V_{\text{th}} R_L / (R_{\text{th}} + R_L)\) coincida con el análisis directo.

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

![Corriente de carga usando Thévenin](/content/figures/circuitos/circuitos-i-m9-fig5-558.svg)

Al equivalente \(V_{\text{th}} = 5\,\text{V}, R_{\text{th}} = 4\,\Omega\) se conecta \(R_L = 6\,\Omega\). Halla \(I_L\) y \(V_L\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** \(I_L = \frac{5}{4+6} = \mathbf{0.5\,\text{A}}\), \(V_L = 0.5(6) = \mathbf{3\,\text{V}}\).
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

![Thévenin completo con fuente dependiente e independiente](/content/figures/circuitos/circuitos-i-m9-fig3-705.svg)

Fuente de \(12\,\text{V}\) en serie con \(4\,\Omega\), nodo \(a\) (donde baja \(8\,\Omega\) a tierra), y fuente dependiente de corriente \(2 I_x\) entrando a \(a\), donde \(I_x\) baja por \(8\,\Omega\). Halla \(V_{\text{th}}, R_{\text{th}}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Fuente de \(12\,\text{V}\) en serie con \(4\,\Omega\), nodo \(a\) (donde baja \(8\,\Omega\) a tierra), y fuente dependiente de corriente \(2 I_x\) entrando a \(a\), donde \(I_x\) b
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
1. En abierto: \(I_x = V_{\text{th}}/8\). LKC en \(a\): \(\frac{12-V_{\text{th}}}{4} + 2\frac{V_{\text{th}}}{8} = \frac{V_{\text{th}}}{8} \implies 3 - 0.25V_{\text{th}} + 0.25V_{\text{th}} = 0.125V_{\text{th}} \implies \mathbf{V_{\text{th}} = 24\,\text{V}}\).
2. Apagando \(12\,\text{V}\) y poniendo \(V_t\) en \(a\): \(I_t = \frac{V_t}{4} + \frac{V_t}{8} - 2\frac{V_t}{8} = \frac{V_t}{8} \implies \mathbf{R_{\text{th}} = 8\,\Omega}\).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

![Eficiencia en máxima transferencia](/content/figures/circuitos/circuitos-i-m9-fig6-558.svg)

Cuando \(R_L = R_{\text{th}}\), ¿qué porcentaje de la potencia total entregada por \(V_{\text{th}}\) llega a la carga \(R_L\)?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Cuando \(R_L = R_{\text{th}}\), ¿qué porcentaje de la potencia total entregada por \(V_{\text{th}}\) llega a la carga \(R_L\)?
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Regla aplicada y por qué:** LKC/LKV, Ley de Ohm o divisor/Thévenin según la topología DC.
- **Desarrollo paso a paso:** Mitad cae en \(R_{\text{th}}\) y mitad en \(R_L\), por lo que la eficiencia es exactamente \(\mathbf{50\%}\).
- **Comprobación:** Verifica unidades (V, A, Ω, W) y que la suma de potencias en la red sea cero.

</details>

#### Práctica guiada (predice antes de desplegar)
Predice con qué \(R_L\) se extrae máxima potencia de una batería con \(R_{\text{th}} = 4\,\Omega\).

<details>
<summary>Comprobar predicción</summary>

\(R_L = R_{\text{th}} = \mathbf{4\,\Omega}\).

</details>

#### Detecta el error
Un alumno apagó una fuente dependiente al calcular \(R_{\text{th}}\). Explica por qué debe dejarse activa y usar fuente de prueba.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 7](/curso/circuitos-i/8).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 9](/curso/electronica-i/1).

## Resumen de fórmulas

| Fórmula | Significado | Dónde se dedujo |
|---|---|---|
| \(V_{\text{th}} = V_{ab,\text{oc}},\; I_N = V_{\text{th}}/R_{\text{th}}\) | Equivalentes Thévenin y Norton | Tema 1 |
| \(P_{\max} = \frac{V_{\text{th}}^2}{4R_{\text{th}}}\) (\(R_L = R_{\text{th}}\)) | Máxima transferencia de potencia | [Cálculo, módulo 4](/curso/calculo/4) |

## Bibliografía
- Sadiku, M. *Fundamentos de circuitos eléctricos*, McGraw-Hill, Cap. 4.5–4.8.