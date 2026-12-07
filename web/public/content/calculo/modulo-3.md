# Módulo 3: Reglas de derivación

**Vienes de:** [Cálculo, módulo 2](/curso/calculo/2) — ya conoces la definición formal de derivada.
**Necesitas:** Definición de derivada ([Módulo 2](/curso/calculo/2)) y límites notables ([Módulo 1](/curso/calculo/1)).
**Al terminar podrás:**
- Deducir y aplicar las reglas de suma, producto, cociente y cadena.
- Deducir las derivadas de \(e^x\), \(\ln x\), \(\operatorname{sen} x\) y \(\cos x\).
- Realizar derivación implícita y calcular derivadas de segundo orden.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
El cálculo unifica dos preguntas geométricas y físicas: cómo medir la **tasa de cambio instantánea** (derivada: pendiente de la tangente) y cómo reconstruir la **acumulación total** a partir de tasas variables (integral: área neta), conectadas por el Teorema Fundamental del Cálculo y extendidas a ecuaciones diferenciales. En este módulo aplicas exactamente ese principio al trabajar con **Reglas de derivación**.

### Tema 1: Regla de la suma, producto y cociente (demostradas) · Básico · 35 min

#### Problema de apertura
Necesitas la derivada de \(x^3 e^x\) y de \(e^{-2t}\cos(3t)\). ¿Por qué NO basta derivar cada factor por separado y multiplicar?

