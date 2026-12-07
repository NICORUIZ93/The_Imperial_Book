# Módulo 25: Controlabilidad, observabilidad y ubicación de polos

Vas a decidir si un sistema se puede controlar y observar, y a calcular la ganancia \(K\) que coloca sus polos donde quieras.

**Objetivo:** Verificar controlabilidad y observabilidad mediante matrices de rango y diseñar ganancia de realimentación de estados \(u = -Kx\) por asignación de polos (Ackermann).

#### Problema de apertura
Con una sola entrada \(u\) quieres ubicar arbitrariamente **todos** los polos de un sistema de orden 3. ¿Cuándo es físicamente posible mover todos los modos internos y cómo calculas el vector \(K\)?

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Controlabilidad, observabilidad y ubicación de polos**.

### Tema 1: Controlabilidad

**Fundamento teórico:** En **Controlabilidad**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

Un sistema es **controlable** si la entrada puede llevar cualquier estado inicial al origen en tiempo finito. Se comprueba con la matriz de controlabilidad:

\[
\begin{aligned}
\mathcal C &= \begin{bmatrix}B & AB & A^2B & \cdots & A^{n-1}B\end{bmatrix}
\end{aligned}
\]

El sistema es controlable si

\[
\begin{aligned}
\operatorname{rango}(\mathcal C) &= n
\end{aligned}
\]

**Por qué.** Cada columna \(A^kB\) dice en qué dirección se puede mover el estado con la entrada y sus derivadas. Si faltan direcciones, hay un subespacio que la entrada nunca alcanza.

**Ejemplo resuelto.** \(A=\begin{bmatrix}0&1\\-2&-3\end{bmatrix}\), \(B=\begin{bmatrix}0\\1\end{bmatrix}\).

\[
\begin{aligned}
AB &= \begin{bmatrix}0&1\\-2&-3\end{bmatrix}\begin{bmatrix}0\\1\end{bmatrix} = \begin{bmatrix}1\\-3\end{bmatrix} \\
\mathcal C &= \begin{bmatrix}0&1\\1&-3\end{bmatrix}, \qquad \det=-1\ne0
\end{aligned}
\]

Rango 2: controlable.

#### Ejercicio 1 (Nivel 1 · Básico)

¿Qué indica que \(\operatorname{rango}(\mathcal C)<n\)?

<details>
<summary>Ver solución paso a paso</summary>

Que hay estados que la entrada no puede alcanzar: el sistema no es controlable. Ninguna realimentación de estados puede mover los polos asociados a ese subespacio.

</details>

### Tema 2: Observabilidad

**Fundamento teórico:** En **Observabilidad**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

Un sistema es **observable** si el estado inicial se puede reconstruir a partir de la salida y la entrada. Se comprueba con

\[
\begin{aligned}
\mathcal O &= \begin{bmatrix}C\\CA\\CA^2\\\vdots\\CA^{n-1}\end{bmatrix}, \qquad \operatorname{rango}(\mathcal O)=n
\end{aligned}
\]

**Por qué.** La salida y sus derivadas son \(y=Cx\), \(\dot y=CAx\), etc. Si esas combinaciones no permiten despejar \(x\), hay estados invisibles.

**Ejemplo resuelto.** \(A=\begin{bmatrix}0&1\\-6&-5\end{bmatrix}\), \(C=\begin{bmatrix}c&1\end{bmatrix}\).

\[
\begin{aligned}
CA &= \begin{bmatrix}c&1\end{bmatrix}\begin{bmatrix}0&1\\-6&-5\end{bmatrix} = \begin{bmatrix}-6&c-5\end{bmatrix} \\
\mathcal O &= \begin{bmatrix}c&1\\-6&c-5\end{bmatrix} \\
\det &= c(c-5)+6 = c^2-5c+6=(c-2)(c-3)
\end{aligned}
\]

No observable si \(c=2\) o \(c=3\).

#### Ejercicio 2 (Nivel 1 · Básico)

¿Controlabilidad y observabilidad son la misma propiedad?

<details>
<summary>Ver solución paso a paso</summary>

No. Controlabilidad se refiere a la entrada (\(B\)); observabilidad, a la salida (\(C\)). Un sistema puede ser controlable y no observable, o al revés.

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Estudia la observabilidad de \(A=\begin{bmatrix}0&1\\-2&-3\end{bmatrix}\), \(C=\begin{bmatrix}1&0\end{bmatrix}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
CA &= \begin{bmatrix}0&1\end{bmatrix} \\
\mathcal O &= \begin{bmatrix}1&0\\0&1\end{bmatrix}, \qquad \det=1
\end{aligned}
\]

