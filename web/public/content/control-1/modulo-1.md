# Módulo 1: Ecuaciones diferenciales y función de transferencia

Vas a pasar de una ecuación diferencial a \(G(s)\), entender por qué \(G(s)\) no depende de la entrada, y resolver respuestas con y sin condiciones iniciales.

**Objetivo:** Deducir la función de transferencia \(G(s)=Y(s)/U(s)\) a partir de una ecuación diferencial lineal e identificar polos, ceros y ganancia DC.

#### Problema de apertura
Dos ingenieros modelan la misma suspensión automotriz con distintas condiciones iniciales: uno parte en reposo y otro con desplazamiento previo. ¿Por qué ambos obtienen exactamente la misma función de transferencia \(G(s)\)?

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Ecuaciones diferenciales y función de transferencia**.

**Ficha conceptual (las 5 preguntas clave para Ecuaciones diferenciales y función de transferencia):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelado entrada-salida en \(s\) y diseño de lazos cerrados estables con especificaciones temporales/frecuenciales. |
| **Para qué sirve** | Lograr que una planta física siga la referencia con error acotado, rapidez y sin oscilar ni inestabilizarse. |
| **De dónde sale** | De combinar ecuaciones diferenciales de la planta con retroalimentación negativa y criterio de Nyquist/Routh. |
| **Por qué se aplica aquí** | Porque permite diseñar PID y compensadores matemáticamente antes de tocar el hardware. |
| **Cómo se comprueba** | Verificando polos cerrados en semiplano izquierdo, margen de fase positivo y error estacionario esperado. |


### Tema 1: Qué es la función de transferencia

**De la ecuación diferencial a \(G(s)\).** Un sistema lineal e invariante en el tiempo (LTI) se describe por una ecuación diferencial con coeficientes constantes:

\[
\begin{aligned}
a_n y^{(n)} + \cdots + a_1\dot y + a_0 y &= b_m u^{(m)} + \cdots + b_1\dot u + b_0 u
\end{aligned}
\]

Aplicando Laplace con **condiciones iniciales nulas** (el pasado no cuenta: solo estudiamos cómo responde el sistema a la entrada):

\[
\begin{aligned}
\left(a_n s^n + \cdots + a_1 s + a_0\right)Y(s) &= \left(b_m s^m + \cdots + b_1 s + b_0\right)U(s)
\end{aligned}
\]

Despejando la razón salida/entrada:

\[
\begin{aligned}
G(s) &= \frac{Y(s)}{U(s)} = \frac{b_m s^m + \cdots + b_1 s + b_0}{a_n s^n + \cdots + a_1 s + a_0}
\end{aligned}
\]

**Por qué \(G(s)\) no depende de la entrada.** Porque es el cociente entre la transformada de la salida y la de la entrada; la entrada se cancela. \(G(s)\) describe solo el sistema: su dinámica interna.

**Polos, ceros y ganancia de continua.**
- **Polos:** raíces del denominador (modos naturales del sistema).
- **Ceros:** raíces del numerador (frecuencias que bloquean la transmisión).
- **Ganancia de continua:** \(G(0)\) si no hay polo en el origen.

**Respuesta al impulso.** Si \(u(t)=\delta(t)\), \(U(s)=1\), entonces \(Y(s)=G(s)\). La antitransformada de \(G(s)\) es la respuesta al impulso \(g(t)\). Por eso \(G(s)\) y \(g(t)\) contienen la misma información.

**Ejemplo 1: obtener \(G(s)\).** Para \(5\dot y + y = 3u\):

\[
\begin{aligned}
(5s+1)Y(s) &= 3U(s) \implies G(s) = \frac{3}{5s+1} = \frac{0.6}{s+0.2}
\end{aligned}
\]

Polo en \(s=-0.2\) (estable), ganancia de continua \(G(0)=3\).

**Ejemplo 2: respuesta al escalón.** Para \(\dot y + 4y = 8\) con \(y(0)=0\) y \(u(t)=1\) (escalón unitario, \(U(s)=1/s\)):

\[
\begin{aligned}
(s+4)Y(s) &= \frac{8}{s} \implies Y(s) = \frac{8}{s(s+4)} = \frac{2}{s} - \frac{2}{s+4} \\
y(t) &= 2\left(1-e^{-4t}\right), \qquad t\ge0
\end{aligned}
\]

Valor final: \(y(\infty)=2\). Comprobación por el teorema del valor final: \(\lim_{s\to0}sY(s)=8/4=2\). \(\checkmark\)

**Ejemplo 3: con condiciones iniciales.** Para \(\dot y + 4y = 8\), \(y(0)=1\):

