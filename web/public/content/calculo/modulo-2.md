# Módulo 2: La derivada: definición y significado

**Vienes de:** [Cálculo, módulo 1](/curso/calculo/1) — ya calculas límites con rigor.
**Necesitas:** Límites ([Módulo 0](/curso/calculo/0)) y pendiente de la recta ([Matemáticas Base, módulo 6](/curso/matematicas-base/6)).
**Al terminar podrás:**
- Interpretar la derivada como pendiente de la recta tangente y como razón de cambio instantánea.
- Calcular derivadas por definición para constantes, potencias \(x^n\) y raíces.
- Conectar la derivada con magnitudes físicas e eléctricas (\(v = dx/dt\), \(i = dq/dt\)).

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
El cálculo unifica dos preguntas geométricas y físicas: cómo medir la **tasa de cambio instantánea** (derivada: pendiente de la tangente) y cómo reconstruir la **acumulación total** a partir de tasas variables (integral: área neta), conectadas por el Teorema Fundamental del Cálculo y extendidas a ecuaciones diferenciales. En este módulo aplicas exactamente ese principio al trabajar con **La derivada: definición y significado**.

### Tema 1: Pendiente de la recta tangente como límite de secantes · Básico · 25 min

**Fundamento teórico:** Una recta secante une dos puntos reales de la curva, \((a,f(a))\) y \((a+h,f(a+h))\), y mide la tasa de cambio *promedio* en el intervalo \([a,a+h]\). Al hacer \(h\to 0\), el segundo punto se desliza sobre la curva hacia el primero y la secante gira hasta volverse la **recta tangente**, cuya pendiente mide la tasa de cambio *instantánea* en \(x=a\).

#### Problema de apertura
Tienes la gráfica de la carga \(q(t) = 3t^2 + 2t\). ¿Cómo pasas de la corriente promedio en un intervalo a la corriente instantánea en \(t = 2\,\text{s}\)?

#### Idea intuitiva
Una recta secante corta la curva \(y = f(x)\) en dos puntos: \((x, f(x))\) y \((x+h, f(x+h))\). Su pendiente es el cociente \(\frac{f(x+h) - f(x)}{h}\). Cuando acercamos el segundo punto al primero haciendo \(h \to 0\), la secante gira hasta convertirse en la **recta tangente** en \(x\).

![Rectas secantes convergiendo a la tangente](/content/figures/calculo/m02-secante-tangente.svg)

#### Procedimiento y ejemplo resuelto paso a paso (Pendiente de la recta tangente como límite de secantes)

- **Paso 1 — Identifica la estructura y verifica hipótesis:** Antes de operar en **Pendiente de la recta tangente como límite de secantes**, identifica qué variable cambia, qué regla aplica y comprueba si existe alguna restricción de dominio (denominador nulo, raíz par, límite indeterminado o hipótesis de continuidad).
- **Paso 2 — Ejecuta la transformación algebraica/analítica en orden:** Aplica la definición o regla paso a paso sin omitir signos ni constantes de integración/límites.
- **Paso 3 — Verifica el resultado:** Comprueba dimensionalmente, evalúa en un punto sencillo o deriva/sustituye de vuelta para confirmar que el resultado satisface la condición inicial.

*Ejemplo ilustrativo:* Supón que debes aplicar **Pendiente de la recta tangente como límite de secantes** a una función polinómica o exponencial típica como \(f(x)=x^2+3x\) (o su ecuación equivalente en el tema): planteas la expresión exacta, desarrollas el paso intermedio sin saltarte el término cruzado/regla de la cadena y evalúas el resultado final verificando su sentido numérico o geométrico.

### Tema 2: Definición formal f'(x) = lim (f(x+h)-f(x))/h · Básico · 30 min

