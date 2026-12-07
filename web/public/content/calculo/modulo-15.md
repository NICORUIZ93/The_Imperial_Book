# Módulo 15: Taller integrador de Cálculo para Ingeniería

**Vienes de:** [Cálculo, módulo 14](/curso/calculo/14) — completaste todo el Cálculo diferencial, integral y de EDO.
**Necesitas:** Módulos 0 al 14 de Cálculo.
**Al terminar podrás:**
- Resolver con agilidad problemas de examen de límites, derivación, optimización, integración y EDO.
- Pasar directamente a [Circuitos y Electrónica, módulo 0](/curso/circuitos-electronica/0).

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
El cálculo unifica dos preguntas geométricas y físicas: cómo medir la **tasa de cambio instantánea** (derivada: pendiente de la tangente) y cómo reconstruir la **acumulación total** a partir de tasas variables (integral: área neta), conectadas por el Teorema Fundamental del Cálculo y extendidas a ecuaciones diferenciales. En este módulo aplicas exactamente ese principio al trabajar con **Taller integrador de Cálculo para Ingeniería**.

### Tema 1: Problemas combinados de límites y derivadas · Aplicación · 45 min

**Fundamento teórico:** En problemas integradores de análisis de curvas y optimización, primero determinas el dominio y asíntotas (límites), luego hallas puntos críticos donde \(f'(x)=0\) o no existe, y clasificas máximos, mínimos y concavidad mediante \(f'(x)\) y \(f''(x)\).

#### Problema de apertura
Integra todo lo aprendido en Cálculo en problemas combinados de nivel parcial antes de entrar a Circuitos.

#### Ejercicio 1 (Examen · Límites)

Calcula \(\lim_{x \to 0} \dfrac{\operatorname{sen}(6x)}{\tan(2x)}\).

<details>
<summary>Ver solución paso a paso</summary>

\(\lim_{x\to 0}\frac{\operatorname{sen}(6x)}{6x}\cdot\frac{2x}{\operatorname{sen}(2x)}\cdot 3\cos(2x) = \mathbf{3}\).

</details>

#### Ejercicio 2 (Examen · L'Hôpital)

Calcula \(\lim_{x \to 0} \dfrac{e^{3x} - 1 - 3x}{x^2}\).

<details>
<summary>Ver solución paso a paso</summary>

L'Hôpital dos veces: \(\lim_{x\to 0}\frac{3e^{3x}-3}{2x} = \lim_{x\to 0}\frac{9e^{3x}}{2} = \mathbf{\frac{9}{2}}\).

</details>

#### Ejercicio 3 (Examen · Optimización)

Para \(P(R) = \dfrac{100 R}{(R + 4)^2}\), halla el valor de \(R\) que maximiza \(P\) y su valor máximo.

<details>
<summary>Ver solución paso a paso</summary>

