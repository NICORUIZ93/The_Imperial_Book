# Módulo 8: Técnicas de integración II: trigonométricas y fracciones parciales

**Vienes de:** [Cálculo, módulo 7](/curso/calculo/7) — ya dominas sustitución e integración por partes.
**Necesitas:** Factorización ([Matemáticas Base, módulo 2](/curso/matematicas-base/2)) e identidades trigonométricas ([Matemáticas Base, módulo 9](/curso/matematicas-base/9)).
**Al terminar podrás:**
- Integrar potencias de seno y coseno mediante identidades pitagóricas y de ángulo doble.
- Resolver integrales con radicales \(\sqrt{a^2 - x^2}\) mediante sustitución trigonométrica.
- Descomponer fracciones racionales por **fracciones parciales** (incluido el método de cubrimiento de Heaviside, base de la inversa de Laplace).

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
El cálculo unifica dos preguntas geométricas y físicas: cómo medir la **tasa de cambio instantánea** (derivada: pendiente de la tangente) y cómo reconstruir la **acumulación total** a partir de tasas variables (integral: área neta), conectadas por el Teorema Fundamental del Cálculo y extendidas a ecuaciones diferenciales. En este módulo aplicas exactamente ese principio al trabajar con **Técnicas de integración II: trigonométricas y fracciones parciales**.

### Tema 1: Integrales de potencias de seno y coseno · Básico · 25 min

**Fundamento teórico:** Para integrar productos \(\int \sin^m x \cos^n x\,dx\), la paridad de los exponentes dicta la estrategia: si al menos un exponente es **impar**, separas un factor para formar \(du\) y conviertes el resto con \(\sin^2 x + \cos^2 x = 1\). Si ambos exponentes son **pares**, usas identidades de ángulo mitad (\(\sin^2 x = \frac{1-\cos 2x}{2}\)) para reducir el grado.

#### Problema de apertura
Para invertir una Transformada de Laplace aparece \(\int \frac{5s+7}{(s+1)(s+3)}\,ds\). ¿Cómo partes esa fracción en dos fracciones simples?

Si el exponente es impar (ej. \(\int \operatorname{sen}^3 x\,dx\)), apartamos un factor \(\operatorname{sen} x\,dx\) y cambiamos \(\operatorname{sen}^2 x = 1 - \cos^2 x\) para sustituir \(u = \cos x\). Si ambos son pares, usamos las identidades de ángulo doble: \(\operatorname{sen}^2 x = \frac{1-\cos 2x}{2}\) y \(\cos^2 x = \frac{1+\cos 2x}{2}\).

#### Procedimiento y ejemplo resuelto paso a paso (Integrales de potencias de seno y coseno)

- **Paso 1 — Identifica la estructura y verifica hipótesis:** Antes de operar en **Integrales de potencias de seno y coseno**, identifica qué variable cambia, qué regla aplica y comprueba si existe alguna restricción de dominio (denominador nulo, raíz par, límite indeterminado o hipótesis de continuidad).
- **Paso 2 — Ejecuta la transformación algebraica/analítica en orden:** Aplica la definición o regla paso a paso sin omitir signos ni constantes de integración/límites.
- **Paso 3 — Verifica el resultado:** Comprueba dimensionalmente, evalúa en un punto sencillo o deriva/sustituye de vuelta para confirmar que el resultado satisface la condición inicial.

*Ejemplo ilustrativo:* Supón que debes aplicar **Integrales de potencias de seno y coseno** a una función polinómica o exponencial típica como \(f(x)=x^2+3x\) (o su ecuación equivalente en el tema): planteas la expresión exacta, desarrollas el paso intermedio sin saltarte el término cruzado/regla de la cadena y evalúas el resultado final verificando su sentido numérico o geométrico.

### Tema 2: Sustitución trigonométrica · Intermedio · 30 min

**Fundamento teórico:** Cuando aparecen raíces cuadradas como \(\sqrt{a^2-x^2}\), \(\sqrt{a^2+x^2}\) o \(\sqrt{x^2-a^2}\), ninguna sustitución algebraica simple elimina la raíz. Asociar la expresión al teorema de Pitágoras en un triángulo rectángulo (\(x = a\sin\theta\), \(a\tan\theta\) o \(a\sec\theta\)) convierte el binomio bajo el radical en un cuadrado perfecto y elimina la raíz.

