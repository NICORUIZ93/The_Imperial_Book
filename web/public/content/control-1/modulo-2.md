# Módulo 2: Transformada de Laplace

Vas a entender qué hace la transformada, de dónde sale la regla \(d/dt \to s\), y a usarla para resolver ecuaciones diferenciales sin integrar.

**Objetivo:** Transformar ecuaciones diferenciales lineales con condiciones iniciales no nulas al dominio \(s\) y aplicar los teoremas de valor inicial y final.

#### Problema de apertura
Necesitas resolver \(\ddot{y} + 5\dot{y} + 6y = 2u(t)\) con \(y(0^-)=1\) y \(\dot{y}(0^-)=0\) sin adivinar soluciones particulares. ¿Qué herramienta convierte derivadas en multiplicaciones por \(s\) incorporando las condiciones iniciales en un solo paso?

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Transformada de Laplace**.

### Tema 1: La idea de la transformada de Laplace: del tiempo al dominio s

**Qué es.** La transformada de Laplace convierte una función del tiempo \(f(t)\) en una función de una variable compleja \(s\):

\[
\begin{aligned}
F(s) &= \mathcal{L}\{f(t)\} = \int_{0}^{\infty} f(t)\,e^{-st}\,dt
\end{aligned}
\]

La integral converge solo en una región del plano \(s\) (normalmente \(\operatorname{Re}(s)>\sigma_0\)). En control se trabaja con la transformada **unilateral** (desde \(0^-\)), que resume el pasado en las condiciones iniciales.

**Por qué sirve: derivar se vuelve multiplicar por \(s\).** Partiendo de la definición e integrando por partes:

\[
\begin{aligned}
\mathcal{L}\{f'(t)\} &= \int_0^\infty f'(t)e^{-st}dt \\
&= \left[f(t)e^{-st}\right]_0^\infty + s\int_0^\infty f(t)e^{-st}dt \\
&= sF(s) - f(0^-)
\end{aligned}
\]

Esa sola regla convierte una ecuación diferencial en álgebra. Para derivadas sucesivas:

\[
\begin{aligned}
\mathcal{L}\{f''(t)\} &= s^2F(s) - s f(0^-) - f'(0^-)
\end{aligned}
\]

**Qué significa \(s\).** \(s=\sigma+j\omega\): la parte real \(\sigma\) fija crecimiento/decaimiento; la imaginaria \(\omega\), la oscilación. Un polo en \(s=-2\) es una exponencial \(e^{-2t}\); un polo en \(s=+2\), una exponencial que crece (inestable).

#### Ejemplo resuelto. Transforma \(f(t)=e^{-2t}\) desde la definición:

\[
\begin{aligned}
F(s) &= \int_0^\infty e^{-2t}e^{-st}dt = \int_0^\infty e^{-(s+2)t}dt \\
&= \left[-\frac{e^{-(s+2)t}}{s+2}\right]_0^\infty = \frac{1}{s+2}, \qquad \operatorname{Re}(s)>-2
\end{aligned}
\]

#### Ejercicio 1 (Nivel 1 · Básico)

Transforma \(f(t)=3e^{-2t}\) usando linealidad e indica dónde está su polo.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\mathcal{L}\{3e^{-2t}\} &= 3\,\mathcal{L}\{e^{-2t}\} = \frac{3}{s+2}
\end{aligned}
\]

El polo sigue en \(s=-2\); el factor 3 cambia la amplitud, no la posición del polo.

</details>

### Tema 2: La tabla de transformadas de Laplace

**Fundamento teórico:** En **La tabla de transformadas de Laplace**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

**De dónde salen las filas de la tabla.** Todas se deducen de la definición. Las tres básicas:

\[
\begin{aligned}
\mathcal{L}\{1\} &= \int_0^\infty e^{-st}dt = \frac{1}{s}, && \operatorname{Re}(s)>0 \\
\mathcal{L}\{t\} &= \int_0^\infty t e^{-st}dt = \frac{1}{s^2}, && \operatorname{Re}(s)>0 \\
\mathcal{L}\{e^{-at}\} &= \int_0^\infty e^{-(s+a)t}dt = \frac{1}{s+a}, && \operatorname{Re}(s)>-a
\end{aligned}
\]

**Las senoidales (de Euler).** Con \(e^{j\omega t}=\cos\omega t+j\sin\omega t\):

\[
\begin{aligned}
\mathcal{L}\{\cos\omega t\} &= \frac{s}{s^2+\omega^2}, \qquad
\mathcal{L}\{\sin\omega t\} = \frac{\omega}{s^2+\omega^2} \\
\mathcal{L}\{e^{-at}\cos\omega t\} &= \frac{s+a}{(s+a)^2+\omega^2}, \qquad
\mathcal{L}\{e^{-at}\sin\omega t\} = \frac{\omega}{(s+a)^2+\omega^2}
\end{aligned}
\]

#### Ejemplo resuelto. Transforma \(f(t)=4-3e^{-5t}\).

\[
\begin{aligned}
F(s) &= \mathcal{L}\{4\} - 3\mathcal{L}\{e^{-5t}\} = \frac{4}{s} - \frac{3}{s+5}
\end{aligned}
\]

#### Ejercicio 2 (Nivel 1 · Básico)