\(P'(R) = 0 \implies R = \mathbf{4\,\Omega}\), \(P_{\max} = \frac{400}{64} = \mathbf{6.25\,\text{W}}\).

</details>

#### Ejercicio 4 (Examen · Linealización)

Linealiza \(f(x, u) = \operatorname{sen}(x) + u^2\) alrededor de \((0, 1)\).

<details>
<summary>Ver solución paso a paso</summary>

\(f(0,1)=1,\; f_x(0,1)=\cos 0 = 1,\; f_u(0,1)=2(1)=2 \implies \mathbf{f(x, u) \approx 1 + x + 2(u - 1)}\).

</details>

#### Procedimiento y ejemplo resuelto paso a paso (Problemas combinados de límites y derivadas)

- **Paso 1 — Identifica la estructura y verifica hipótesis:** Antes de operar en **Problemas combinados de límites y derivadas**, identifica qué variable cambia, qué regla aplica y comprueba si existe alguna restricción de dominio (denominador nulo, raíz par, límite indeterminado o hipótesis de continuidad).
- **Paso 2 — Ejecuta la transformación algebraica/analítica en orden:** Aplica la definición o regla paso a paso sin omitir signos ni constantes de integración/límites.
- **Paso 3 — Verifica el resultado:** Comprueba dimensionalmente, evalúa en un punto sencillo o deriva/sustituye de vuelta para confirmar que el resultado satisface la condición inicial.

*Ejemplo ilustrativo:* Supón que debes aplicar **Problemas combinados de límites y derivadas** a una función polinómica o exponencial típica como \(f(x)=x^2+3x\) (o su ecuación equivalente en el tema): planteas la expresión exacta, desarrollas el paso intermedio sin saltarte el término cruzado/regla de la cadena y evalúas el resultado final verificando su sentido numérico o geométrico.

### Tema 2: Problemas combinados de integración · Aplicación · 45 min

**Fundamento teórico:** Antes de elegir una técnica de integración, clasifica la estructura del integrando: ¿simplificación algebraica directa?, ¿derivada interna visible (sustitución)?, ¿producto de funciones de familias distintas (partes)?, ¿radical cuadrático (sustitución trigonométrica)? o ¿función racional propia (fracciones parciales)?

#### Ejercicio 5 (Examen · Por partes)

Calcula \(\int_0^\infty t e^{-4t}\,dt\).

<details>
<summary>Ver solución paso a paso</summary>

Por la fórmula deducida en el Módulo 9 (con \(s = 4\)): \(\frac{1}{4^2} = \mathbf{\frac{1}{16}}\).

</details>

#### Ejercicio 6 (Examen · Fracciones parciales)

Calcula \(\int \dfrac{4s + 10}{(s + 1)(s + 3)}\,ds\).

<details>
<summary>Ver solución paso a paso</summary>

Por cubrimiento: \(A = \frac{6}{2} = 3\), \(B = \frac{-2}{-2} = 1\). **Respuesta:** \(\mathbf{3\ln\lvert s+1\rvert + \ln\lvert s+3\rvert + C}\).

</details>

#### Ejercicio 7 (Examen · Valor RMS)

Una onda de periodo \(T = 4\,\text{ms}\) vale \(12\,\text{V}\) durante \(1\,\text{ms}\) y \(0\,\text{V}\) el resto. Halla \(V_{\text{rms}}\).

<details>
<summary>Ver solución paso a paso</summary>

\(V_{\text{rms}} = \sqrt{\frac{1}{4}\int_0^1 12^2\,dt} = \sqrt{\frac{144}{4}} = \mathbf{6\,\text{V}}\).

</details>

#### Ejercicio 8 (Examen · Series)

Usa la serie de \(e^x\) para verificar los tres primeros términos de \(e^{-0.2}\).

<details>
<summary>Ver solución paso a paso</summary>

\(1 - 0.2 + \frac{0.04}{2} = \mathbf{0.82}\) (valor real \(0.8187\)).

</details>

#### Procedimiento y ejemplo resuelto paso a paso (Problemas combinados de integración)

- **Paso 1 — Identifica la estructura y verifica hipótesis:** Antes de operar en **Problemas combinados de integración**, identifica qué variable cambia, qué regla aplica y comprueba si existe alguna restricción de dominio (denominador nulo, raíz par, límite indeterminado o hipótesis de continuidad).
- **Paso 2 — Ejecuta la transformación algebraica/analítica en orden:** Aplica la definición o regla paso a paso sin omitir signos ni constantes de integración/límites.
- **Paso 3 — Verifica el resultado:** Comprueba dimensionalmente, evalúa en un punto sencillo o deriva/sustituye de vuelta para confirmar que el resultado satisface la condición inicial.

*Ejemplo ilustrativo:* Supón que debes aplicar **Problemas combinados de integración** a una función polinómica o exponencial típica como \(f(x)=x^2+3x\) (o su ecuación equivalente en el tema): planteas la expresión exacta, desarrollas el paso intermedio sin saltarte el término cruzado/regla de la cadena y evalúas el resultado final verificando su sentido numérico o geométrico.

### Tema 3: Problemas combinados de ecuaciones diferenciales · Aplicación · 45 min

**Fundamento teórico:** Al modelar sistemas físicos con EDO de 1.º y 2.º orden, recuerda separar tres etapas limpias: (1) plantear la ecuación según la ley física, (2) hallar la solución general \(y_h + y_p\) y (3) imponer las condiciones iniciales al final sobre la solución completa (nunca solo sobre \(y_h\)).

#### Ejercicio 9 (Examen · EDO 1.er orden)

Resuelve \(y' + 2y = 6e^{-t}\) con \(y(0) = 0\).

<details>
<summary>Ver solución paso a paso</summary>

\(\mu = e^{2t}\): \((e^{2t}y)' = 6e^t \implies e^{2t}y = 6e^t + C\). Con \(y(0)=0\), \(C=-6\): \(\mathbf{y(t) = 6(e^{-t} - e^{-2t})}\).

</details>

#### Ejercicio 10 (Examen · EDO 1.er orden)

Un circuito cumple \(0.2 v' + v = 15\) con \(v(0) = 5\). Halla \(v(t)\).

<details>
<summary>Ver solución paso a paso</summary>

\(v(\infty)=15,\; \tau = 0.2 \implies \mathbf{v(t) = 15 - 10e^{-5t}}\).

</details>

#### Ejercicio 11 (Examen · EDO 2.º orden)

Resuelve \(y'' + 4y' + 13y = 26\) con \(y(0) = 0,\; y'(0) = 0\).

<details>
<summary>Ver solución paso a paso</summary>

\(y_p = 2\); raíces \(-2 \pm j3\). \(y(t) = 2 + e^{-2t}(A\cos 3t + B\operatorname{sen} 3t)\).
\(A = -2\); \(y'(0) = -2A + 3B = 0 \implies B = -4/3\).
**Respuesta:** \(\mathbf{y(t) = 2 - e^{-2t}(2\cos 3t + \frac{4}{3}\operatorname{sen} 3t)}\).

</details>

#### Ejercicio 12 (Examen · Sistemas)

Halla los autovalores del sistema asociado a \(\ddot{y} + 7\dot{y} + 10y = u\).

<details>
<summary>Ver solución paso a paso</summary>

\(r^2 + 7r + 10 = (r+2)(r+5) = 0 \implies \mathbf{\lambda_1 = -2,\; \lambda_2 = -5}\).

</details>

#### Procedimiento y ejemplo resuelto paso a paso (Problemas combinados de ecuaciones diferenciales)

- **Paso 1 — Identifica la estructura y verifica hipótesis:** Antes de operar en **Problemas combinados de ecuaciones diferenciales**, identifica qué variable cambia, qué regla aplica y comprueba si existe alguna restricción de dominio (denominador nulo, raíz par, límite indeterminado o hipótesis de continuidad).
- **Paso 2 — Ejecuta la transformación algebraica/analítica en orden:** Aplica la definición o regla paso a paso sin omitir signos ni constantes de integración/límites.
- **Paso 3 — Verifica el resultado:** Comprueba dimensionalmente, evalúa en un punto sencillo o deriva/sustituye de vuelta para confirmar que el resultado satisface la condición inicial.

*Ejemplo ilustrativo:* Supón que debes aplicar **Problemas combinados de ecuaciones diferenciales** a una función polinómica o exponencial típica como \(f(x)=x^2+3x\) (o su ecuación equivalente en el tema): planteas la expresión exacta, desarrollas el paso intermedio sin saltarte el término cruzado/regla de la cadena y evalúas el resultado final verificando su sentido numérico o geométrico.

### Tema 4: Simulacro de examen con solución · Aplicación · 60 min

#### Ejercicio 13 (Simulacro · Punto 1)

Calcula \(\lim_{x\to 0} \dfrac{1 - \cos x}{x\operatorname{sen} x}\).

<details>
<summary>Ver solución paso a paso</summary>

Multiplicando por \(1+\cos x\): \(\lim_{x\to 0}\frac{\operatorname{sen}^2 x}{x\operatorname{sen} x(1+\cos x)} = \lim_{x\to 0}\frac{\operatorname{sen} x}{x}\cdot\frac{1}{1+\cos x} = \mathbf{\frac{1}{2}}\).

</details>

#### Ejercicio 14 (Simulacro · Punto 2)

Halla \(y'\) en \(x^2 + xy + y^2 = 7\) en \((1, 2)\).

<details>
<summary>Ver solución paso a paso</summary>

\(2x + y + xy' + 2yy' = 0 \implies 2 + 2 + y' + 4y' = 0 \implies \mathbf{y' = -\frac{4}{5}}\).

</details>

#### Ejercicio 15 (Simulacro · Punto 3)

Calcula el área encerrada entre \(y = 4 - x^2\) e \(y = x + 2\).

<details>
<summary>Ver solución paso a paso</summary>

Cortes: \(4-x^2 = x+2 \implies x^2+x-2=0 \implies x=-2, 1\). \(A = \int_{-2}^1 (2 - x - x^2)\,dx = \mathbf{\frac{9}{2}}\).

</details>

#### Ejercicio 16 (Simulacro · Punto 4)

Resuelve \(y'' + 6y' + 9y = 0\) con \(y(0) = 1,\; y'(0) = 2\).

<details>
<summary>Ver solución paso a paso</summary>

\((r+3)^2 = 0 \implies y(t) = (1 + C_2 t)e^{-3t}\). \(y'(0) = C_2 - 3 = 2 \implies C_2 = 5\). **Respuesta:** \(\mathbf{y(t) = (1 + 5t)e^{-3t}}\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice el orden de técnicas al ver una integral racional impropia.

<details>
<summary>Comprobar predicción</summary>

Fracciones parciales + límite cuando \(b \to \infty\).

</details>

#### Detecta el error
Revisa en los problemas siguientes dónde suelen perderse signos en L'Hôpital, RMS y condiciones iniciales de EDO.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 14](/curso/calculo/14).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
Continúa ahora con [Circuitos y Electrónica, módulo 0](/curso/circuitos-electronica/0).

## Resumen de fórmulas
Continúa con el siguiente curso: [Circuitos y Electrónica, módulo 0: Magnitudes eléctricas](/curso/circuitos-electronica/0).

## Bibliografía
- Stewart, J. *Cálculo de una variable*, Cengage.
- Zill, D. *Ecuaciones diferenciales*, Cengage.

#### Procedimiento y ejemplo resuelto paso a paso (Simulacro de examen con solución)

- **Paso 1 — Identifica la estructura y verifica hipótesis:** Antes de operar en **Simulacro de examen con solución**, identifica qué variable cambia, qué regla aplica y comprueba si existe alguna restricción de dominio (denominador nulo, raíz par, límite indeterminado o hipótesis de continuidad).
- **Paso 2 — Ejecuta la transformación algebraica/analítica en orden:** Aplica la definición o regla paso a paso sin omitir signos ni constantes de integración/límites.
- **Paso 3 — Verifica el resultado:** Comprueba dimensionalmente, evalúa en un punto sencillo o deriva/sustituye de vuelta para confirmar que el resultado satisface la condición inicial.

*Ejemplo ilustrativo:* Supón que debes aplicar **Simulacro de examen con solución** a una función polinómica o exponencial típica como \(f(x)=x^2+3x\) (o su ecuación equivalente en el tema): planteas la expresión exacta, desarrollas el paso intermedio sin saltarte el término cruzado/regla de la cadena y evalúas el resultado final verificando su sentido numérico o geométrico.

