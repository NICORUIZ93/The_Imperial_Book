# Módulo 10: Introducción al espacio de estados

La función de transferencia dice qué sale para qué entra, pero no qué guarda el sistema por dentro. El espacio de estados sí: cada estado es una variable con memoria.

**Objetivo:** Representar sistemas lineales en matrices de estado \((A,B,C,D)\) y convertir entre espacio de estados y función de transferencia.

#### Problema de apertura
Para un sistema MIMO o con variables internas importantes (como corriente y velocidad a la vez), la función de transferencia esconde estados internos. ¿Cómo escribes todas las dinámicas de primer orden en forma matricial compacta?

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Introducción al espacio de estados**.

### Tema 1: La forma de espacio de estados

Un sistema lineal se escribe como un sistema de ecuaciones de primer orden:

\[
\begin{aligned}
\dot{\mathbf x} &= A\mathbf x+B u \\
y &= C\mathbf x+D u
\end{aligned}
\]

- \(\mathbf x\in\mathbb R^n\): vector de estados (la memoria del sistema).
- \(A\): cómo evolucionan los estados sin entrada.
- \(B\): cómo entra \(u\) a los estados.
- \(C\): qué combinación de estados se mide.
- \(D\): transmisión directa (cero en la mayoría de sistemas físicos).

**Por qué sirve.** Permite describir sistemas con varias entradas y salidas, acoplar subsistemas y diseñar controladores por realimentación de estados. Una ecuación de orden \(n\) se convierte en \(n\) ecuaciones de primer orden.

**Paso de una ecuación diferencial a estados.** Para \(\ddot y+3\dot y+2y=4u\), se eligen

\[
\begin{aligned}
x_1 &= y, \qquad x_2=\dot y
\end{aligned}
\]

Derivando:

\[
\begin{aligned}
\dot x_1 &= x_2 \\
\dot x_2 &= \ddot y = -2x_1-3x_2+4u
\end{aligned}
\]

En matrices:

\[
\begin{aligned}
A &= \begin{bmatrix}0&1\\-2&-3\end{bmatrix}, \quad
B = \begin{bmatrix}0\\4\end{bmatrix}, \quad
C = \begin{bmatrix}1&0\end{bmatrix}, \quad D=0
\end{aligned}
\]

**La elección no es única.** Otra base de estados da otras matrices, pero la misma \(G(s)\) y los mismos polos.

![Plano \(s\): los valores propios de \(A\) son los polos del sistema](/content/figures/control-1/geometria-polo.svg)

#### Procedimiento y ejemplo resuelto paso a paso (La forma de espacio de estados)

- **Paso 1 — Reduce al formato estándar del dominio:** En **La forma de espacio de estados**, expresa la planta o polinomio en su forma normalizada (ganancia DC \(K\), constante de tiempo \(\tau\), \(\omega_n, \zeta\) o matrices \((A,B,C,D)\)).
- **Paso 2 — Calcula polos, ceros o márgenes clave:** Aplica el criterio correspondiente (Routh, ángulo/magnitud, Bode, Nyquist o Ackermann) mostrando cada fila o término intermedio.
- **Paso 3 — Contrasta con las especificaciones de diseño:** Verifica estabilidad absoluta (todos los polos en \(\operatorname{Re}\{s\}<0\)) y desempeño (\(M_p, t_s, e_{ss}\)).

*Ejemplo rápido:* Dada la planta de prueba \(G(s)=\frac{4}{s+2}\) en lazo unitario, la función cerrada es \(T(s)=\frac{4}{s+6}\), el polo se mueve a \(s=-6\) (estable), \(\tau=1/6\,\text{s}\) y el valor estacionario ante escalón es \(T(0)=4/6=0.667\).

### Tema 2: De estados a función de transferencia

Transformando las ecuaciones de estado con condiciones iniciales nulas:

\[
\begin{aligned}
sX(s) &= AX(s)+BU(s) \implies (sI-A)X(s)=BU(s) \\
X(s) &= (sI-A)^{-1}BU(s) \\
Y(s) &= CX(s)+DU(s)
\end{aligned}
\]

Por tanto,

