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

### Tema 1: Qué es una ecuación diferencial y ecuaciones separables · Básico · 30 min

**Fundamento teórico:** Una ecuación diferencial ordinaria (EDO) relaciona una función desconocida con sus derivadas. Una EDO de primer orden es *separable* si puedes factorizarla como \(y' = g(x)h(y)\), permitiendo agrupar todas las \(y\) con \(dy\) a un lado y las \(x\) con \(dx\) al otro antes de integrar.

#### Problema de apertura
En un circuito RC o un tanque térmico aparece \(\tau \frac{dx}{dt} + x = K\). ¿Cómo llegas desde cero a la fórmula \(x(t) = x(\infty) + [x(0)-x(\infty)]e^{-t/\tau}\)?

Una **ecuación diferencial ordinaria (EDO)** relaciona una función desconocida \(y(t)\) con sus derivadas. Si puede escribirse separando las variables a lados opuestos, \(g(y)\,dy = f(t)\,dt\), se resuelve integrando directamente ambos lados.

#### Procedimiento y ejemplo resuelto paso a paso (Qué es una ecuación diferencial y ecuaciones separables)

- **Paso 1 — Identifica la estructura y verifica hipótesis:** Antes de operar en **Qué es una ecuación diferencial y ecuaciones separables**, identifica qué variable cambia, qué regla aplica y comprueba si existe alguna restricción de dominio (denominador nulo, raíz par, límite indeterminado o hipótesis de continuidad).
- **Paso 2 — Ejecuta la transformación algebraica/analítica en orden:** Aplica la definición o regla paso a paso sin omitir signos ni constantes de integración/límites.
- **Paso 3 — Verifica el resultado:** Comprueba dimensionalmente, evalúa en un punto sencillo o deriva/sustituye de vuelta para confirmar que el resultado satisface la condición inicial.

*Ejemplo ilustrativo:* Supón que debes aplicar **Qué es una ecuación diferencial y ecuaciones separables** a una función polinómica o exponencial típica como \(f(x)=x^2+3x\) (o su ecuación equivalente en el tema): planteas la expresión exacta, desarrollas el paso intermedio sin saltarte el término cruzado/regla de la cadena y evalúas el resultado final verificando su sentido numérico o geométrico.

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

#### Procedimiento y ejemplo resuelto paso a paso (EDO lineales: factor integrante deducido)

- **Paso 1 — Identifica la estructura y verifica hipótesis:** Antes de operar en **EDO lineales: factor integrante deducido**, identifica qué variable cambia, qué regla aplica y comprueba si existe alguna restricción de dominio (denominador nulo, raíz par, límite indeterminado o hipótesis de continuidad).
- **Paso 2 — Ejecuta la transformación algebraica/analítica en orden:** Aplica la definición o regla paso a paso sin omitir signos ni constantes de integración/límites.
- **Paso 3 — Verifica el resultado:** Comprueba dimensionalmente, evalúa en un punto sencillo o deriva/sustituye de vuelta para confirmar que el resultado satisface la condición inicial.

*Ejemplo ilustrativo:* Supón que debes aplicar **EDO lineales: factor integrante deducido** a una función polinómica o exponencial típica como \(f(x)=x^2+3x\) (o su ecuación equivalente en el tema): planteas la expresión exacta, desarrollas el paso intermedio sin saltarte el término cruzado/regla de la cadena y evalúas el resultado final verificando su sentido numérico o geométrico.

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

#### Procedimiento y ejemplo resuelto paso a paso (Deducción de x(t) = x(∞) + [x(0) - x(∞)] e^{-t/τ})

- **Paso 1 — Identifica la estructura y verifica hipótesis:** Antes de operar en **Deducción de x(t) = x(∞) + [x(0) - x(∞)] e^{-t/τ}**, identifica qué variable cambia, qué regla aplica y comprueba si existe alguna restricción de dominio (denominador nulo, raíz par, límite indeterminado o hipótesis de continuidad).
- **Paso 2 — Ejecuta la transformación algebraica/analítica en orden:** Aplica la definición o regla paso a paso sin omitir signos ni constantes de integración/límites.
- **Paso 3 — Verifica el resultado:** Comprueba dimensionalmente, evalúa en un punto sencillo o deriva/sustituye de vuelta para confirmar que el resultado satisface la condición inicial.

*Ejemplo ilustrativo:* Supón que debes aplicar **Deducción de x(t) = x(∞) + [x(0) - x(∞)] e^{-t/τ}** a una función polinómica o exponencial típica como \(f(x)=x^2+3x\) (o su ecuación equivalente en el tema): planteas la expresión exacta, desarrollas el paso intermedio sin saltarte el término cruzado/regla de la cadena y evalúas el resultado final verificando su sentido numérico o geométrico.

### Tema 4: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

Resuelve \(\dfrac{dy}{dt} = -4y\) con \(y(0) = 10\).

<details>
<summary>Ver solución paso a paso</summary>

Separando: \(\frac{dy}{y} = -4\,dt \implies \ln\lvert y\rvert = -4t + C_0 \implies y(t) = C e^{-4t}\). Con \(y(0)=10\): \(\mathbf{y(t) = 10 e^{-4t}}\).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Resuelve \(\dfrac{dy}{dx} = 2x y^2\) con \(y(0) = 1\).

<details>
<summary>Ver solución paso a paso</summary>

\(y^{-2}dy = 2x\,dx \implies -y^{-1} = x^2 + C\). Con \(y(0)=1\), \(C = -1\): \(\mathbf{y(x) = \frac{1}{1 - x^2}}\).

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

Resuelve \(y' + 3y = 12\) con \(y(0) = 1\) usando el factor integrante.

<details>
<summary>Ver solución paso a paso</summary>

\(\mu = e^{3t}\): \((e^{3t}y)' = 12e^{3t} \implies e^{3t}y = 4e^{3t} + C\). Con \(y(0)=1\), \(C = -3\): \(\mathbf{y(t) = 4 - 3e^{-3t}}\).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

Resuelve \(y' + \dfrac{2}{t} y = 4t\) (\(t > 0\)) con \(y(1) = 2\).

<details>
<summary>Ver solución paso a paso</summary>

\(\mu(t) = e^{\int (2/t)dt} = e^{2\ln t} = t^2\). Luego \((t^2 y)' = 4t^3 \implies t^2 y = t^4 + C\). Con \(y(1)=2\), \(C = 1\): \(\mathbf{y(t) = t^2 + \frac{1}{t^2}}\).

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

Un cuerpo a \(90^\circ\text{C}\) se coloca en una sala a \(20^\circ\text{C}\). Su temperatura cumple \(T' + 0.1 T = 2\) (en min). Halla \(T(t)\) y \(T(10)\).

<details>
<summary>Ver solución paso a paso</summary>

Aquí \(T(0)=90\), \(T(\infty)=20\), \(\tau = 1/0.1 = 10\,\text{min}\).
\(T(t) = 20 + (90 - 20)e^{-0.1t} = \mathbf{20 + 70 e^{-0.1t}}\). En \(t=10\): \(20 + 70e^{-1} \approx \mathbf{45.75^\circ\text{C}}\).

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

El voltaje de un capacitor cumple \(0.05 \frac{dv}{dt} + v = 12\) con \(v(0) = 2\,\text{V}\). Halla \(v(t)\).

<details>
<summary>Ver solución paso a paso</summary>

\(\tau = 0.05\,\text{s}\), \(v(\infty) = 12\). Luego \(\mathbf{v(t) = 12 - 10 e^{-20t}\,\text{V}}\).

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

Resuelve \(y' + y = \cos t\) con \(y(0) = 0\).

<details>
<summary>Ver solución paso a paso</summary>

\(\mu = e^t\): \((e^t y)' = e^t\cos t\). Por la integral cíclica del Módulo 7: \(e^t y = \frac{e^t(\cos t + \operatorname{sen} t)}{2} + C\). Con \(y(0)=0\), \(C = -1/2\). **Respuesta:** \(\mathbf{y(t) = \frac{\cos t + \operatorname{sen} t}{2} - \frac{1}{2}e^{-t}}\).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

Un tanque de \(100\,\text{L}\) con \(10\,\text{kg}\) de sal recibe salmuera a \(5\,\text{L/min}\) con \(0.2\,\text{kg/L}\) y sale mezcla bien agitada a \(5\,\text{L/min}\). Plantea y resuelve para la masa de sal \(m(t)\).

<details>
<summary>Ver solución paso a paso</summary>

\(\frac{dm}{dt} = \text{entra} - \text{sale} = 5(0.2) - 5\left(\frac{m}{100}\right) = 1 - 0.05 m \implies 20 m' + m = 20\).\nCon \(m(0) = 10\), \(m(\infty) = 20\), \(\tau = 20\): \(\mathbf{m(t) = 20 - 10e^{-t/20}\,\text{kg}}\).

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

#### Procedimiento y ejemplo resuelto paso a paso (Ejercicios propuestos)

- **Paso 1 — Identifica la estructura y verifica hipótesis:** Antes de operar en **Ejercicios propuestos**, identifica qué variable cambia, qué regla aplica y comprueba si existe alguna restricción de dominio (denominador nulo, raíz par, límite indeterminado o hipótesis de continuidad).
- **Paso 2 — Ejecuta la transformación algebraica/analítica en orden:** Aplica la definición o regla paso a paso sin omitir signos ni constantes de integración/límites.
- **Paso 3 — Verifica el resultado:** Comprueba dimensionalmente, evalúa en un punto sencillo o deriva/sustituye de vuelta para confirmar que el resultado satisface la condición inicial.

*Ejemplo ilustrativo:* Supón que debes aplicar **Ejercicios propuestos** a una función polinómica o exponencial típica como \(f(x)=x^2+3x\) (o su ecuación equivalente en el tema): planteas la expresión exacta, desarrollas el paso intermedio sin saltarte el término cruzado/regla de la cadena y evalúas el resultado final verificando su sentido numérico o geométrico.