Rango 2: observable.

</details>

### Tema 3: Ubicación de polos por realimentación de estados

Con \(u=-Kx\), la dinámica del lazo cerrado es

\[
\begin{aligned}
\dot x &= (A-BK)x
\end{aligned}
\]

Los polos son los valores propios de \(A-BK\). Si el sistema es controlable, se pueden colocar arbitrariamente.

**Método por coeficientes.** Se escribe el polinomio deseado y se iguala con \(\det(sI-A+BK)\).

**Ejemplo resuelto.** Coloca los polos de \(A=\begin{bmatrix}0&1\\-2&-3\end{bmatrix}\), \(B=\begin{bmatrix}0\\1\end{bmatrix}\) en \(-3\pm j4\).

Polinomio deseado:

\[
\begin{aligned}
(s+3)^2+16 &= s^2+6s+25
\end{aligned}
\]

Con \(K=\begin{bmatrix}k_1&k_2\end{bmatrix}\):

\[
\begin{aligned}
A-BK &= \begin{bmatrix}0&1\\-2-k_1&-3-k_2\end{bmatrix} \\
\det(sI-A+BK) &= s^2+(3+k_2)s+(2+k_1)
\end{aligned}
\]

Igualando:

\[
\begin{aligned}
3+k_2 &= 6 \implies k_2=3 \\
2+k_1 &= 25 \implies k_1=23 \\
K &= \begin{bmatrix}23&3\end{bmatrix}
\end{aligned}
\]

**Fórmula de Ackermann.** Para no expandir el determinante:

\[
\begin{aligned}
K &= \begin{bmatrix}0&\cdots&0&1\end{bmatrix}\mathcal C^{-1}\phi(A)
\end{aligned}
\]

con \(\phi(s)\) el polinomio deseado y \(\mathcal C\) la matriz de controlabilidad.

**Ganancia de referencia.** Para que la salida siga un escalón con error cero:

\[
\begin{aligned}
N &= \frac{1}{C(-A+BK)^{-1}B}
\end{aligned}
\]

y se aplica \(u=Nr-Kx\).

**Ejemplo resuelto (continuación).** Con \(K=[23\;\;3]\):

\[
\begin{aligned}
-A+BK &= \begin{bmatrix}0&-1\\25&6\end{bmatrix} \\
(-A+BK)^{-1} &= \frac{1}{25}\begin{bmatrix}6&1\\-25&0\end{bmatrix} \\
C(-A+BK)^{-1}B &= \begin{bmatrix}1&0\end{bmatrix}\frac{1}{25}\begin{bmatrix}6&1\\-25&0\end{bmatrix}\begin{bmatrix}0\\1\end{bmatrix} = \frac{1}{25} \\
N &= 25
\end{aligned}
\]

#### Ejercicio 4 (Nivel 2 · Aplicación)

Para el mismo sistema, coloca los polos en \(-2\) y \(-4\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
(s+2)(s+4) &= s^2+6s+8 \\
3+k_2 &= 6 \implies k_2=3 \\
2+k_1 &= 8 \implies k_1=6 \\
K &= \begin{bmatrix}6&3\end{bmatrix}
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Un sistema tiene \(A=\begin{bmatrix}0&1\\-6&-5\end{bmatrix}\), \(B=\begin{bmatrix}0\\1\end{bmatrix}\). Verifica controlabilidad y halla \(K\) para polos en \(-10,-10\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
AB &= \begin{bmatrix}1\\-5\end{bmatrix}, \qquad
\mathcal C=\begin{bmatrix}0&1\\1&-5\end{bmatrix}, \quad \det=-1
\end{aligned}
\]

Controlable. Polinomio deseado: \((s+10)^2=s^2+20s+100\).

\[
\begin{aligned}
A-BK &= \begin{bmatrix}0&1\\-6-k_1&-5-k_2\end{bmatrix} \\
s^2+(5+k_2)s+(6+k_1) &= s^2+20s+100 \\
k_2 &= 15, \qquad k_1=94 \\
K &= \begin{bmatrix}94&15\end{bmatrix}
\end{aligned}
\]

</details>

**Referencia de estudio:** Ogata, *Ingeniería de control moderna* (5ª ed.), Cap. 9; Nise, *Sistemas de control moderno*, Cap. 12.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 24](/curso/control-1/24) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 26](/curso/control-1/26).