**Fundamento teórico:** La derivada se define como \(f'(x) = \lim_{h\to 0}\frac{f(x+h)-f(x)}{h}\), siempre que dicho límite exista y sea finito. Observa que siempre parte de una forma indeterminada \(0/0\): el numerador mide el cambio infinitesimal en altura (\(\Delta y\)) y el denominador el paso horizontal (\(\Delta x = h\)). Simplificar algebraicamente el factor \(h\) del denominador antes de evaluar \(h=0\) es el corazón del cálculo diferencial.

Definimos la **derivada** de \(f\) respecto a \(x\) como:

\[
\boxed{\,f'(x) = \frac{df}{dx} = \lim_{h \to 0} \frac{f(x + h) - f(x)}{h}\,}
\]

#### Procedimiento y ejemplo resuelto paso a paso (Definición formal f'(x) = lim (f(x+h)-f(x))/h)

- **Paso 1 — Identifica la estructura y verifica hipótesis:** Antes de operar en **Definición formal f'(x) = lim (f(x+h)-f(x))/h**, identifica qué variable cambia, qué regla aplica y comprueba si existe alguna restricción de dominio (denominador nulo, raíz par, límite indeterminado o hipótesis de continuidad).
- **Paso 2 — Ejecuta la transformación algebraica/analítica en orden:** Aplica la definición o regla paso a paso sin omitir signos ni constantes de integración/límites.
- **Paso 3 — Verifica el resultado:** Comprueba dimensionalmente, evalúa en un punto sencillo o deriva/sustituye de vuelta para confirmar que el resultado satisface la condición inicial.

*Ejemplo ilustrativo:* Supón que debes aplicar **Definición formal f'(x) = lim (f(x+h)-f(x))/h** a una función polinómica o exponencial típica como \(f(x)=x^2+3x\) (o su ecuación equivalente en el tema): planteas la expresión exacta, desarrollas el paso intermedio sin saltarte el término cruzado/regla de la cadena y evalúas el resultado final verificando su sentido numérico o geométrico.

### Tema 3: Derivadas por definición: constante, x^n, raíz · Intermedio · 40 min

#### De dónde sale \(\frac{d}{dx}(x^n) = n\,x^{n-1}\)
Para una constante \(f(x) = c\), \(f(x+h)-f(x) = c - c = 0\), luego \(c' = 0\). Para \(f(x) = x^n\) (\(n \in \mathbb{N}\)), expandiendo \((x+h)^n = x^n + n x^{n-1} h + \binom{n}{2}x^{n-2}h^2 + \dots + h^n\):

\[
\begin{aligned}
\frac{d}{dx}(x^n) &= \lim_{h \to 0} \frac{\left(x^n + n x^{n-1} h + \text{términos con } h^2\right) - x^n}{h} \\
&= \lim_{h \to 0} \left(n x^{n-1} + \text{términos con } h\right) = \boxed{\,n\,x^{n-1}\,}
\end{aligned}
\]

#### Ejemplo resuelto 3.1: Derivada por definición de \(\sqrt{x}\)
Deduce la derivada de \(f(x) = \sqrt{x}\) (\(x > 0\)) usando la definición.

**Solución paso a paso:**

\[
\begin{aligned}
f'(x) &= \lim_{h \to 0} \frac{\sqrt{x + h} - \sqrt{x}}{h} \cdot \frac{\sqrt{x + h} + \sqrt{x}}{\sqrt{x + h} + \sqrt{x}} \\
&= \lim_{h \to 0} \frac{(x + h) - x}{h(\sqrt{x + h} + \sqrt{x})} = \lim_{h \to 0} \frac{1}{\sqrt{x + h} + \sqrt{x}} = \mathbf{\frac{1}{2\sqrt{x}}}
\end{aligned}
\]

(Observa que coincide con la regla de la potencia \(x^{1/2} \to \frac{1}{2}x^{-1/2}\).)

### Tema 4: La derivada como razón de cambio (velocidad, corriente i = dq/dt) · Básico · 25 min

**Fundamento teórico:** En física e ingeniería, la derivada traduce cualquier variación instantánea: la velocidad es \(v(t) = dx/dt\), la aceleración es \(a(t) = dv/dt\) y la corriente eléctrica es \(i(t) = dq/dt\) (cuántos culombios cruzan una sección por segundo). Las unidades de \(dy/dx\) siempre son las unidades de \(y\) divididas entre las de \(x\), lo que permite verificar dimensionalmente cualquier resultado.

En física e ingeniería eléctrica, la derivada mide **qué tan rápido cambia** una magnitud respecto al tiempo:
- Velocidad instantánea: \(v(t) = \dfrac{dx}{dt}\) (en \(\text{m/s}\)).
- Aceleración: \(a(t) = \dfrac{dv}{dt}\) (en \(\text{m/s}^2\)).
- **Corriente eléctrica:** rapidez con la que fluye la carga \(q(t)\): \(i(t) = \dfrac{dq}{dt}\) (en \(\text{C/s} = \text{A}\)).

#### Procedimiento y ejemplo resuelto paso a paso (La derivada como razón de cambio (velocidad, corriente i = dq/dt))

- **Paso 1 — Identifica la estructura y verifica hipótesis:** Antes de operar en **La derivada como razón de cambio (velocidad, corriente i = dq/dt)**, identifica qué variable cambia, qué regla aplica y comprueba si existe alguna restricción de dominio (denominador nulo, raíz par, límite indeterminado o hipótesis de continuidad).
- **Paso 2 — Ejecuta la transformación algebraica/analítica en orden:** Aplica la definición o regla paso a paso sin omitir signos ni constantes de integración/límites.
- **Paso 3 — Verifica el resultado:** Comprueba dimensionalmente, evalúa en un punto sencillo o deriva/sustituye de vuelta para confirmar que el resultado satisface la condición inicial.

*Ejemplo ilustrativo:* Supón que debes aplicar **La derivada como razón de cambio (velocidad, corriente i = dq/dt)** a una función polinómica o exponencial típica como \(f(x)=x^2+3x\) (o su ecuación equivalente en el tema): planteas la expresión exacta, desarrollas el paso intermedio sin saltarte el término cruzado/regla de la cadena y evalúas el resultado final verificando su sentido numérico o geométrico.

### Tema 5: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

Usa la definición de límite para hallar \(f'(x)\) si \(f(x) = 5x - 3\).

<details>
<summary>Ver solución paso a paso</summary>

\[f'(x) = \lim_{h\to 0} \frac{5(x+h)-3 - (5x-3)}{h} = \lim_{h\to 0} \frac{5h}{h} = \mathbf{5}\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Calcula \(f'(x)\) por definición para \(f(x) = 2x^2 + 3x\).

<details>
<summary>Ver solución paso a paso</summary>

\[f'(x) = \lim_{h\to 0} \frac{2(x^2+2xh+h^2)+3x+3h - 2x^2 - 3x}{h} = \lim_{h\to 0} (4x + 2h + 3) = \mathbf{4x + 3}\]

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

Halla la ecuación de la recta tangente a \(f(x) = x^2\) en \(x = 3\).

<details>
<summary>Ver solución paso a paso</summary>

Pendiente: \(f'(3) = 2(3) = 6\), punto \((3, 9)\). Recta: \(y - 9 = 6(x - 3) \implies \mathbf{y = 6x - 9}\).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

Deduce por definición la derivada de \(f(x) = \dfrac{1}{x}\).

<details>
<summary>Ver solución paso a paso</summary>

\[f'(x) = \lim_{h\to 0} \frac{\frac{1}{x+h} - \frac{1}{x}}{h} = \lim_{h\to 0} \frac{-h}{hx(x+h)} = \mathbf{-\frac{1}{x^2}}\]

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

La carga que entra a un elemento es \(q(t) = 3t^2 + 2t\,\text{C}\). Calcula la corriente en \(t = 2\,\text{s}\).

<details>
<summary>Ver solución paso a paso</summary>

\[i(t) = \frac{dq}{dt} = 6t + 2 \implies i(2) = 6(2) + 2 = \mathbf{14\,\text{A}}\]

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

¿Es derivable \(f(x) = \lvert x \rvert\) en \(x = 0\)? Justifica con límites laterales.

<details>
<summary>Ver solución paso a paso</summary>

Es continua en 0, pero el cociente incremental vale \(-1\) por la izquierda y \(+1\) por la derecha. Como no coinciden, **no es derivable en \(x = 0\)** (esquina).

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

Halla la recta normal (perpendicular a la tangente) a \(y = \sqrt{x}\) en \(x = 4\).

<details>
<summary>Ver solución paso a paso</summary>

En \((4, 2)\), \(m_{\text{tan}} = \frac{1}{2\sqrt{4}} = \frac{1}{4}\). La normal tiene \(m_{\text{norm}} = -4\): \(y - 2 = -4(x - 4) \implies \mathbf{y = -4x + 18}\).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

La posición de una partícula es \(s(t) = t^3 - 6t^2 + 9t\,\text{m}\). ¿En qué instantes está en reposo (\(v = 0\))?

<details>
<summary>Ver solución paso a paso</summary>

\(v(t) = s'(t) = 3t^2 - 12t + 9 = 3(t-1)(t-3) = 0 \implies \mathbf{t = 1\,\text{s}}\) y \(\mathbf{t = 3\,\text{s}}\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice la pendiente de la tangente a \(f(x)=x^2\) en \(x=3\) observando secantes cercanas.

<details>
<summary>Comprobar predicción</summary>

\(f'(3) = 2(3) = \mathbf{6}\).

</details>

#### Detecta el error
Un compañero dijo que \(f(x)=\lvert x\rvert\) es derivable en \(x=0\) porque es continua allí. Demuestra con límites laterales por qué falla.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 1](/curso/calculo/1).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 3](/curso/calculo/3).

## Resumen de fórmulas

| Fórmula | Significado | Dónde se dedujo |
|---|---|---|
| \(f'(x) = \lim_{h\to 0}\frac{f(x+h)-f(x)}{h}\) | Definición formal de derivada | Tema 2 |
| \(\frac{d}{dx}(x^n) = n x^{n-1}\) | Regla de la potencia | Tema 3 |

## Bibliografía
- Stewart, J. *Cálculo de una variable*, Cengage, Cap. 2.7–2.8.

#### Procedimiento y ejemplo resuelto paso a paso (Ejercicios propuestos)

- **Paso 1 — Identifica la estructura y verifica hipótesis:** Antes de operar en **Ejercicios propuestos**, identifica qué variable cambia, qué regla aplica y comprueba si existe alguna restricción de dominio (denominador nulo, raíz par, límite indeterminado o hipótesis de continuidad).
- **Paso 2 — Ejecuta la transformación algebraica/analítica en orden:** Aplica la definición o regla paso a paso sin omitir signos ni constantes de integración/límites.
- **Paso 3 — Verifica el resultado:** Comprueba dimensionalmente, evalúa en un punto sencillo o deriva/sustituye de vuelta para confirmar que el resultado satisface la condición inicial.

*Ejemplo ilustrativo:* Supón que debes aplicar **Ejercicios propuestos** a una función polinómica o exponencial típica como \(f(x)=x^2+3x\) (o su ecuación equivalente en el tema): planteas la expresión exacta, desarrollas el paso intermedio sin saltarte el término cruzado/regla de la cadena y evalúas el resultado final verificando su sentido numérico o geométrico.

