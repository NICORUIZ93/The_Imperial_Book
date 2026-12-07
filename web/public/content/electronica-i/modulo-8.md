# Módulo 8: BJT en pequeña señal

**Vienes de:** [Circuitos, módulo 20](/curso/electronica-i/7) — ya fijas el punto Q en DC.
**Necesitas:** Linealización ([Cálculo, módulo 4](/curso/calculo/4)) y análisis AC ([Módulo 15](/curso/circuitos-ii/2)).
**Al terminar podrás:**
- Justificar por qué la pequeña señal linealiza la curva exponencial del BJT alrededor de \(Q\).
- Calcular \(g_m = I_{CQ}/V_T\) y \(r_\pi = \beta/g_m\), y hallar ganancia, \(Z_{\text{in}}\) y \(Z_{\text{out}}\) del emisor común.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **BJT en pequeña señal**.

**Ficha conceptual (las 5 preguntas clave para BJT en pequeña señal):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Comportamiento dinámico de \(C, L\) y dispositivos activos (Op-Amp, diodos, BJT, MOSFET). |
| **Para qué sirve** | Amplificar señales, filtrar ruido, conmutar cargas y modelar transitorios reales. |
| **De dónde sale** | De la física de campos (\(i=C\,dv/dt, v=L\,di/dt\)) y uniones semiconductoras. |
| **Por qué se aplica aquí** | Porque conecta el análisis de circuitos lineales con la electrónica real de sensores y actuadores. |
| **Cómo se comprueba** | Validando continuidad en \(t=0^+\), región de operación (activa/saturación/corte) y límites de rieles. |


### Tema 1: Modelo de pequeña señal r_π y g_m deducidos · Integración · 35 min

#### Problema de apertura
El BJT es exponencial en DC, pero queremos amplificar una señal pequeña de audio sin distorsión. ¿Cómo linealizamos el BJT alrededor del punto Q?

En DC la corriente de colector depende exponencialmente de \(v_{BE}\): \(i_C = I_S e^{v_{BE}/V_T}\). Si superponemos una señal alterna muy pequeña \(v_{be}\) alrededor de \(Q\), la **transconductancia** \(g_m\) es la pendiente de la recta tangente (linealización):

\[
g_m = \left.\frac{\partial i_C}{\partial v_{BE}}\right|_Q = \frac{I_{CQ}}{V_T} \quad (V_T \approx 25.8\,\text{mV}), \qquad r_\pi = \frac{\beta}{g_m} = \frac{\beta V_T}{I_{CQ}}
\]

En emisor común (con \(R_E\) puenteada por un capacitor en AC), el voltaje de salida es \(v_o = -g_m v_{be}(R_C \parallel R_L)\), luego la ganancia de voltaje vale \(\boxed{\,A_v = -g_m (R_C \parallel R_L)\,}\).

![Amplificador BJT en pequeña señal](/content/figures/circuitos/c20-bjt-divisor.svg)

### Tema 2: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Parámetros g_m y r_π](/content/figures/circuitos/electronica-i-m8-fig2-594.svg)