Para eliminar \(\sqrt{a^2 - x^2}\), aprovechamos \(1 - \operatorname{sen}^2\theta = \cos^2\theta\) haciendo \(x = a\operatorname{sen}\theta\), \(dx = a\cos\theta\,d\theta\). Para \(\sqrt{a^2 + x^2}\) usamos \(x = a\tan\theta\) (\(1+\tan^2\theta = \sec^2\theta\)).

#### Procedimiento y ejemplo resuelto paso a paso (Sustitución trigonométrica)

- **Paso 1 — Identifica la estructura y verifica hipótesis:** Antes de operar en **Sustitución trigonométrica**, identifica qué variable cambia, qué regla aplica y comprueba si existe alguna restricción de dominio (denominador nulo, raíz par, límite indeterminado o hipótesis de continuidad).
- **Paso 2 — Ejecuta la transformación algebraica/analítica en orden:** Aplica la definición o regla paso a paso sin omitir signos ni constantes de integración/límites.
- **Paso 3 — Verifica el resultado:** Comprueba dimensionalmente, evalúa en un punto sencillo o deriva/sustituye de vuelta para confirmar que el resultado satisface la condición inicial.

*Ejemplo ilustrativo:* Supón que debes aplicar **Sustitución trigonométrica** a una función polinómica o exponencial típica como \(f(x)=x^2+3x\) (o su ecuación equivalente en el tema): planteas la expresión exacta, desarrollas el paso intermedio sin saltarte el término cruzado/regla de la cadena y evalúas el resultado final verificando su sentido numérico o geométrico.

### Tema 3: Fracciones parciales: factores lineales distintos (método de cubrimiento) · Intermedio · 35 min

#### Idea y método de Heaviside (cubrimiento)
Si tenemos una fracción propia \(\frac{P(s)}{(s - p_1)(s - p_2)}\) con raíces distintas, siempre puede escribirse como \(\frac{A}{s - p_1} + \frac{B}{s - p_2}\). Para hallar \(A\) sin resolver sistemas largos, **multiplicamos ambos lados por \((s - p_1)\)** y evaluamos en \(s = p_1\):

\[
\begin{aligned}
\frac{P(s)}{s - p_2} &= A + B\frac{s - p_1}{s - p_2} \xrightarrow{s = p_1} \boxed{\,A = \left.\frac{P(s)}{s - p_2}\right|_{s = p_1}\,}
\end{aligned}
\]

Es decir: **tapamos** (cubrimos) el factor \((s - p_1)\) en el denominador original y evaluamos lo que queda en \(s = p_1\).

#### Ejemplo resuelto 3.1: Descomposición por cubrimiento e integración
Calcula \(\int \dfrac{5s + 7}{(s + 1)(s + 3)}\,ds\).

**Solución paso a paso:**

\[
\begin{aligned}
A &= \left.\frac{5s + 7}{s + 3}\right|_{s = -1} = \frac{-5 + 7}{-1 + 3} = \frac{2}{2} = 1 \\
B &= \left.\frac{5s + 7}{s + 1}\right|_{s = -3} = \frac{-15 + 7}{-3 + 1} = \frac{-8}{-2} = 4 \\
\int \left(\frac{1}{s + 1} + \frac{4}{s + 3}\right) ds &= \mathbf{\ln\lvert s + 1\rvert + 4\ln\lvert s + 3\rvert + C}
\end{aligned}
\]

#### Por qué aparecen varios términos en factores repetidos e irreducibles
Si el denominador tiene \((s + 1)^2\), no basta poner \(\frac{A}{s+1}\) porque al sumar seguiría teniendo denominador de grado 1. Necesitas \(\frac{A_1}{s+1} + \frac{A_2}{(s+1)^2}\) para cubrir todos los numeradores posibles de grado 1.
Y cuando un factor cuadrático \(s^2 + bs + c\) tiene discriminante \(b^2 - 4c < 0\), no tiene raíces reales; por eso su numerador debe ser lineal (\(Ms + N\)), y se resuelve completando el cuadrado ([Matemáticas Base, módulo 14](/curso/matematicas-base/14)) para separar un término de tipo \(\ln\) y otro de tipo \(\arctan\).

