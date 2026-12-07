# Módulo 3: Transformada inversa

Antitransformar es volver de \(Y(s)\) a \(y(t)\). Aquí deduces por qué funcionan las fracciones parciales y resuelves los tres casos que aparecen en control.

**Objetivo:** Descomponer funciones racionales propias en fracciones simples (polos reales, repetidos y complejos conjugados) para recuperar \(f(t)\).

#### Problema de apertura
Obtuviste la salida en Laplace \(Y(s) = \frac{10(s+2)}{s(s+1)^2(s^2+4s+13)}\). El sistema tiene un polo en el origen, un polo doble y un par complejo: ¿cómo evitas el error típico de olvidar términos al descomponer en fracciones parciales?

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Transformada inversa**.

### Tema 1: Polos reales distintos y el método del tapado

Para una función racional propia con polos distintos,

\[
\begin{aligned}
F(s) &= \frac{N(s)}{(s+a)(s+b)} = \frac{A}{s+a} + \frac{B}{s+b}
\end{aligned}
\]

**De dónde sale el tapado.** Multiplica todo por \((s+a)\):

\[
\begin{aligned}
(s+a)F(s) &= A + \frac{B(s+a)}{s+b}
\end{aligned}
\]

Al evaluar en \(s=-a\), el segundo término se anula y queda \(A=(s+a)F(s)\big|_{s=-a}\). Lo mismo para \(B\). Por eso se tapa el factor y se evalúa el resto.

Cada término se antitransforma con la tabla:

\[
\begin{aligned}
\frac{1}{s+a} &\longleftrightarrow e^{-at}, \qquad \frac{1}{s} \longleftrightarrow 1
\end{aligned}
\]

**Ejemplo resuelto.** Antitransforma \(F(s)=\dfrac{6}{s(s+3)}\).

\[
\begin{aligned}
F(s) &= \frac{A}{s} + \frac{B}{s+3} \\
A &= \left.\frac{6}{s+3}\right|_{s=0} = 2, \qquad
B = \left.\frac{6}{s}\right|_{s=-3} = -2 \\
F(s) &= \frac{2}{s} - \frac{2}{s+3} \implies f(t) = 2 - 2e^{-3t}, \quad t\ge0
\end{aligned}
\]

Comprobación: \(f(0)=0\) y \(f(\infty)=2\). El valor final también sale de \(\lim_{s\to0}sF(s)=6/3=2\).

#### Ejercicio 1 (Nivel 1 · Básico)

Antitransforma \(F(s)=\dfrac{5}{s(s+5)}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
F(s) &= \frac{1}{s} - \frac{1}{s+5} \implies f(t) = 1 - e^{-5t}
\end{aligned}
\]

</details>

### Tema 2: Polos repetidos

Si el polo \(s=-a\) aparece dos veces,

\[
\begin{aligned}
F(s) &= \frac{N(s)}{(s+a)^2} = \frac{A}{s+a} + \frac{B}{(s+a)^2}
\end{aligned}
\]

El coeficiente del término de mayor potencia sale tapando:

\[
\begin{aligned}
B &= (s+a)^2F(s)\big|_{s=-a}
\end{aligned}
\]

Para \(A\) hay que derivar, porque al multiplicar por \((s+a)\) queda \(A + B/(s+a)\), que ya no se puede evaluar en \(s=-a\):

\[
\begin{aligned}
A &= \frac{d}{ds}\left[(s+a)^2F(s)\right]_{s=-a}
\end{aligned}
\]

Cada término tiene su antitransformada:

\[
\begin{aligned}
\frac{1}{(s+a)^2} &\longleftrightarrow t\,e^{-at}
\end{aligned}
\]

**Ejemplo resuelto.** Antitransforma \(F(s)=\dfrac{9}{s(s+3)^2}\).

\[
\begin{aligned}
F(s) &= \frac{A}{s} + \frac{B}{s+3} + \frac{C}{(s+3)^2} \\
A &= \left.\frac{9}{(s+3)^2}\right|_{s=0} = 1 \\
C &= \left.\frac{9}{s}\right|_{s=-3} = -3 \\
B &= \frac{d}{ds}\left[\frac{9}{s}\right]_{s=-3} = -\frac{9}{s^2}\bigg|_{s=-3} = -1 \\
f(t) &= 1 - e^{-3t} - 3t\,e^{-3t}
\end{aligned}
\]