Un BJT polarizado con \(I_{CQ} = 2.58\,\text{mA}\) y \(\beta = 100\) opera a \(V_T = 25.8\,\text{mV}\). Halla \(g_m\) y \(r_\pi\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** El BJT es exponencial en DC, pero queremos amplificar una señal pequeña de audio sin distorsión. **TE PIDEN:** ¿Cómo linealizamos el BJT alrededor del punto Q? En DC la corriente de colector depende exponencialmente de \(v_{BE}\): \(i_C = I_S e^{v_{BE}/V_T}\). Si superponemos una señal alterna muy pequeña \(v_{be}\) alrededor de \(Q\), la **transconductancia** \(g_m\) es la pendiente de la recta tangente (linealización): \[ g_m = \left.\frac{\partial i_C}{\partial v_{BE}}\right|_Q = \frac{I_{CQ}}{V_T} \quad (V_T \approx 25.8\,\text{mV}), \qquad r_\pi = \frac{\beta}{g_m} = \frac{\beta V_T}{I_{CQ}} \] En emisor común (con \(R_E\) puenteada por un capacitor en AC), el voltaje de salida es \(v_o = -g_m v_{be}(R_C \parallel R_L)\), luego la ganancia de voltaje vale \(\boxed{\,A_v = -g_m (R_C \parallel R_L)\,}\). Un BJT polarizado con \(I_{CQ} = 2.58\,\text{mA}\) y \(\beta = 100\) opera a \(V_T = 25.8\,\text{mV}\). Halla \(g_m\) y \(r_\pi\).
- **Regla aplicada y por qué (teoría):** En rectificación, cada diodo en serie descuenta \(\approx 0.7\,\text{V}\) al pico senoidal \(V_{s,\text{pico}} = V_{\text{rms}}\sqrt{2}\). Con filtro capacitivo, entre picos el capacitor sostiene la carga descargándose casi linealmente: \(V_r \approx \frac{I_L}{f_{\text{riz}} C}\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \(g_m = \frac{2.58\,\text{mA}}{25.8\,\text{mV}} = \mathbf{0.1\,\text{S}}\), \(r_\pi = \frac{100}{0.1} = \mathbf{1\,\text{k}\Omega}\).
- **Comprobación:** Verifica que la tensión pico en la carga sea menor que el pico del secundario y que las unidades de \(I_L/(f_{\text{riz}} C)\) den voltios.

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Ganancia de emisor común sin carga](/content/figures/circuitos/electronica-i-m8-fig3-594.svg)

Con \(g_m = 0.1\,\text{S}\) y \(R_C = 3.3\,\text{k}\Omega\) (emisor puenteado en AC), halla \(A_v\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Con \(g_m = 0.1\,\text{S}\) y \(R_C = 3.3\,\text{k}\Omega\) (emisor puenteado en AC), **TE PIDEN:** halla \(A_v\).
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \(A_v = -g_m R_C = -0.1(3300) = \mathbf{-330}\).
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

#### Ejercicio 3 (Nivel 2 · Intermedio)

![Ganancia con carga R_L](/content/figures/circuitos/electronica-i-m8-fig4-594.svg)

Si al amplificador anterior se conecta \(R_L = 3.3\,\text{k}\Omega\), ¿a cuánto cae \(A_v\)?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Si al amplificador anterior se conecta \(R_L = 3.3\,\text{k}\Omega\), **TE PIDEN:** ¿a cuánto cae \(A_v\)?
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \(R_C \parallel R_L = 1.65\,\text{k}\Omega \implies A_v = -0.1(1650) = \mathbf{-165}\).
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Impedancia de entrada Z_in](/content/figures/circuitos/electronica-i-m8-fig5-594.svg)

Con \(R_1 = 39\,\text{k}\Omega, R_2 = 8.2\,\text{k}\Omega, r_\pi = 1\,\text{k}\Omega\), halla \(Z_{\text{in}}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Con \(R_1 = 39\,\text{k}\Omega, R_2 = 8.2\,\text{k}\Omega, r_\pi = 1\,\text{k}\Omega\), **TE PIDEN:** halla \(Z_{\text{in}}\).
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \(Z_{\text{in}} = R_1 \parallel R_2 \parallel r_\pi = 6.775\,\text{k} \parallel 1\,\text{k} \approx \mathbf{871\,\Omega}\).
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

#### Ejercicio 5 (Nivel 3 · Examen)

![Emisor común sin capacitor de bypass](/content/figures/circuitos/electronica-i-m8-fig6-594.svg)

Si \(R_E = 200\,\Omega\) no está puenteada en AC, estima la ganancia \(A_v \approx -\frac{R_C}{R_E + 1/g_m}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Si \(R_E = 200\,\Omega\) no está puenteada en AC, estima la ganancia \(A_v \approx -\frac{R_C}{R_E + 1/g_m}\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\(1/g_m = 10\,\Omega\), \(R_C = 3.3\,\text{k}\Omega \implies A_v \approx -\frac{3300}{210} \approx \mathbf{-15.7}\) (menor ganancia, pero mucha mayor estabilidad lineal).

</details>

#### Ejercicio 6 (Nivel 3 · Examen)

![Seguidor de emisor (colector común)](/content/figures/circuitos/electronica-i-m8-fig7-594.svg)

En un seguidor de emisor, ¿cuál es aproximadamente su ganancia de voltaje \(A_v\) y para qué se usa?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En un seguidor de emisor, **TE PIDEN:** ¿cuál es aproximadamente su ganancia de voltaje \(A_v\) y para qué se usa?
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \(A_v \approx \mathbf{+1}\) (sin inversión), con alta impedancia de entrada y baja impedancia de salida: sirve como **buffer** adaptador de impedancias.
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice qué ocurre con los capacitores de acoplamiento en el modelo de pequeña señal AC.

<details>
<summary>Comprobar predicción</summary>

Se comportan como cortocircuitos.

</details>

#### Detecta el error
Un alumno incluyó la fuente DC \(+V_{CC}\) activa en el circuito de pequeña señal AC. Explica por qué en AC \(V_{CC}\) va a tierra.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 20](/curso/electronica-i/7).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 22](/curso/electronica-i/9).

## Resumen de fórmulas
\(g_m = I_{CQ}/V_T\), \(r_\pi = \beta/g_m\), \(A_v = -g_m(R_C \parallel R_L)\).

## Bibliografía
- Sedra, A. & Smith, K. *Circuitos microelectrónicos*, Oxford, Cap. 6.