### Tema 4: Factores repetidos y cuadráticos irreducibles · Intermedio · 30 min

**Fundamento teórico:** Todo polinomio real se factoriza en factores lineales \((x-r)^k\) y cuadráticos irreducibles \((ax^2+bx+c)^m\). Un factor lineal repetido de multiplicidad \(k\) exige \(k\) fracciones con potencias crecientes desde \(1\) hasta \(k\); un cuadrático irreducible exige numerador lineal \(Ax+B\) porque su grado es 2.

- Por cada factor lineal repetido \((s - p)^m\) incluimos \(m\) términos: \(\frac{A_1}{s-p} + \frac{A_2}{(s-p)^2} + \dots + \frac{A_m}{(s-p)^m}\).
- Por cada factor cuadrático irreducible \(s^2 + bs + c\) (\(\Delta < 0\)) incluimos \(\frac{Ms + N}{s^2 + bs + c}\), que se integra completando el cuadrado hacia \(\ln\) y \(\arctan\).

#### Procedimiento y ejemplo resuelto paso a paso (Factores repetidos y cuadráticos irreducibles)

- **Paso 1 — Identifica la estructura y verifica hipótesis:** Antes de operar en **Factores repetidos y cuadráticos irreducibles**, identifica qué variable cambia, qué regla aplica y comprueba si existe alguna restricción de dominio (denominador nulo, raíz par, límite indeterminado o hipótesis de continuidad).
- **Paso 2 — Ejecuta la transformación algebraica/analítica en orden:** Aplica la definición o regla paso a paso sin omitir signos ni constantes de integración/límites.
- **Paso 3 — Verifica el resultado:** Comprueba dimensionalmente, evalúa en un punto sencillo o deriva/sustituye de vuelta para confirmar que el resultado satisface la condición inicial.

*Ejemplo ilustrativo:* Supón que debes aplicar **Factores repetidos y cuadráticos irreducibles** a una función polinómica o exponencial típica como \(f(x)=x^2+3x\) (o su ecuación equivalente en el tema): planteas la expresión exacta, desarrollas el paso intermedio sin saltarte el término cruzado/regla de la cadena y evalúas el resultado final verificando su sentido numérico o geométrico.

### Tema 5: Ejercicios propuestos · Aplicación · 60 min

> **Método sistemático para tasas relacionadas:** (1) Dibuja e identifica qué magnitudes varían con el tiempo \(t\); (2) Escribe la ecuación geométrica que las vincula *antes* de sustituir números; (3) Deriva ambos lados respecto a \(t\) aplicando regla de la cadena; (4) Sustituye el instante numérico al final.

#### Ejercicio 1 (Nivel 1 · Básico)