#### Ejercicio 2 (Nivel 1 · Básico)

Antitransforma \(F(s)=\dfrac{4}{(s+2)^2}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
F(s) &= 4\cdot\frac{1}{(s+2)^2} \implies f(t) = 4t\,e^{-2t}
\end{aligned}
\]

</details>

### Tema 3: Polos complejos: completar el cuadrado

**Fundamento teórico:** En **Polos complejos: completar el cuadrado**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

Si el denominador tiene polos complejos, se escribe como un cuadrado más una constante:

\[
\begin{aligned}
s^2+2\sigma s+\sigma^2+\omega^2 &= (s+\sigma)^2+\omega^2
\end{aligned}
\]

y se usan las transformadas

\[
\begin{aligned}
\frac{\omega}{(s+\sigma)^2+\omega^2} &\longleftrightarrow e^{-\sigma t}\sin\omega t \\
\frac{s+\sigma}{(s+\sigma)^2+\omega^2} &\longleftrightarrow e^{-\sigma t}\cos\omega t
\end{aligned}
\]

**Ejemplo resuelto.** Antitransforma \(F(s)=\dfrac{20}{s^2+4s+20}\).

\[
\begin{aligned}
s^2+4s+20 &= (s+2)^2+16 \\
F(s) &= \frac{20}{(s+2)^2+4^2} = 5\cdot\frac{4}{(s+2)^2+4^2} \\
f(t) &= 5e^{-2t}\sin 4t
\end{aligned}
\]

El \(5\) sale de \(20/4\): el numerador debe quedar igual al \(\omega\) de la tabla, no a \(\omega^2\).

#### Ejercicio 3 (Nivel 2 · Aplicación)

Antitransforma \(F(s)=\dfrac{10}{s^2+6s+25}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
s^2+6s+25 &= (s+3)^2+16 \\
F(s) &= \frac{10}{(s+3)^2+4^2} = 2.5\cdot\frac{4}{(s+3)^2+4^2} \\
f(t) &= 2.5e^{-3t}\sin 4t
\end{aligned}
\]

</details>

### Tema 4: Resolver una ecuación diferencial completa

El procedimiento es siempre el mismo: transformar, despejar \(Y(s)\), fracciones parciales y antitransformar.

**Ejemplo resuelto.** Resuelve \(\dot y+2y=4\) con \(y(0)=0\).

\[
\begin{aligned}
sY(s)-0+2Y(s) &= \frac{4}{s} \\
(s+2)Y(s) &= \frac{4}{s} \\
Y(s) &= \frac{4}{s(s+2)} = \frac{2}{s} - \frac{2}{s+2} \\
y(t) &= 2\left(1-e^{-2t}\right)
\end{aligned}
\]

Comprobación: \(y(0)=0\), \(\dot y=4e^{-2t}\), y \(\dot y+2y=4e^{-2t}+4-4e^{-2t}=4\). \(\checkmark\)

#### Ejercicio 4 (Nivel 2 · Aplicación)

Resuelve \(\ddot y+3\dot y+2y=0\) con \(y(0)=0\), \(\dot y(0)=2\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
s^2Y-2+3sY+2Y &= 0 \implies Y(s) = \frac{2}{(s+1)(s+2)} \\
Y(s) &= \frac{2}{s+1} - \frac{2}{s+2} \\
y(t) &= 2e^{-t} - 2e^{-2t}
\end{aligned}
\]

Verificación: \(y(0)=0\), \(\dot y(0)=2\). \(\checkmark\)

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Resuelve \(\ddot y+2\dot y+5y=0\) con \(y(0)=1\), \(\dot y(0)=0\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
s^2Y-s+2(sY-1)+5Y &= 0 \\
(s^2+2s+5)Y &= s+2 \\
Y(s) &= \frac{s+2}{(s+1)^2+4} = \frac{s+1}{(s+1)^2+4} + \frac{1}{2}\cdot\frac{2}{(s+1)^2+4} \\
y(t) &= e^{-t}\cos 2t + \frac{1}{2}e^{-t}\sin 2t
\end{aligned}
\]

Comprobación: \(y(0)=1\). \(\checkmark\) El sistema es estable (parte real \(-1\)) y subamortiguado.

</details>

**Referencia de estudio:** Ogata, *Ingeniería de control moderna* (5ª ed.), Cap. 2; Nise, *Sistemas de control moderno*, Cap. 2.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/control-1/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/control-1/4).