Transforma \(f(t)=e^{-2t}\sin 3t\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\mathcal{L}\{e^{-at}\sin\omega t\} &= \frac{\omega}{(s+a)^2+\omega^2} \\
a=2,\;\omega=3 &\implies F(s) = \frac{3}{(s+2)^2+9}
\end{aligned}
\]

</details>

### Tema 3: Propiedades de la transformada de Laplace

**Fundamento teórico:** En **Propiedades de la transformada de Laplace**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

**Linealidad.** \(\mathcal{L}\{af+bg\}=aF+bG\).

**Desplazamiento en \(s\).** Multiplicar en el tiempo por \(e^{-at}\) desplaza la transformada:

\[
\begin{aligned}
\mathcal{L}\{e^{-at}f(t)\} &= F(s+a)
\end{aligned}
\]

**Retardo en el tiempo.** Un retardo \(t_0\) multiplica por \(e^{-st_0}\):

\[
\begin{aligned}
\mathcal{L}\{f(t-t_0)u(t-t_0)\} &= e^{-st_0}F(s)
\end{aligned}
\]

**Derivada e integral.** Ya derivamos la derivada. Para la integral:

\[
\begin{aligned}
\mathcal{L}\left\{\int_0^t f(\tau)d\tau\right\} &= \frac{F(s)}{s}
\end{aligned}
\]

#### Ejemplo resuelto. Transforma \(f(t)=e^{-2t}\cos 3t\) usando desplazamiento.

\[
\begin{aligned}
\mathcal{L}\{\cos 3t\} &= \frac{s}{s^2+9} \\
\mathcal{L}\{e^{-2t}\cos 3t\} &= \frac{s+2}{(s+2)^2+9}
\end{aligned}
\]

#### Ejercicio 3 (Nivel 2 · Aplicación)

Resuelve la ecuación diferencial \(\dot y + 2y = 0\), \(y(0)=3\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
&\text{Transformo: } sY(s)-y(0) + 2Y(s) = 0 \\
&(s+2)Y(s) = 3 \implies Y(s) = \frac{3}{s+2} \\
&\text{Inversa: } y(t) = 3e^{-2t}, \quad t\ge 0
\end{aligned}
\]

Verificación: \(y(0)=3\) y \(\dot y=-6e^{-2t}=-2y\). \(\checkmark\)

</details>

### Tema 4: Valor final y valor inicial

**Teorema del valor inicial.**

\[
\begin{aligned}
f(0^+) &= \lim_{s\to\infty} sF(s)
\end{aligned}
\]

**Teorema del valor final.**

\[
\begin{aligned}
f(\infty) &= \lim_{s\to 0} sF(s)
\end{aligned}
\]

**Cuándo NO se puede usar el valor final.** Solo si \(sF(s)\) tiene todos sus polos en el semiplano izquierdo (sistema estable). Si hay polos en el eje imaginario o en la derecha, el límite no representa un valor final finito.

#### Ejemplo resuelto. Para \(F(s)=\frac{12}{s^2+5s+4}\), halla \(f(\infty)\) ante un escalón de amplitud 2.

\[
\begin{aligned}
Y(s) &= \frac{2}{s}\cdot\frac{12}{s^2+5s+4} \\
sY(s) &= \frac{24}{s^2+5s+4} \xrightarrow{s\to0} \frac{24}{4} = 6 \\
&\text{Polos de }s^2+5s+4: -1,-4 \;(\text{estables}) \implies f(\infty)=6
\end{aligned}
\]

#### Ejercicio 4 (Nivel 2 · Aplicación)

Para \(F(s)=\frac{10}{s(s+2)}\), calcula \(f(0^+)\) y \(f(\infty)\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
f(0^+) &= \lim_{s\to\infty} sF(s) = \lim_{s\to\infty}\frac{10}{s+2} = 0 \\
f(\infty) &= \lim_{s\to0} sF(s) = \frac{10}{2} = 5
\end{aligned}
\]

Los polos de \(sF(s)=10/(s+2)\) están en \(s=-2\) (estable), así que el valor final es válido.

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Resuelve \(\ddot y + 3\dot y + 2y = 0\) con \(y(0)=1\), \(\dot y(0)=0\), y verifica el valor final.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
&\text{Transformo: } s^2Y - s(1) - 0 + 3(sY-1) + 2Y = 0 \\
&(s^2+3s+2)Y = s+3 \implies Y(s) = \frac{s+3}{(s+1)(s+2)} \\[4pt]
&\text{Fracciones parciales: } \frac{s+3}{(s+1)(s+2)} = \frac{A}{s+1}+\frac{B}{s+2} \\
&A = \left.\frac{s+3}{s+2}\right|_{s=-1} = \frac{2}{1}=2, \qquad
B = \left.\frac{s+3}{s+1}\right|_{s=-2} = \frac{1}{-1}=-1 \\
&Y(s) = \frac{2}{s+1}-\frac{1}{s+2} \implies y(t) = 2e^{-t}-e^{-2t} \\[4pt]
&\text{Verificación: } y(0)=2-1=1 \;\checkmark,\qquad y(\infty)=0 \;\checkmark
\end{aligned}
\]

</details>

**Referencia de estudio:** Ogata, *Ingeniería de control moderna* (5ª ed.), Cap. 2; Nise, *Sistemas de control moderno*, Cap. 2.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 1](/curso/control-1/1) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 3](/curso/control-1/3).
