# Módulo 6: Linealización

Casi ningún sistema real es lineal. Aquí deduces cómo reemplazar una curva por su recta tangente en un punto de operación y por qué el modelo solo vale cerca de ese punto.

**Objetivo:** Linealizar sistemas no lineales alrededor de un punto de equilibrio mediante expansión de Taylor de primer orden en variables incrementales.

#### Problema de apertura
Un levitador magnético o un péndulo invertido tiene términos con \(\sin\theta\) o \(1/x^2\), por lo que no admite función de transferencia global. ¿Cómo obtienes un modelo lineal válido cerca del punto de operación?

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Linealización**.

**Ficha conceptual (las 5 preguntas clave para Linealización):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelado entrada-salida en \(s\) y diseño de lazos cerrados estables con especificaciones temporales/frecuenciales. |
| **Para qué sirve** | Lograr que una planta física siga la referencia con error acotado, rapidez y sin oscilar ni inestabilizarse. |
| **De dónde sale** | De combinar ecuaciones diferenciales de la planta con retroalimentación negativa y criterio de Nyquist/Routh. |
| **Por qué se aplica aquí** | Porque permite diseñar PID y compensadores matemáticamente antes de tocar el hardware. |
| **Cómo se comprueba** | Verificando polos cerrados en semiplano izquierdo, margen de fase positivo y error estacionario esperado. |


### Tema 1: La recta tangente como modelo

Para una función de una variable, la aproximación de Taylor de primer orden alrededor de \(x_0\) es

\[
\begin{aligned}
f(x) &\approx f(x_0) + \left.\frac{df}{dx}\right|_{x_0}(x-x_0)
\end{aligned}
\]

Si se define la desviación \(\Delta x=x-x_0\), el modelo lineal es

\[
\begin{aligned}
\Delta f &= f(x)-f(x_0) \approx K\,\Delta x, \qquad K=\left.\frac{df}{dx}\right|_{x_0}
\end{aligned}
\]

**Por qué se usa.** Un sistema lineal permite hablar de función de transferencia, polos y estabilidad. Un sistema no lineal no tiene \(G(s)\) global; solo tiene un modelo lineal válido alrededor de un punto.

**Cuándo falla.** Cuando la desviación es grande y la curva se aleja de la tangente. La linealización no es una verdad global: es una aproximación local.

**Caso multivariable.** Si \(f(x_1,\dots,x_n)\), cada derivada parcial aporta su coeficiente:

\[
\begin{aligned}
\Delta f &\approx \frac{\partial f}{\partial x_1}\Delta x_1+\cdots+\frac{\partial f}{\partial x_n}\Delta x_n
\end{aligned}
\]

### Tema 2: Tanque de Torricelli

El balance de volumen con salida por gravedad es

\[
\begin{aligned}
A\frac{dh}{dt} &= q_{in}-k\sqrt{h}
\end{aligned}
\]

**Punto de operación.** En equilibrio, \(\dot h=0\):

\[
\begin{aligned}
q_{in,0} &= k\sqrt{h_0}
\end{aligned}
\]

**Linealización.** Sea \(f(h,q)=q/A-(k/A)\sqrt h\). Las derivadas:

\[
\begin{aligned}
\left.\frac{\partial f}{\partial h}\right|_0 &= -\frac{k}{2A\sqrt{h_0}}, \qquad
\left.\frac{\partial f}{\partial q}\right|_0 = \frac{1}{A}
\end{aligned}
\]

Entonces

\[
\begin{aligned}
\frac{d\Delta h}{dt} &= -\frac{k}{2A\sqrt{h_0}}\Delta h+\frac{1}{A}\Delta q \\
\frac{\Delta H(s)}{\Delta Q(s)} &= \frac{1/A}{s+\frac{k}{2A\sqrt{h_0}}} = \frac{R}{RAs+1}
\end{aligned}
\]

con \(R=\dfrac{2\sqrt{h_0}}{k}\) y \(\tau=RA=\dfrac{2A\sqrt{h_0}}{k}\).

**Ejemplo resuelto.** \(A=1\,\text{m}^2\), \(k=0.5\,\text{m}^{5/2}/\text{s}\), \(h_0=4\,\text{m}\).

\[
\begin{aligned}
\tau &= \frac{2(1)(2)}{0.5} = 8\,\text{s} \\
G(s) &= \frac{1}{s+0.125}, \qquad G(0)=8
\end{aligned}
\]

Un aumento de \(0.01\,\text{m}^3/\text{s}\) en el caudal sube el nivel, en régimen, \(0.08\,\text{m}\).

#### Ejercicio 1 (Nivel 1 · Básico)

