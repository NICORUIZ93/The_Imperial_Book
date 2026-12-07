# Módulo 13: Ecuaciones diferenciales lineales de segundo orden

**Vienes de:** [Cálculo, módulo 12](/curso/calculo/12) — ya resuelves EDO de primer orden.
**Necesitas:** Fórmula cuadrática y raíces complejas ([Matemáticas Base, módulo 5](/curso/matematicas-base/5)) y Euler ([Módulo 10](/curso/calculo/10)).
**Al terminar podrás:**
- Deducir la ecuación característica de \(a y'' + b y' + c y = 0\) proponiendo \(y = e^{rt}\).
- Resolver los tres casos (sobreamortiguado, crítico y subamortiguado usando Euler).
- Resolver EDO no homogéneas por coeficientes indeterminados.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
El cálculo unifica dos preguntas geométricas y físicas: cómo medir la **tasa de cambio instantánea** (derivada: pendiente de la tangente) y cómo reconstruir la **acumulación total** a partir de tasas variables (integral: área neta), conectadas por el Teorema Fundamental del Cálculo y extendidas a ecuaciones diferenciales. En este módulo aplicas exactamente ese principio al trabajar con **Ecuaciones diferenciales lineales de segundo orden**.

### Tema 1: Ecuación homogénea y de dónde sale la ecuación característica · Básico · 30 min

**Fundamento teórico:** En una EDO lineal homogénea de coeficientes constantes \(ay'' + by' + cy = 0\), buscamos una función cuya forma no cambie al derivarse: la exponencial \(y = e^{rx}\). Al sustituir \(y' = re^{rx}\) y \(y'' = r^2 e^{rx}\) y factorizar \(e^{rx} \neq 0\), el problema diferencial se reduce al polinomio algebraico \(ar^2 + br + c = 0\) (ecuación característica).

#### Problema de apertura
Al cerrar una malla RLC obtienes \(y'' + 2y' + 5y = 0\). ¿Cómo sabes antes de resolverla si oscilará o decaerá sin oscilar?

Considera \(a y'' + b y' + c y = 0\) con coeficientes constantes. Como buscamos una función cuyas derivadas sean múltiplos de ella misma, proponemos \(y(t) = e^{rt}\). Como \(y' = r e^{rt}\) y \(y'' = r^2 e^{rt}\), al sustituir:

\[
\begin{aligned}
a(r^2 e^{rt}) + b(r e^{rt}) + c e^{rt} &= 0 \\
e^{rt}\bigl(a r^2 + b r + c\bigr) &= 0
\end{aligned}
\]

Como \(e^{rt} \neq 0\) siempre, la exponencial se cancela y queda la **ecuación característica**:

\[
\boxed{\,a r^2 + b r + c = 0\,}
\]

#### Procedimiento y ejemplo resuelto paso a paso (Ecuación homogénea y de dónde sale la ecuación característica)

- **Paso 1 — Identifica la estructura y verifica hipótesis:** Antes de operar en **Ecuación homogénea y de dónde sale la ecuación característica**, identifica qué variable cambia, qué regla aplica y comprueba si existe alguna restricción de dominio (denominador nulo, raíz par, límite indeterminado o hipótesis de continuidad).
- **Paso 2 — Ejecuta la transformación algebraica/analítica en orden:** Aplica la definición o regla paso a paso sin omitir signos ni constantes de integración/límites.
- **Paso 3 — Verifica el resultado:** Comprueba dimensionalmente, evalúa en un punto sencillo o deriva/sustituye de vuelta para confirmar que el resultado satisface la condición inicial.

*Ejemplo ilustrativo:* Supón que debes aplicar **Ecuación homogénea y de dónde sale la ecuación característica** a una función polinómica o exponencial típica como \(f(x)=x^2+3x\) (o su ecuación equivalente en el tema): planteas la expresión exacta, desarrollas el paso intermedio sin saltarte el término cruzado/regla de la cadena y evalúas el resultado final verificando su sentido numérico o geométrico.

### Tema 2: Tres casos: raíces reales distintas, repetidas y complejas · Intermedio · 40 min

**Fundamento teórico:** Las dos raíces de \(ar^2+br+c=0\) determinan la física completa del sistema: raíces reales distintas producen decaimiento exponencial puro (sobreamortiguado); raíz doble \(r\) requiere multiplicar por \(x\) (\(e^{rx}, x e^{rx}\)) para mantener independencia lineal (críticamente amortiguado); raíces complejas \(\alpha \pm j\beta\) generan oscilaciones amortiguadas \(e^{\alpha x}(C_1\cos\beta x + C_2\sin\beta x)\).

1. **Dos raíces reales distintas (\(r_1 \neq r_2\)) — Sobreamortiguado:**
\[y(t) = C_1 e^{r_1 t} + C_2 e^{r_2 t}\]

2. **Raíz real repetida (\(r_1 = r_2 = r\)) — Críticamente amortiguado:**
La segunda solución independiente aparece multiplicada por \(t\):
\[y(t) = (C_1 + C_2 t)e^{rt}\]

3. **Raíces complejas conjugadas (\(r = \sigma \pm j\omega\)) — Subamortiguado:**
Al sustituir \(e^{(\sigma \pm j\omega)t} = e^{\sigma t} e^{\pm j\omega t}\) y aplicar la **fórmula de Euler** ([Módulo 10](/curso/calculo/10)), las combinaciones reales producen:

\[
\boxed{\,y(t) = e^{\sigma t}\bigl(A\cos\omega t + B\operatorname{sen}\omega t\bigr)\,}
\]

![Tres casos de la EDO de 2.º orden](/content/figures/calculo/m13-edo-segundo-orden.svg)

#### Procedimiento y ejemplo resuelto paso a paso (Tres casos: raíces reales distintas, repetidas y complejas)

- **Paso 1 — Identifica la estructura y verifica hipótesis:** Antes de operar en **Tres casos: raíces reales distintas, repetidas y complejas**, identifica qué variable cambia, qué regla aplica y comprueba si existe alguna restricción de dominio (denominador nulo, raíz par, límite indeterminado o hipótesis de continuidad).
- **Paso 2 — Ejecuta la transformación algebraica/analítica en orden:** Aplica la definición o regla paso a paso sin omitir signos ni constantes de integración/límites.
- **Paso 3 — Verifica el resultado:** Comprueba dimensionalmente, evalúa en un punto sencillo o deriva/sustituye de vuelta para confirmar que el resultado satisface la condición inicial.

*Ejemplo ilustrativo:* Supón que debes aplicar **Tres casos: raíces reales distintas, repetidas y complejas** a una función polinómica o exponencial típica como \(f(x)=x^2+3x\) (o su ecuación equivalente en el tema): planteas la expresión exacta, desarrollas el paso intermedio sin saltarte el término cruzado/regla de la cadena y evalúas el resultado final verificando su sentido numérico o geométrico.

### Tema 3: Ecuación no homogénea: coeficientes indeterminados · Intermedio · 30 min

**Fundamento teórico:** Por linealidad, la solución general de \(ay'' + by' + cy = g(x)\) es la suma \(y = y_h + y_p\), donde \(y_h\) describe la respuesta natural sin entrada y \(y_p\) es cualquier solución particular forzada por \(g(x)\). Si la entrada \(g(x)\) coincide con un modo ya presente en \(y_h\) (resonancia), debes multiplicar la propuesta de \(y_p\) por \(x\) (o \(x^2\)) hasta romper la duplicación.

La solución total de \(a y'' + b y' + c y = g(t)\) es \(y(t) = y_h(t) + y_p(t)\), donde \(y_h\) resuelve la homogénea y \(y_p\) es una solución particular con la forma de \(g(t)\) (constante si \(g\) es constante, exponencial si \(g\) es exponencial, etc.). **Ojo:** las condiciones iniciales \(y(0), y'(0)\) se aplican al final, sobre \(y_h + y_p\) completa.

#### Procedimiento y ejemplo resuelto paso a paso (Ecuación no homogénea: coeficientes indeterminados)

- **Paso 1 — Identifica la estructura y verifica hipótesis:** Antes de operar en **Ecuación no homogénea: coeficientes indeterminados**, identifica qué variable cambia, qué regla aplica y comprueba si existe alguna restricción de dominio (denominador nulo, raíz par, límite indeterminado o hipótesis de continuidad).
- **Paso 2 — Ejecuta la transformación algebraica/analítica en orden:** Aplica la definición o regla paso a paso sin omitir signos ni constantes de integración/límites.
- **Paso 3 — Verifica el resultado:** Comprueba dimensionalmente, evalúa en un punto sencillo o deriva/sustituye de vuelta para confirmar que el resultado satisface la condición inicial.

*Ejemplo ilustrativo:* Supón que debes aplicar **Ecuación no homogénea: coeficientes indeterminados** a una función polinómica o exponencial típica como \(f(x)=x^2+3x\) (o su ecuación equivalente en el tema): planteas la expresión exacta, desarrollas el paso intermedio sin saltarte el término cruzado/regla de la cadena y evalúas el resultado final verificando su sentido numérico o geométrico.

### Tema 4: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

Resuelve \(y'' + 5y' + 6y = 0\) con \(y(0) = 2,\; y'(0) = -5\).

<details>
<summary>Ver solución paso a paso</summary>

\(r^2 + 5r + 6 = (r+2)(r+3) = 0 \implies y(t) = C_1 e^{-2t} + C_2 e^{-3t}\).
\(C_1 + C_2 = 2\), \(-2C_1 - 3C_2 = -5 \implies C_1 = 1,\; C_2 = 1\). **Respuesta:** \(\mathbf{y(t) = e^{-2t} + e^{-3t}}\).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Resuelve \(y'' + 4y' + 4y = 0\) con \(y(0) = 3,\; y'(0) = -2\).

<details>
<summary>Ver solución paso a paso</summary>

\((r+2)^2 = 0 \implies y(t) = (C_1 + C_2 t)e^{-2t}\).
\(y(0) = C_1 = 3\); \(y'(0) = C_2 - 2C_1 = -2 \implies C_2 = 4\). **Respuesta:** \(\mathbf{y(t) = (3 + 4t)e^{-2t}}\).

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

Resuelve \(y'' + 2y' + 5y = 0\) con \(y(0) = 1,\; y'(0) = 3\).

<details>
<summary>Ver solución paso a paso</summary>

\(r^2 + 2r + 5 = 0 \implies r = -1 \pm j2\). \(y(t) = e^{-t}(A\cos 2t + B\operatorname{sen} 2t)\).
\(A = 1\), \(y'(0) = -A + 2B = 3 \implies B = 2\). **Respuesta:** \(\mathbf{y(t) = e^{-t}(\cos 2t + 2\operatorname{sen} 2t)}\).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

Resuelve \(y'' + 3y' + 2y = 10\) con \(y(0) = 0,\; y'(0) = 0\).

<details>
<summary>Ver solución paso a paso</summary>

\(y_p = 5\) (constante). \(y(t) = C_1 e^{-t} + C_2 e^{-2t} + 5\).\nDe \(y(0)=0, y'(0)=0\): \(C_1 + C_2 = -5\) y \(-C_1 - 2C_2 = 0 \implies C_1 = -10,\; C_2 = 5\).
**Respuesta:** \(\mathbf{y(t) = 5 - 10e^{-t} + 5e^{-2t}}\).

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

Un sistema mecánico cumple \(2\ddot{x} + 8\dot{x} + 26x = 0\) con \(x(0)=0,\; \dot{x}(0)=6\). Halla \(x(t)\).

<details>
<summary>Ver solución paso a paso</summary>

Dividiendo entre 2: \(r^2 + 4r + 13 = 0 \implies r = -2 \pm j3\). \(x(t) = e^{-2t}(A\cos 3t + B\operatorname{sen} 3t)\). Con \(x(0)=0 \implies A=0\); \(\dot{x}(0) = 3B = 6 \implies B=2\). **Respuesta:** \(\mathbf{x(t) = 2e^{-2t}\operatorname{sen} 3t}\).

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

Halla la solución particular de \(y'' + 4y' + 3y = 6e^{-t}\).

<details>
<summary>Ver solución paso a paso</summary>

Como \(-1\) ya es raíz característica, proponemos \(y_p = A t e^{-t}\). Sustituyendo: \(A(-2e^{-t} + te^{-t}) + 4A(e^{-t} - te^{-t}) + 3Ate^{-t} = 2Ae^{-t} = 6e^{-t} \implies A = 3\). **Respuesta:** \(\mathbf{y_p(t) = 3t e^{-t}}\).

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

Resuelve \(y'' + 2y' + 10y = 20\) con \(y(0) = 0,\; y'(0) = 0\).

<details>
<summary>Ver solución paso a paso</summary>

\(y_p = 2\). Raíces \(r = -1 \pm j3\). \(y(t) = 2 + e^{-t}(A\cos 3t + B\operatorname{sen} 3t)\).
\(y(0) = 2 + A = 0 \implies A = -2\); \(y'(0) = -A + 3B = 0 \implies B = -2/3\).
**Respuesta:** \(\mathbf{y(t) = 2 - e^{-t}\left(2\cos 3t + \frac{2}{3}\operatorname{sen} 3t\right)}\).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

En \(y'' + b y' + 16 y = 0\), ¿qué valor de \(b > 0\) produce amortiguamiento crítico?

<details>
<summary>Ver solución paso a paso</summary>

\(\Delta = b^2 - 4(1)(16) = 0 \implies b^2 = 64 \implies \mathbf{b = 8}\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice si \(r^2 + 2r + 5 = 0\) tiene raíces reales o complejas.

<details>
<summary>Comprobar predicción</summary>

\(\Delta = 4 - 20 < 0 \implies\) complejas conjugadas (oscila).

</details>

#### Detecta el error
Un alumno escribió la solución de \(y'' + 4y' + 4y = 0\) como \(C_1 e^{-2t} + C_2 e^{-2t}\). Explica por qué falta el factor \(t\) en \(C_2 t e^{-2t}\).

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 12](/curso/calculo/12).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 14](/curso/calculo/14).

## Resumen de fórmulas

| Caso de \(ar^2 + br + c = 0\) | Forma de \(y_h(t)\) | Dónde se dedujo |
|---|---|---|
| Raíces reales \(r_1 \neq r_2\) | \(C_1 e^{r_1 t} + C_2 e^{r_2 t}\) | Tema 2 |
| Raíz doble \(r\) | \((C_1 + C_2 t)e^{rt}\) | Tema 2 |
| Complejas \(\sigma \pm j\omega\) | \(e^{\sigma t}(A\cos\omega t + B\operatorname{sen}\omega t)\) | Tema 2 |

## Bibliografía
- Zill, D. *Ecuaciones diferenciales*, Cengage, Cap. 4.

#### Procedimiento y ejemplo resuelto paso a paso (Ejercicios propuestos)

- **Paso 1 — Identifica la estructura y verifica hipótesis:** Antes de operar en **Ejercicios propuestos**, identifica qué variable cambia, qué regla aplica y comprueba si existe alguna restricción de dominio (denominador nulo, raíz par, límite indeterminado o hipótesis de continuidad).
- **Paso 2 — Ejecuta la transformación algebraica/analítica en orden:** Aplica la definición o regla paso a paso sin omitir signos ni constantes de integración/límites.
- **Paso 3 — Verifica el resultado:** Comprueba dimensionalmente, evalúa en un punto sencillo o deriva/sustituye de vuelta para confirmar que el resultado satisface la condición inicial.

*Ejemplo ilustrativo:* Supón que debes aplicar **Ejercicios propuestos** a una función polinómica o exponencial típica como \(f(x)=x^2+3x\) (o su ecuación equivalente en el tema): planteas la expresión exacta, desarrollas el paso intermedio sin saltarte el término cruzado/regla de la cadena y evalúas el resultado final verificando su sentido numérico o geométrico.