\[
\begin{aligned}
G(s) &= C(sI-A)^{-1}B+D
\end{aligned}
\]

**Por qué los polos son los valores propios de \(A\).** El denominador de \((sI-A)^{-1}\) es \(\det(sI-A)\), el polinomio característico de \(A\). Sus raíces son los valores propios y también los polos de \(G(s)\). Salvo cancelaciones polo-cero, ambos conjuntos coinciden.

**Ejemplo resuelto.** Para el sistema anterior:

\[
\begin{aligned}
sI-A &= \begin{bmatrix}s&-1\\2&s+3\end{bmatrix}, \qquad
\det(sI-A)=s(s+3)+2=s^2+3s+2 \\
(sI-A)^{-1} &= \frac{1}{s^2+3s+2}\begin{bmatrix}s+3&1\\-2&s\end{bmatrix} \\
C(sI-A)^{-1}B &= \begin{bmatrix}1&0\end{bmatrix}\frac{1}{s^2+3s+2}\begin{bmatrix}s+3&1\\-2&s\end{bmatrix}\begin{bmatrix}0\\4\end{bmatrix} \\
&= \frac{4}{s^2+3s+2}
\end{aligned}
\]

Los polos son \(-1\) y \(-2\), igual que los valores propios de \(A\).

#### Ejercicio 1 (Nivel 1 · Básico)

Escribe en espacio de estados \(\ddot y+5\dot y+6y=2u\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
x_1=y, \quad x_2=\dot y \\
A &= \begin{bmatrix}0&1\\-6&-5\end{bmatrix}, \quad
B=\begin{bmatrix}0\\2\end{bmatrix}, \quad
C=\begin{bmatrix}1&0\end{bmatrix}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

¿Cuántos estados necesita una ecuación de orden 4?

<details>
<summary>Ver solución paso a paso</summary>

Cuatro: \(y,\dot y,\ddot y,y^{(3)}\). Cada estado guarda una derivada y el sistema de primer orden queda de dimensión 4.

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Para \(A=\begin{bmatrix}0&1\\-6&-5\end{bmatrix}\), \(B=\begin{bmatrix}0\\1\end{bmatrix}\), \(C=\begin{bmatrix}1&0\end{bmatrix}\), calcula \(G(s)\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\det(sI-A) &= s(s+5)+6 = s^2+5s+6 \\
G(s) &= \frac{1}{s^2+5s+6}
\end{aligned}
\]

Polos en \(-2\) y \(-3\).

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Verifica la ganancia de continua del ejercicio anterior con \(G(0)\) y con \(C(-A)^{-1}B\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
G(0) &= \frac{1}{6} \\
-A &= \begin{bmatrix}0&-1\\6&5\end{bmatrix}, \qquad
(-A)^{-1} = \frac{1}{6}\begin{bmatrix}5&1\\-6&0\end{bmatrix} \\
C(-A)^{-1}B &= \begin{bmatrix}1&0\end{bmatrix}\frac{1}{6}\begin{bmatrix}5&-1\\6&0\end{bmatrix}\begin{bmatrix}0\\1\end{bmatrix} = \frac{1}{6}
\end{aligned}
\]

Coincide. \(\checkmark\)

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Un sistema tiene \(A=\begin{bmatrix}-2&0\\0&-5\end{bmatrix}\), \(B=\begin{bmatrix}1\\1\end{bmatrix}\), \(C=\begin{bmatrix}1&1\end{bmatrix}\). Halla \(G(s)\), sus polos y su ganancia de continua.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
(sI-A)^{-1} &= \begin{bmatrix}\frac{1}{s+2}&0\\0&\frac{1}{s+5}\end{bmatrix} \\
G(s) &= \frac{1}{s+2}+\frac{1}{s+5} = \frac{2s+7}{(s+2)(s+5)} \\
G(0) &= \frac{7}{10}=0.7
\end{aligned}
\]

Polos en \(-2\) y \(-5\): ambos estables.

</details>

**Referencia de estudio:** Ogata, *Ingeniería de control moderna* (5ª ed.), Cap. 3; Nise, *Sistemas de control moderno*, Cap. 3.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 9](/curso/control-1/9) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 11](/curso/control-1/11).