\[
\begin{aligned}
sY(s)-1 + 4Y(s) &= \frac{8}{s} \\
(s+4)Y(s) &= \frac{8}{s}+1 = \frac{8+s}{s} \\
Y(s) &= \frac{s+8}{s(s+4)} = \frac{2}{s} + \frac{-1}{s+4} \\
y(t) &= 2 - e^{-4t}
\end{aligned}
\]

La condición inicial agrega un término transitorio \(e^{-4t}\); el valor final sigue siendo 2.

#### Ejercicio 1 (Nivel 1 · Básico)

Obtén \(G(s)\) de \(5\dot y + y = 3u\) e identifica polo y ganancia de continua.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Obtén \(G(s)\) de \(5\dot y + y = 3u\) e identifica polo y ganancia de continua. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Forma estándar del sistema en \(s\), polos dominantes y criterios de estabilidad clásica.
- **Desarrollo paso a paso:** \[
\begin{aligned}
5sY + Y &= 3U \implies (5s+1)Y = 3U \\
G(s) &= \frac{3}{5s+1} = \frac{0.6}{s+0.2} \\
\text{Polo: } &s=-0.2, \qquad G(0)=3
\end{aligned}
\]
- **Comprobación:** Verifica polos en semiplano izquierdo, margen de fase positivo y sentido físico de la ganancia.

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Resuelve \(\dot y + 4y = 8\) con \(y(0)=0\) y entrada escalón unitario.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve \(\dot y + 4y = 8\) con \(y(0)=0\) y entrada escalón unitario. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Forma estándar del sistema en \(s\), polos dominantes y criterios de estabilidad clásica.
- **Desarrollo paso a paso:** \[
\begin{aligned}
(s+4)Y &= \frac{8}{s} \implies Y = \frac{8}{s(s+4)} = \frac{2}{s}-\frac{2}{s+4} \\
y(t) &= 2 - 2e^{-4t} = 2(1-e^{-4t})
\end{aligned}
\]
- **Comprobación:** Verifica polos en semiplano izquierdo, margen de fase positivo y sentido físico de la ganancia.

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Halla \(G(s)\) y los polos de \(\ddot y + 6\dot y + 25y = 50u\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Halla \(G(s)\) y los polos de \(\ddot y + 6\dot y + 25y = 50u\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento:** \[
- **Paso 2 · Despeje y cálculo:** \begin{aligned}
- **Paso 3 · Despeje y cálculo:** (s^2+6s+25)Y &= 50U \implies G(s) = \frac{50}{s^2+6s+25} \\
- **Paso 4 · Resultado final:** s &= \frac{-6\pm\sqrt{36-100}}{2} = \frac{-6\pm j8}{2} = -3\pm j4 \end{aligned} \] Polos complejos conjugados: estable y subamortiguado.
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Para \(\dot y + 4y = 8\) con \(y(0)=1\), halla \(y(t)\) y verifica \(y(\infty)=2\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para \(\dot y + 4y = 8\) con \(y(0)=1\), **TE PIDEN:** halla \(y(t)\) y verifica \(y(\infty)=2\).
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento:** \[
- **Paso 2 · Despeje y cálculo:** \begin{aligned}
- **Paso 3 · Despeje y cálculo:** (s+4)Y - 1 &= \frac{8}{s} \implies Y = \frac{s+8}{s(s+4)} = \frac{2}{s}-\frac{1}{s+4} \\
- **Paso 4 · Resultado final:** y(t) &= 2 - e^{-4t} \\ y(0) &= 2-1=1 \;\checkmark, \qquad y(\infty)=2 \;\checkmark \end{aligned} \]
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Un sistema tiene \(G(s)=\frac{10}{s^2+3s+2}\). Halla la respuesta al escalón unitario y su valor final.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Mapa de la pregunta — TE DAN:** Un sistema tiene \(G(s)=\frac{10}{s^2+3s+2}\). Halla la respuesta al escalón unitario y su valor final.
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\[
\begin{aligned}
Y(s) &= \frac{10}{s(s+1)(s+2)} = \frac{A}{s}+\frac{B}{s+1}+\frac{C}{s+2} \\
A &= \left.\frac{10}{(s+1)(s+2)}\right|_{s=0} = \frac{10}{2}=5 \\
B &= \left.\frac{10}{s(s+2)}\right|_{s=-1} = \frac{10}{(-1)(1)}=-10 \\
C &= \left.\frac{10}{s(s+1)}\right|_{s=-2} = \frac{10}{(-2)(-1)}=5 \\
y(t) &= 5 - 10e^{-t} + 5e^{-2t} \\
y(\infty) &= 5 \quad (\text{coincide con }G(0)=10/2=5)
\end{aligned}
\]
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

**Referencia de estudio:** Ogata, *Ingeniería de control moderna* (5ª ed.), Cap. 2; Nise, *Sistemas de control moderno*, Cap. 2.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 3](/curso/control-1/3) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 5](/curso/control-1/5).