Calcula \(\int \cos^3 x\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

Separamos \(\cos x\,dx\) y usamos \(\cos^2 x = 1 - \operatorname{sen}^2 x\) con \(u = \operatorname{sen} x\):
\[\int (1 - u^2)\,du = \mathbf{\operatorname{sen} x - \frac{1}{3}\operatorname{sen}^3 x + C}\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Calcula \(\int \dfrac{1}{x^2 - 9}\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

Factorizamos \((x-3)(x+3)\). Por cubrimiento: \(A = 1/6\), \(B = -1/6\).
**Respuesta:** \(\mathbf{\frac{1}{6}\ln\left\lvert\frac{x - 3}{x + 3}\right\rvert + C}\).

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

Calcula \(\int \dfrac{dx}{x^2 + 9}\).

<details>
<summary>Ver solución paso a paso</summary>

Con \(x = 3\tan\theta,\; dx = 3\sec^2\theta\,d\theta\): \(\int \frac{3\sec^2\theta}{9\sec^2\theta}\,d\theta = \frac{1}{3}\theta + C = \mathbf{\frac{1}{3}\arctan\!\left(\frac{x}{3}\right) + C}\).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

Calcula \(\int_{-a}^a \sqrt{a^2 - x^2}\,dx\) (semicírculo de radio \(a\)).

<details>
<summary>Ver solución paso a paso</summary>

Con \(x = a\operatorname{sen}\theta\): \(\int_{-\pi/2}^{\pi/2} a^2\cos^2\theta\,d\theta = a^2\int_{-\pi/2}^{\pi/2}\frac{1+\cos 2\theta}{2}\,d\theta = \mathbf{\frac{\pi a^2}{2}}\).

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

Descompón e integra \(\int \dfrac{3s + 5}{(s + 1)^2}\,ds\).

<details>
<summary>Ver solución paso a paso</summary>

\(\frac{3s+5}{(s+1)^2} = \frac{A}{s+1} + \frac{B}{(s+1)^2}\). Multiplicando por \((s+1)^2\): \(3s+5 = A(s+1) + B \implies A = 3,\; B = 2\).
**Respuesta:** \(\mathbf{3\ln\lvert s+1\rvert - \frac{2}{s+1} + C}\).

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

Calcula \(\int \dfrac{x^2}{x - 1}\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

División polinómica: \(\frac{x^2}{x-1} = x + 1 + \frac{1}{x-1}\). Integrando: \(\mathbf{\frac{x^2}{2} + x + \ln\lvert x - 1\rvert + C}\).

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

Calcula \(\int \dfrac{2s + 3}{s(s^2 + 4)}\,ds\).

<details>
<summary>Ver solución paso a paso</summary>

\(\frac{2s+3}{s(s^2+4)} = \frac{A}{s} + \frac{Bs + C}{s^2+4}\). En \(s=0\): \(A = 3/4\). Igualando coeficientes: \(A + B = 0 \implies B = -3/4\), \(C = 2\).\nIntegrando: \(\mathbf{\frac{3}{4}\ln\lvert s\rvert - \frac{3}{8}\ln(s^2+4) + \arctan\!\left(\frac{s}{2}\right) + K}\).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

Calcula \(\int \dfrac{ds}{s^2 + 2s + 5}\).

<details>
<summary>Ver solución paso a paso</summary>

Completamos el cuadrado: \((s+1)^2 + 2^2\). Con \(u = s+1\): \(\mathbf{\frac{1}{2}\arctan\!\left(\frac{s+1}{2}\right) + C}\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice los polos del denominador y calcula el residuo en \(s = -1\) tapando \((s+1)\).

<details>
<summary>Comprobar predicción</summary>

\(\frac{-5+7}{-1+3} = \mathbf{1}\).

</details>

#### Detecta el error
Un alumno descompuso \(\frac{1}{(s+1)^2} = \frac{A}{s+1} + \frac{B}{s+1}\). Explica por qué falta el término cuadrático \((s+1)^2\).

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 7](/curso/calculo/7).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 9](/curso/calculo/9).

## Resumen de fórmulas

| Método | Cuándo se usa | Dónde se dedujo |
|---|---|---|
| Cubrimiento (Heaviside) | Factores lineales distintos en denominador | Tema 3 |

## Bibliografía
- Stewart, J. *Cálculo de una variable*, Cengage, Cap. 7.2–7.4.

#### Procedimiento y ejemplo resuelto paso a paso (Ejercicios propuestos)

- **Paso 1 — Identifica la estructura y verifica hipótesis:** Antes de operar en **Ejercicios propuestos**, identifica qué variable cambia, qué regla aplica y comprueba si existe alguna restricción de dominio (denominador nulo, raíz par, límite indeterminado o hipótesis de continuidad).
- **Paso 2 — Ejecuta la transformación algebraica/analítica en orden:** Aplica la definición o regla paso a paso sin omitir signos ni constantes de integración/límites.
- **Paso 3 — Verifica el resultado:** Comprueba dimensionalmente, evalúa en un punto sencillo o deriva/sustituye de vuelta para confirmar que el resultado satisface la condición inicial.

*Ejemplo ilustrativo:* Supón que debes aplicar **Ejercicios propuestos** a una función polinómica o exponencial típica como \(f(x)=x^2+3x\) (o su ecuación equivalente en el tema): planteas la expresión exacta, desarrollas el paso intermedio sin saltarte el término cruzado/regla de la cadena y evalúas el resultado final verificando su sentido numérico o geométrico.

