# Módulo 12: Ecuaciones diferenciales de primer orden

**Vienes de:** [Cálculo, módulo 11](/curso/calculo/11) — ya manejas derivadas parciales e integración.
**Necesitas:** Técnicas de integración ([Módulos 5–7](/curso/calculo/5)) y logaritmos ([Matemáticas Base, módulo 7](/curso/matematicas-base/7)).
**Al terminar podrás:**
- Resolver EDO de primer orden por separación de variables.
- Deducir el método del factor integrante para EDO lineales \(y' + P(t)y = Q(t)\).
- Deducir completamente la fórmula universal de primer orden \(x(t) = x(\infty) + [x(0)-x(\infty)]e^{-t/\tau}\).

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
El cálculo unifica dos preguntas geométricas y físicas: cómo medir la **tasa de cambio instantánea** (derivada: pendiente de la tangente) y cómo reconstruir la **acumulación total** a partir de tasas variables (integral: área neta), conectadas por el Teorema Fundamental del Cálculo y extendidas a ecuaciones diferenciales. En este módulo aplicas exactamente ese principio al trabajar con **Ecuaciones diferenciales de primer orden**.

**Ficha conceptual (las 5 preguntas clave para Ecuaciones diferenciales de primer orden):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Estudio formal del cambio instantáneo (derivadas), acumulación (integrales) y ecuaciones diferenciales. |
| **Para qué sirve** | Modelar movimiento, crecimiento, optimización y dinámica de sistemas físicos. |
| **De dónde sale** | De pasar al límite cocientes incrementales (\(\Delta y/\Delta x\)) y sumas infinitas de rectángulos (Riemann). |
| **Por qué se aplica aquí** | Porque toda ley física continua en ingeniería se formula como derivada o ecuación diferencial. |
| **Cómo se comprueba** | Derivando el resultado de una integral o sustituyendo la solución hallada de vuelta en la EDO. |


### Tema 1: Qué es una ecuación diferencial y ecuaciones separables · Básico · 30 min

**Fundamento teórico:** Una ecuación diferencial ordinaria (EDO) relaciona una función desconocida con sus derivadas. Una EDO de primer orden es *separable* si puedes factorizarla como \(y' = g(x)h(y)\), permitiendo agrupar todas las \(y\) con \(dy\) a un lado y las \(x\) con \(dx\) al otro antes de integrar.

#### Problema de apertura
En un circuito RC o un tanque térmico aparece \(\tau \frac{dx}{dt} + x = K\). ¿Cómo llegas desde cero a la fórmula \(x(t) = x(\infty) + [x(0)-x(\infty)]e^{-t/\tau}\)?

Una **ecuación diferencial ordinaria (EDO)** relaciona una función desconocida \(y(t)\) con sus derivadas. Si puede escribirse separando las variables a lados opuestos, \(g(y)\,dy = f(t)\,dt\), se resuelve integrando directamente ambos lados.

### Tema 2: EDO lineales: factor integrante deducido · Intermedio · 35 min

**Fundamento teórico:** En la EDO lineal \(y' + P(x)y = Q(x)\), el lado izquierdo casi parece la derivada de un producto. Multiplicar toda la ecuación por el **factor integrante** \(\mu(x) = e^{\int P(x)\,dx}\) convierte el lado izquierdo exactamente en \((\mu(x)y)'\), dejando lista la integración directa.

#### De dónde sale el factor integrante \(\mu(t) = e^{\int P(t)\,dt}\)
Queremos resolver \(y' + P(t)y = Q(t)\). Multiplicamos toda la ecuación por una función desconocida \(\mu(t)\) elegida para que el lado izquierdo sea exactamente la **derivada de un producto** \((\mu y)' = \mu y' + \mu' y\):

\[
\mu y' + \mu P(t) y = \mu Q(t)
\]

Para que coincida con \(\mu y' + \mu' y\), exigimos \(\mu' = \mu P(t) \implies \frac{d\mu}{\mu} = P(t)\,dt \implies \ln\mu = \int P(t)\,dt\):

\[
\boxed{\,\mu(t) = e^{\int P(t)\,dt}, \qquad (\mu y)' = \mu Q(t) \implies y(t) = \frac{1}{\mu(t)}\left[\int \mu(t) Q(t)\,dt + C\right]\,}
\]

### Tema 3: Deducción de x(t) = x(∞) + [x(0) - x(∞)] e^{-t/τ} · Intermedio · 35 min

Todo sistema físico lineal de primer orden con constante de tiempo \(\tau > 0\) y entrada constante \(K\) obedece:

\[
\tau \frac{dx}{dt} + x = K \iff \frac{dx}{dt} + \frac{1}{\tau} x = \frac{K}{\tau}
\]

Aplicamos el factor integrante \(\mu(t) = e^{\int \frac{1}{\tau}dt} = e^{t/\tau}\):

\[
\begin{aligned}
\frac{d}{dt}\bigl(e^{t/\tau} x\bigr) &= \frac{K}{\tau} e^{t/\tau} \\
e^{t/\tau} x(t) &= \int \frac{K}{\tau} e^{t/\tau}\,dt = K e^{t/\tau} + C && \text{(integramos ambos lados)} \\
x(t) &= K + C e^{-t/\tau}
\end{aligned}
\]

Observa que cuando \(t \to \infty\), \(e^{-t/\tau} \to 0\), por lo que \(K = x(\infty)\) (el valor de estado estacionario). Y en \(t = 0\): \(x(0) = x(\infty) + C \implies C = x(0) - x(\infty)\). Sustituyendo:

\[
\boxed{\,x(t) = x(\infty) + \bigl[x(0) - x(\infty)\bigr]e^{-t/\tau}\,}
\]

¡Esta fórmula NO es magia: es la solución exacta de \(\tau x' + x = K\)!

![Respuesta de primer orden](/content/figures/calculo/m12-edo-primer-orden.svg)

### Tema 4: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

Resuelve \(\dfrac{dy}{dt} = -4y\) con \(y(0) = 10\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve \(\dfrac{dy}{dt} = -4y\) con \(y(0) = 10\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Separando: \(\frac{dy}{y} = -4\,dt \implies \ln\lvert y\rvert = -4t + C_0 \implies y(t) = C e^{-4t}\). Con \(y(0)=10\): \(\mathbf{y(t) = 10 e^{-4t}}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Resuelve \(\dfrac{dy}{dx} = 2x y^2\) con \(y(0) = 1\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve \(\dfrac{dy}{dx} = 2x y^2\) con \(y(0) = 1\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \(y^{-2}dy = 2x\,dx \implies -y^{-1} = x^2 + C\). Con \(y(0)=1\), \(C = -1\): \(\mathbf{y(x) = \frac{1}{1 - x^2}}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

Resuelve \(y' + 3y = 12\) con \(y(0) = 1\) usando el factor integrante.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve \(y' + 3y = 12\) con \(y(0) = 1\) usando el factor integrante. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \(\mu = e^{3t}\): \((e^{3t}y)' = 12e^{3t} \implies e^{3t}y = 4e^{3t} + C\). Con \(y(0)=1\), \(C = -3\): \(\mathbf{y(t) = 4 - 3e^{-3t}}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

Resuelve \(y' + \dfrac{2}{t} y = 4t\) (\(t > 0\)) con \(y(1) = 2\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Resuelve \(y' + \dfrac{2}{t} y = 4t\) (\(t > 0\)) con \(y(1) = 2\).
- **Regla aplicada y por qué:** Definición de límite, regla de derivación/integración o EDO verificando hipótesis.
- **Desarrollo paso a paso:** \(\mu(t) = e^{\int (2/t)dt} = e^{2\ln t} = t^2\). Luego \((t^2 y)' = 4t^3 \implies t^2 y = t^4 + C\). Con \(y(1)=2\), \(C = 1\): \(\mathbf{y(t) = t^2 + \frac{1}{t^2}}\).
- **Comprobación:** Deriva el resultado (en integrales) o sustitúyelo en la EDO original.

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

Un cuerpo a \(90^\circ\text{C}\) se coloca en una sala a \(20^\circ\text{C}\). Su temperatura cumple \(T' + 0.1 T = 2\) (en min). Halla \(T(t)\) y \(T(10)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Un cuerpo a \(90^\circ\text{C}\) se coloca en una sala a \(20^\circ\text{C}\). Su temperatura cumple \(T' + 0.1 T = 2\) (en min). Halla \(T(t)\) y \(T(10)\).
- **Regla aplicada y por qué:** Definición de límite, regla de derivación/integración o EDO verificando hipótesis.
- **Desarrollo paso a paso:** Aquí \(T(0)=90\), \(T(\infty)=20\), \(\tau = 1/0.1 = 10\,\text{min}\).
\(T(t) = 20 + (90 - 20)e^{-0.1t} = \mathbf{20 + 70 e^{-0.1t}}\). En \(t=10\): \(20 + 70e^{-1} \approx \mathbf{45.75^\circ\text{C}}\).
- **Comprobación:** Deriva el resultado (en integrales) o sustitúyelo en la EDO original.

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

El voltaje de un capacitor cumple \(0.05 \frac{dv}{dt} + v = 12\) con \(v(0) = 2\,\text{V}\). Halla \(v(t)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** El voltaje de un capacitor cumple \(0.05 \frac{dv}{dt} + v = 12\) con \(v(0) = 2\,\text{V}\). **TE PIDEN:** Halla \(v(t)\).
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \(\tau = 0.05\,\text{s}\), \(v(\infty) = 12\). Luego \(\mathbf{v(t) = 12 - 10 e^{-20t}\,\text{V}}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

Resuelve \(y' + y = \cos t\) con \(y(0) = 0\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Mapa de la pregunta — TE DAN:** Resuelve \(y' + y = \cos t\) con \(y(0) = 0\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\(\mu = e^t\): \((e^t y)' = e^t\cos t\). Por la integral cíclica del Módulo 7: \(e^t y = \frac{e^t(\cos t + \operatorname{sen} t)}{2} + C\). Con \(y(0)=0\), \(C = -1/2\). **Respuesta:** \(\mathbf{y(t) = \frac{\cos t + \operatorname{sen} t}{2} - \frac{1}{2}e^{-t}}\).
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

Un tanque de \(100\,\text{L}\) con \(10\,\text{kg}\) de sal recibe salmuera a \(5\,\text{L/min}\) con \(0.2\,\text{kg/L}\) y sale mezcla bien agitada a \(5\,\text{L/min}\). Plantea y resuelve para la masa de sal \(m(t)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Mapa de la pregunta — TE DAN:** Un tanque de \(100\,\text{L}\) con \(10\,\text{kg}\) de sal recibe salmuera a \(5\,\text{L/min}\) con \(0.2\,\text{kg/L}\) y sale mezcla bien agitada a \(5\,\text{L/min}\). Plantea
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\(\frac{dm}{dt} = \text{entra} - \text{sale} = 5(0.2) - 5\left(\frac{m}{100}\right) = 1 - 0.05 m \implies 20 m' + m = 20\).\nCon \(m(0) = 10\), \(m(\infty) = 20\), \(\tau = 20\): \(\mathbf{m(t) = 20 - 10e^{-t/20}\,\text{kg}}\).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice qué vale \(x(\infty)\) cuando \(t \to \infty\) si \(e^{-t/\tau} \to 0\).

<details>
<summary>Comprobar predicción</summary>

\(x(\infty) = K\).

</details>

#### Detecta el error
Un compañero escribió la solución de \(y' + 3y = 12\) con \(y(0)=1\) como \(y(t) = 12 - 11e^{-3t}\). ¿Qué paso olvidó antes de leer \(K\)? (Dividir entre 3 para normalizar \(y' + 3y\): \(y(\infty) = 12/3 = 4\)).

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 11](/curso/calculo/11).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 13](/curso/calculo/13).

## Resumen de fórmulas

| Fórmula | Significado | Dónde se dedujo |
|---|---|---|
| \(\mu(t) = e^{\int P(t)\,dt}\) | Factor integrante lineal | Tema 2 |
| \(x(t) = x(\infty) + [x(0)-x(\infty)]e^{-t/\tau}\) | Respuesta universal de 1.er orden | Tema 3 |

## Bibliografía
- Zill, D. *Ecuaciones diferenciales con aplicaciones de modelado*, Cengage, Cap. 2.