#### De dónde salen las reglas del producto y del cociente
La suma sale directo de la linealidad del límite: \((f + g)' = f' + g'\). Para el **producto** \(f(x)g(x)\), sumamos y restamos \(f(x+h)g(x)\) en el numerador del límite:

\[
\begin{aligned}
\frac{d}{dx}[f(x)g(x)] &= \lim_{h \to 0} \frac{f(x+h)g(x+h) - f(x+h)g(x) + f(x+h)g(x) - f(x)g(x)}{h} \\
&= \lim_{h \to 0} f(x+h)\frac{g(x+h)-g(x)}{h} + g(x)\lim_{h \to 0}\frac{f(x+h)-f(x)}{h} \\
&= \boxed{\,f(x)g'(x) + f'(x)g(x)\,}
\end{aligned}
\]

Si aplicamos la definición (o la regla del producto sobre \(f = q \cdot g\)) a \(q(x) = \frac{f(x)}{g(x)}\), resulta \(f' = q' g + q g'\), de donde despejamos \(q'\):

\[
\boxed{\,\frac{d}{dx}\left(\frac{f}{g}\right) = \frac{f' g - f g'}{g^2}\,}
\]

#### Procedimiento y ejemplo resuelto paso a paso (Regla de la suma, producto y cociente (demostradas))

- **Paso 1 — Identifica la estructura y verifica hipótesis:** Antes de operar en **Regla de la suma, producto y cociente (demostradas)**, identifica qué variable cambia, qué regla aplica y comprueba si existe alguna restricción de dominio (denominador nulo, raíz par, límite indeterminado o hipótesis de continuidad).
- **Paso 2 — Ejecuta la transformación algebraica/analítica en orden:** Aplica la definición o regla paso a paso sin omitir signos ni constantes de integración/límites.
- **Paso 3 — Verifica el resultado:** Comprueba dimensionalmente, evalúa en un punto sencillo o deriva/sustituye de vuelta para confirmar que el resultado satisface la condición inicial.

*Ejemplo ilustrativo:* Supón que debes aplicar **Regla de la suma, producto y cociente (demostradas)** a una función polinómica o exponencial típica como \(f(x)=x^2+3x\) (o su ecuación equivalente en el tema): planteas la expresión exacta, desarrollas el paso intermedio sin saltarte el término cruzado/regla de la cadena y evalúas el resultado final verificando su sentido numérico o geométrico.

### Tema 2: Regla de la cadena · Intermedio · 30 min

**Fundamento teórico:** Cuando compones dos procesos \(y = f(g(x))\), un cambio \(\Delta x\) provoca primero un cambio \(\Delta u \approx g'(x)\Delta x\) en la función interna, y este a su vez produce \(\Delta y \approx f'(u)\Delta u\). Al multiplicar ambas razones de cambio (\(\frac{dy}{dx} = \frac{dy}{du}\cdot\frac{du}{dx}\)) obtienes la **regla de la cadena**: derivar de afuera hacia adentro evaluando en lo de adentro.

#### Idea intuitiva
Si \(y = f(u)\) y \(u = g(x)\), al cambiar \(x\) en \(\Delta x\), \(u\) cambia en \(\Delta u \approx g'(x)\Delta x\), y por eso \(y\) cambia en \(\Delta y \approx f'(u)\Delta u \approx f'(g(x))g'(x)\Delta x\). Multiplicando ambas razones de cambio:

\[
\boxed{\,\frac{d}{dx}\bigl[f(g(x))\bigr] = f'(g(x)) \cdot g'(x)\,}
\]

#### Procedimiento y ejemplo resuelto paso a paso (Regla de la cadena)

- **Paso 1 — Identifica la estructura y verifica hipótesis:** Antes de operar en **Regla de la cadena**, identifica qué variable cambia, qué regla aplica y comprueba si existe alguna restricción de dominio (denominador nulo, raíz par, límite indeterminado o hipótesis de continuidad).
- **Paso 2 — Ejecuta la transformación algebraica/analítica en orden:** Aplica la definición o regla paso a paso sin omitir signos ni constantes de integración/límites.
- **Paso 3 — Verifica el resultado:** Comprueba dimensionalmente, evalúa en un punto sencillo o deriva/sustituye de vuelta para confirmar que el resultado satisface la condición inicial.

*Ejemplo ilustrativo:* Supón que debes aplicar **Regla de la cadena** a una función polinómica o exponencial típica como \(f(x)=x^2+3x\) (o su ecuación equivalente en el tema): planteas la expresión exacta, desarrollas el paso intermedio sin saltarte el término cruzado/regla de la cadena y evalúas el resultado final verificando su sentido numérico o geométrico.

### Tema 3: Derivadas de e^x y ln x deducidas · Intermedio · 30 min

**Fundamento teórico:** La función \(e^x\) es única porque su tasa de crecimiento instantánea iguala exactamente su valor actual: \(\frac{d}{dx}(e^x) = e^x\). Como \(\ln x\) es su función inversa (\(e^{\ln x} = x\)), al derivar ambos lados con la regla de la cadena resulta \(e^{\ln x}\cdot \frac{d}{dx}(\ln x) = 1 \implies \frac{d}{dx}(\ln x) = \frac{1}{x}\) para \(x>0\).

Para \(f(x) = e^x\):

\[
\frac{d}{dx}(e^x) = \lim_{h\to 0} \frac{e^{x+h} - e^x}{h} = e^x \lim_{h\to 0} \frac{e^h - 1}{h} = e^x \cdot 1 = \boxed{\,e^x\,}
\]

(Porque haciendo \(e^h - 1 = \frac{1}{n}\), \(h = \ln(1+1/n)\), luego \(\frac{e^h - 1}{h} = \frac{1}{\ln(1+1/n)^n} \to \frac{1}{\ln e} = 1\).)

Para \(y = \ln x\) (\(x > 0\)), sabemos que \(e^y = x\). Derivamos ambos lados respecto a \(x\) usando la regla de la cadena:

\[
e^y \frac{dy}{dx} = 1 \implies \frac{dy}{dx} = \frac{1}{e^y} = \boxed{\,\frac{1}{x}\,}
\]

#### Procedimiento y ejemplo resuelto paso a paso (Derivadas de e^x y ln x deducidas)

- **Paso 1 — Identifica la estructura y verifica hipótesis:** Antes de operar en **Derivadas de e^x y ln x deducidas**, identifica qué variable cambia, qué regla aplica y comprueba si existe alguna restricción de dominio (denominador nulo, raíz par, límite indeterminado o hipótesis de continuidad).
- **Paso 2 — Ejecuta la transformación algebraica/analítica en orden:** Aplica la definición o regla paso a paso sin omitir signos ni constantes de integración/límites.
- **Paso 3 — Verifica el resultado:** Comprueba dimensionalmente, evalúa en un punto sencillo o deriva/sustituye de vuelta para confirmar que el resultado satisface la condición inicial.

*Ejemplo ilustrativo:* Supón que debes aplicar **Derivadas de e^x y ln x deducidas** a una función polinómica o exponencial típica como \(f(x)=x^2+3x\) (o su ecuación equivalente en el tema): planteas la expresión exacta, desarrollas el paso intermedio sin saltarte el término cruzado/regla de la cadena y evalúas el resultado final verificando su sentido numérico o geométrico.

### Tema 4: Derivadas de seno y coseno deducidas · Intermedio · 30 min

Usando \(\operatorname{sen}(x+h) = \operatorname{sen} x \cos h + \cos x \operatorname{sen} h\) ([Matemáticas Base, módulo 9](/curso/matematicas-base/9)) y los límites notables del [Módulo 1](/curso/calculo/1):

\[
\begin{aligned}
\frac{d}{dx}(\operatorname{sen} x) &= \lim_{h\to 0} \frac{\operatorname{sen} x (\cos h - 1) + \cos x \operatorname{sen} h}{h} \\
&= \operatorname{sen} x \underbrace{\lim_{h\to 0}\frac{\cos h - 1}{h}}_{0} + \cos x \underbrace{\lim_{h\to 0}\frac{\operatorname{sen} h}{h}}_{1} = \boxed{\,\cos x\,}
\end{aligned}
\]

De forma análoga se obtiene \(\boxed{\,\frac{d}{dx}(\cos x) = -\operatorname{sen} x\,}\).

#### Ejemplo resuelto 4.1: Tensión en un inductor con corriente senoidal
Si \(i(t) = 2\operatorname{sen}(100\pi t)\,\text{A}\) circula por un inductor de \(L = 0.05\,\text{H}\), calcula \(v_L(t) = L\frac{di}{dt}\).

**Solución paso a paso:** Por regla de la cadena, \(\frac{di}{dt} = 2\cos(100\pi t) \cdot (100\pi) = 200\pi\cos(100\pi t)\). Luego \(v_L(t) = 0.05 \cdot 200\pi \cos(100\pi t) = \mathbf{10\pi \cos(100\pi t)\,\text{V}}\).

### Tema 5: Derivación implícita y derivadas de orden superior · Intermedio · 25 min

**Fundamento teórico:** Muchas curvas (como \(x^2+y^2=25\)) vinculan \(x\) e \(y\) sin que puedas despejar \(y\) como una sola función explícita. En derivación implícita asumes localmente que \(y = y(x)\), derivas toda la ecuación respecto a \(x\) aplicando regla de la cadena a cada término con \(y\) (generando un factor \(y'\)) y luego despejas \(y'\). Para \(y''\), derivas \(y'\) de nuevo y sustituyes el \(y'\) ya hallado.

Cuando \(x\) e \(y\) están ligadas sin despejar (p. ej. \(x^2 + y^2 = 25\)), derivamos término a término respecto a \(x\) recordando que \(y\) es función de \(x\) (regla de la cadena): \(2x + 2y\frac{dy}{dx} = 0 \implies \frac{dy}{dx} = -\frac{x}{y}\). La **segunda derivada** \(f''(x) = \frac{d^2 f}{dx^2}\) es simplemente la derivada de \(f'(x)\).

#### Procedimiento y ejemplo resuelto paso a paso (Derivación implícita y derivadas de orden superior)

- **Paso 1 — Identifica la estructura y verifica hipótesis:** Antes de operar en **Derivación implícita y derivadas de orden superior**, identifica qué variable cambia, qué regla aplica y comprueba si existe alguna restricción de dominio (denominador nulo, raíz par, límite indeterminado o hipótesis de continuidad).
- **Paso 2 — Ejecuta la transformación algebraica/analítica en orden:** Aplica la definición o regla paso a paso sin omitir signos ni constantes de integración/límites.
- **Paso 3 — Verifica el resultado:** Comprueba dimensionalmente, evalúa en un punto sencillo o deriva/sustituye de vuelta para confirmar que el resultado satisface la condición inicial.

*Ejemplo ilustrativo:* Supón que debes aplicar **Derivación implícita y derivadas de orden superior** a una función polinómica o exponencial típica como \(f(x)=x^2+3x\) (o su ecuación equivalente en el tema): planteas la expresión exacta, desarrollas el paso intermedio sin saltarte el término cruzado/regla de la cadena y evalúas el resultado final verificando su sentido numérico o geométrico.

### Tema 6: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

Deriva \(y = x^3 e^x\).

<details>
<summary>Ver solución paso a paso</summary>

\[y' = 3x^2 e^x + x^3 e^x = \mathbf{x^2(3 + x)e^x}\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Deriva \(f(t) = \dfrac{t^2 + 1}{t - 2}\).

<details>
<summary>Ver solución paso a paso</summary>

\[f'(t) = \frac{2t(t-2) - (t^2+1)(1)}{(t-2)^2} = \mathbf{\frac{t^2 - 4t - 1}{(t-2)^2}}\]

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

Deriva \(g(t) = e^{-5t}\cos(2t)\).

<details>
<summary>Ver solución paso a paso</summary>

\[g'(t) = -5e^{-5t}\cos(2t) + e^{-5t}(-2\operatorname{sen}(2t)) = \mathbf{-e^{-5t}\bigl(5\cos 2t + 2\operatorname{sen} 2t\bigr)}\]

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

Deriva \(y = \ln(x^2 + 4x + 5)\).

<details>
<summary>Ver solución paso a paso</summary>

\[y' = \mathbf{\frac{2x + 4}{x^2 + 4x + 5}}\]

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

Usa la regla del cociente sobre \(\tan x = \dfrac{\operatorname{sen} x}{\cos x}\) para demostrar su derivada.

<details>
<summary>Ver solución paso a paso</summary>

\[(\tan x)' = \frac{\cos x\cos x - \operatorname{sen} x(-\operatorname{sen} x)}{\cos^2 x} = \frac{\cos^2 x + \operatorname{sen}^2 x}{\cos^2 x} = \frac{1}{\cos^2 x} = \mathbf{\sec^2 x}\]

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

Halla \(\dfrac{dy}{dx}\) en \(x^2 y + y^3 = 10\) en el punto \((1, 2)\).

<details>
<summary>Ver solución paso a paso</summary>

Derivando respecto a \(x\): \(2xy + x^2 y' + 3y^2 y' = 0\). En \((1, 2)\): \(4 + y' + 12y' = 0 \implies 13y' = -4 \implies \mathbf{y' = -\frac{4}{13}}\).

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

Para \(y(t) = e^{-2t}\operatorname{sen}(3t)\), calcula \(y'(t)\) y \(y''(t)\) y verifica que cumple \(y'' + 4y' + 13y = 0\).

<details>
<summary>Ver solución paso a paso</summary>

\[\begin{aligned} y' &= e^{-2t}(3\cos 3t - 2\operatorname{sen} 3t) \\ y'' &= e^{-2t}(-5\operatorname{sen} 3t - 12\cos 3t) \\ y'' + 4y' + 13y &= e^{-2t}[(-5 - 8 + 13)\operatorname{sen} 3t + (-12 + 12)\cos 3t] = \mathbf{0} \end{aligned}\]

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

Usa \(a^x = e^{x\ln a}\) para deducir \(\dfrac{d}{dx}(a^x)\).

<details>
<summary>Ver solución paso a paso</summary>

\[\frac{d}{dx}(e^{x\ln a}) = e^{x\ln a}\cdot \ln a = \mathbf{a^x \ln a}\]

</details>

#### Práctica guiada (predice antes de desplegar)
Predice \((x\cdot x)'\) comparando \(1\cdot 1 = 1\) frente al resultado real \((x^2)' = 2x\).

<details>
<summary>Comprobar predicción</summary>

La derivada de un producto es \(f'g + fg'\), nunca \(f'g'\).

</details>

#### Detecta el error
Un alumno derivó \(\operatorname{sen}(5t)\) como \(\cos(5t)\), olvidando multiplicar por \(5\). Señala qué regla omitió (regla de la cadena).

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 2](/curso/calculo/2).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 4](/curso/calculo/4).

## Resumen de fórmulas

| Fórmula | Significado | Dónde se dedujo |
|---|---|---|
| \((fg)' = f'g + fg'\) | Regla del producto | Tema 1 |
| \((f(g(x)))' = f'(g(x))g'(x)\) | Regla de la cadena | Tema 2 |
| \((e^x)' = e^x,\; (\ln x)' = 1/x,\; (\operatorname{sen} x)' = \cos x\) | Derivadas trascendentes | Temas 3–4 |

## Bibliografía
- Stewart, J. *Cálculo de una variable*, Cengage, Cap. 3.

#### Procedimiento y ejemplo resuelto paso a paso (Ejercicios propuestos)

- **Paso 1 — Identifica la estructura y verifica hipótesis:** Antes de operar en **Ejercicios propuestos**, identifica qué variable cambia, qué regla aplica y comprueba si existe alguna restricción de dominio (denominador nulo, raíz par, límite indeterminado o hipótesis de continuidad).
- **Paso 2 — Ejecuta la transformación algebraica/analítica en orden:** Aplica la definición o regla paso a paso sin omitir signos ni constantes de integración/límites.
- **Paso 3 — Verifica el resultado:** Comprueba dimensionalmente, evalúa en un punto sencillo o deriva/sustituye de vuelta para confirmar que el resultado satisface la condición inicial.

*Ejemplo ilustrativo:* Supón que debes aplicar **Ejercicios propuestos** a una función polinómica o exponencial típica como \(f(x)=x^2+3x\) (o su ecuación equivalente en el tema): planteas la expresión exacta, desarrollas el paso intermedio sin saltarte el término cruzado/regla de la cadena y evalúas el resultado final verificando su sentido numérico o geométrico.