Linealiza \(f(x)=x^2\) alrededor de \(x_0=3\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Un levitador magnético o un péndulo invertido tiene términos con \(\sin\theta\) o \(1/x^2\), por lo que no admite función de transferencia global. ¿Cómo obtienes un model
- **Regla aplicada y por qué:** Función de transferencia en s, polos dominantes, Routh, LGR, Bode o Nyquist.
- **Desarrollo paso a paso:** \[
\begin{aligned}
f(3) &= 9, \qquad f'(3)=6 \\
f(x) &\approx 9+6(x-3) = 6x-9
\end{aligned}
\]

En \(x=3.1\), el modelo da \(9.6\); el valor real, \(9.61\). El error es \(0.01\).
- **Comprobación:** Confirma estabilidad en lazo cerrado y especificaciones (Mp, ts, ess).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

¿Por qué la linealización de \(\sqrt h\) no vale para \(h_0=0\)?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** ¿Por qué la linealización de \(\sqrt h\) no vale para \(h_0=0\)?
- **Regla aplicada y por qué:** Función de transferencia en s, polos dominantes, Routh, LGR, Bode o Nyquist.
- **Desarrollo paso a paso:** Porque la derivada \(k/(2A\sqrt{h_0})\) tiende a infinito. En \(h=0\) la tangente es vertical: el sistema pierde sensibilidad finita y el modelo lineal no existe. Físicamente, el tanque vacío tarda mucho en empezar a llenarse.
- **Comprobación:** Confirma estabilidad en lazo cerrado y especificaciones (Mp, ts, ess).

</details>

### Tema 3: Péndulo y linealización alrededor de dos equilibrios

La ecuación del péndulo es

\[
\begin{aligned}
\ddot\theta+\frac{g}{L}\sin\theta &= 0
\end{aligned}
\]

**Alrededor de \(\theta_0=0\)** (péndulo colgando). Con \(\sin\theta\approx\theta\):

\[
\begin{aligned}
\ddot\theta+\frac{g}{L}\theta &= 0 \implies \omega_n=\sqrt{\frac{g}{L}}
\end{aligned}
\]

Polos en \(\pm j\omega_n\): marginalmente estable, oscila sin decaer (sin fricción).

**Alrededor de \(\theta_0=\pi\)** (péndulo invertido). Sea \(\theta=\pi+\Delta\theta\). Como \(\sin(\pi+\Delta\theta)\approx-\Delta\theta\):

\[
\begin{aligned}
\Delta\ddot\theta-\frac{g}{L}\Delta\theta &= 0 \implies s^2-\frac{g}{L}=0 \implies s=\pm\sqrt{\frac{g}{L}}
\end{aligned}
\]

Un polo positivo: **inestable**. Cualquier desviación crece. Por eso el péndulo invertido necesita control activo.

#### Ejercicio 3 (Nivel 2 · Aplicación)

Para \(L=1\,\text{m}\), \(g=9.81\,\text{m/s}^2\), calcula la frecuencia de oscilación del péndulo colgando.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Para \(L=1\,\text{m}\), \(g=9.81\,\text{m/s}^2\), calcula la frecuencia de oscilación del péndulo colgando.
- **Regla aplicada y por qué:** Función de transferencia en s, polos dominantes, Routh, LGR, Bode o Nyquist.
- **Desarrollo paso a paso:** \[
\begin{aligned}
\omega_n &= \sqrt{9.81} = 3.132\,\text{rad/s} \\
f &= \frac{\omega_n}{2\pi} = 0.498\,\text{Hz}
\end{aligned}
\]

Periodo \(T=2\pi/\omega_n=2.006\,\text{s}\).
- **Comprobación:** Confirma estabilidad en lazo cerrado y especificaciones (Mp, ts, ess).

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Linealiza el tanque del ejemplo si el punto de operación sube a \(h_0=9\,\text{m}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Linealiza el tanque del ejemplo si el punto de operación sube a \(h_0=9\,\text{m}\).
- **Regla aplicada y por qué:** Función de transferencia en s, polos dominantes, Routh, LGR, Bode o Nyquist.
- **Desarrollo paso a paso:** \[
\begin{aligned}
\tau &= \frac{2(1)(3)}{0.5} = 12\,\text{s} \\
G(s) &= \frac{1}{s+1/12} = \frac{1}{s+0.0833}
\end{aligned}
\]

Más nivel implica más presión de salida, pero también más volumen que llenar: \(\tau\) sube de \(8\) a \(12\,\text{s}\) y la respuesta es más lenta. La ganancia de continua sube de \(8\) a \(12\).
- **Comprobación:** Confirma estabilidad en lazo cerrado y especificaciones (Mp, ts, ess).

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Un sistema tiene \(\dot x=-x^3+u\). Linealiza alrededor de \(x_0=1\), \(u_0=1\). ¿Es estable el modelo lineal?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Un sistema tiene \(\dot x=-x^3+u\). Linealiza alrededor de \(x_0=1\), \(u_0=1\). ¿Es estable el modelo lineal?
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\[
\begin{aligned}
f(x,u) &= -x^3+u \\
\left.\frac{\partial f}{\partial x}\right|_{(1,1)} &= -3x^2\big|_{1} = -3, \qquad
\left.\frac{\partial f}{\partial u}\right| = 1 \\
\Delta\dot x &= -3\Delta x+\Delta u
\end{aligned}
\]

Polo en \(s=-3\): estable. Alrededor de \(x_0=1\) el sistema vuelve al equilibrio tras una perturbación pequeña.

</details>

**Referencia de estudio:** Ogata, *Ingeniería de control moderna* (5ª ed.), Cap. 3; Nise, *Sistemas de control moderno*, Cap. 2.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 8](/curso/control-1/8) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 10](/curso/control-1/10).

