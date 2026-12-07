# Módulo 21: BJT en pequeña señal

**Vienes de:** [Circuitos, módulo 20](/curso/circuitos-electronica/20) — ya fijas el punto Q en DC.
**Necesitas:** Linealización ([Cálculo, módulo 4](/curso/calculo/4)) y análisis AC ([Módulo 15](/curso/circuitos-electronica/15)).
**Al terminar podrás:**
- Justificar por qué la pequeña señal linealiza la curva exponencial del BJT alrededor de \(Q\).
- Calcular \(g_m = I_{CQ}/V_T\) y \(r_\pi = \beta/g_m\), y hallar ganancia, \(Z_{\text{in}}\) y \(Z_{\text{out}}\) del emisor común.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **BJT en pequeña señal**.

### Tema 1: Modelo de pequeña señal r_π y g_m deducidos · Integración · 35 min

**Fundamento teórico:** En **Modelo de pequeña señal r_π y g_m deducidos**, las relaciones entre tensión, corriente y potencia derivan directamente de las leyes de Kirchhoff (conservación de carga en nodos y conservación de energía en lazos) combinadas con la ecuación constitutiva de cada elemento lineal o semiconductor. Antes de sustituir valores numéricos, define explícitamente tus nodos de referencia, sentidos positivos de corriente y polaridades para evitar inconsistencias de signo.

#### Problema de apertura
El BJT es exponencial en DC, pero queremos amplificar una señal pequeña de audio sin distorsión. ¿Cómo linealizamos el BJT alrededor del punto Q?

En DC la corriente de colector depende exponencialmente de \(v_{BE}\): \(i_C = I_S e^{v_{BE}/V_T}\). Si superponemos una señal alterna muy pequeña \(v_{be}\) alrededor de \(Q\), la **transconductancia** \(g_m\) es la pendiente de la recta tangente (linealización):

\[
g_m = \left.\frac{\partial i_C}{\partial v_{BE}}\right|_Q = \frac{I_{CQ}}{V_T} \quad (V_T \approx 25.8\,\text{mV}), \qquad r_\pi = \frac{\beta}{g_m} = \frac{\beta V_T}{I_{CQ}}
\]

En emisor común (con \(R_E\) puenteada por un capacitor en AC), el voltaje de salida es \(v_o = -g_m v_{be}(R_C \parallel R_L)\), luego la ganancia de voltaje vale \(\boxed{\,A_v = -g_m (R_C \parallel R_L)\,}\).

![Amplificador BJT en pequeña señal](/content/figures/circuitos/c20-bjt-divisor.svg)

#### Procedimiento y ejemplo resuelto paso a paso (Modelo de pequeña señal r_π y g_m deducidos)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Modelo de pequeña señal r_π y g_m deducidos**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Modelo de pequeña señal r_π y g_m deducidos** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

### Tema 2: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Parámetros g_m y r_π](/content/figures/circuitos/c20-bjt-divisor.svg)

Un BJT polarizado con \(I_{CQ} = 2.58\,\text{mA}\) y \(\beta = 100\) opera a \(V_T = 25.8\,\text{mV}\). Halla \(g_m\) y \(r_\pi\).

<details>
<summary>Ver solución paso a paso</summary>

\(g_m = \frac{2.58\,\text{mA}}{25.8\,\text{mV}} = \mathbf{0.1\,\text{S}}\), \(r_\pi = \frac{100}{0.1} = \mathbf{1\,\text{k}\Omega}\).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Ganancia de emisor común sin carga](/content/figures/circuitos/c20-bjt-divisor.svg)

Con \(g_m = 0.1\,\text{S}\) y \(R_C = 3.3\,\text{k}\Omega\) (emisor puenteado en AC), halla \(A_v\).

<details>
<summary>Ver solución paso a paso</summary>

\(A_v = -g_m R_C = -0.1(3300) = \mathbf{-330}\).

</details>

#### Ejercicio 3 (Nivel 2 · Intermedio)

![Ganancia con carga R_L](/content/figures/circuitos/c20-bjt-divisor.svg)

Si al amplificador anterior se conecta \(R_L = 3.3\,\text{k}\Omega\), ¿a cuánto cae \(A_v\)?

<details>
<summary>Ver solución paso a paso</summary>

\(R_C \parallel R_L = 1.65\,\text{k}\Omega \implies A_v = -0.1(1650) = \mathbf{-165}\).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Impedancia de entrada Z_in](/content/figures/circuitos/c20-bjt-divisor.svg)

Con \(R_1 = 39\,\text{k}\Omega, R_2 = 8.2\,\text{k}\Omega, r_\pi = 1\,\text{k}\Omega\), halla \(Z_{\text{in}}\).

<details>
<summary>Ver solución paso a paso</summary>

\(Z_{\text{in}} = R_1 \parallel R_2 \parallel r_\pi = 6.775\,\text{k} \parallel 1\,\text{k} \approx \mathbf{871\,\Omega}\).

</details>

#### Ejercicio 5 (Nivel 3 · Examen)

![Emisor común sin capacitor de bypass](/content/figures/circuitos/c20-bjt-divisor.svg)

Si \(R_E = 200\,\Omega\) no está puenteada en AC, estima la ganancia \(A_v \approx -\frac{R_C}{R_E + 1/g_m}\).

<details>
<summary>Ver solución paso a paso</summary>

\(1/g_m = 10\,\Omega\), \(R_C = 3.3\,\text{k}\Omega \implies A_v \approx -\frac{3300}{210} \approx \mathbf{-15.7}\) (menor ganancia, pero mucha mayor estabilidad lineal).

</details>

#### Ejercicio 6 (Nivel 3 · Examen)

![Seguidor de emisor (colector común)](/content/figures/circuitos/c20-bjt-divisor.svg)

En un seguidor de emisor, ¿cuál es aproximadamente su ganancia de voltaje \(A_v\) y para qué se usa?

<details>
<summary>Ver solución paso a paso</summary>

\(A_v \approx \mathbf{+1}\) (sin inversión), con alta impedancia de entrada y baja impedancia de salida: sirve como **buffer** adaptador de impedancias.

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
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 20](/curso/circuitos-electronica/20).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 22](/curso/circuitos-electronica/22).

## Resumen de fórmulas
\(g_m = I_{CQ}/V_T\), \(r_\pi = \beta/g_m\), \(A_v = -g_m(R_C \parallel R_L)\).

## Bibliografía
- Sedra, A. & Smith, K. *Circuitos microelectrónicos*, Oxford, Cap. 6.

#### Procedimiento y ejemplo resuelto paso a paso (Ejercicios propuestos)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Ejercicios propuestos**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Ejercicios propuestos** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

