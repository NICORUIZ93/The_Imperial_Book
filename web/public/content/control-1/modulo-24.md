# Módulo 24: Observadores de estado

Si no puedes medir todos los estados, los estimas. Aquí deduces el observador de Luenberger, eliges su velocidad y compruebas que no arruina el controlador.

**Objetivo:** Diseñar un observador de estado de orden completo \(\hat{x}\) con matriz \(L\) y aplicar el principio de separación para combinar controlador y observador.

#### Problema de apertura
Tu ley de control \(u = -Kx\) necesita los 3 estados, pero en la máquina real solo hay un sensor para la salida \(y\). ¿Cómo reconstruyes los estados faltantes en tiempo real?

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Observadores de estado**.

### Tema 1: El observador de orden completo

Se copia el modelo y se corrige con la diferencia entre la salida medida y la estimada:

\[
\begin{aligned}
\dot{\hat x} &= A\hat x+Bu+L(y-C\hat x) \\
\hat y &= C\hat x
\end{aligned}
\]

**De dónde sale el error.** Define \(e=x-\hat x\). Restando las ecuaciones:

\[
\begin{aligned}
\dot e &= Ax-\left(A\hat x+Bu+L(Cx-C\hat x)\right) \\
&= (A-LC)e
\end{aligned}
\]

La entrada \(u\) se cancela: el error del observador no depende de la entrada, solo de \(A-LC\). Si los valores propios de \(A-LC\) tienen parte real negativa, el error tiende a cero.

**Por qué recibe \(u\).** Porque el observador simula la planta; necesita la misma entrada para predecir la evolución. Sin \(u\), el modelo se desviaría aunque la salida fuera perfecta.

**Condición.** El par \((A,C)\) debe ser observable. Si no, hay estados que el error no puede corregir.

#### Procedimiento y ejemplo resuelto paso a paso (El observador de orden completo)

- **Paso 1 — Reduce al formato estándar del dominio:** En **El observador de orden completo**, expresa la planta o polinomio en su forma normalizada (ganancia DC \(K\), constante de tiempo \(\tau\), \(\omega_n, \zeta\) o matrices \((A,B,C,D)\)).
- **Paso 2 — Calcula polos, ceros o márgenes clave:** Aplica el criterio correspondiente (Routh, ángulo/magnitud, Bode, Nyquist o Ackermann) mostrando cada fila o término intermedio.
- **Paso 3 — Contrasta con las especificaciones de diseño:** Verifica estabilidad absoluta (todos los polos en \(\operatorname{Re}\{s\}<0\)) y desempeño (\(M_p, t_s, e_{ss}\)).

*Ejemplo rápido:* Dada la planta de prueba \(G(s)=\frac{4}{s+2}\) en lazo unitario, la función cerrada es \(T(s)=\frac{4}{s+6}\), el polo se mueve a \(s=-6\) (estable), \(\tau=1/6\,\text{s}\) y el valor estacionario ante escalón es \(T(0)=4/6=0.667\).

### Tema 2: Elegir la velocidad del observador

Los polos del observador son los valores propios de \(A-LC\). Se eligen más rápidos que los del controlador:

\[
\begin{aligned}
|\operatorname{Re}(s_{\text{obs}})| &\approx (2\text{ a }5)\,|\operatorname{Re}(s_{\text{ctrl}})|
\end{aligned}
\]

**Por qué no infinitamente rápido.** Un observador muy rápido tiene ganancias \(L\) grandes y amplifica el ruido de medición. Además, en tiempo discreto puede volverse numéricamente inestable.

**Ejemplo resuelto.** \(A=\begin{bmatrix}0&1\\-2&-3\end{bmatrix}\), \(C=\begin{bmatrix}1&0\end{bmatrix}\). Polos deseados del observador: \(-10,-10\).

\[
\begin{aligned}
A-LC &= \begin{bmatrix}-l_1&1\\-2-l_2&-3\end{bmatrix} \\
\det(sI-A+LC) &= s^2+(3+l_1)s+(3l_1+2+l_2)
\end{aligned}
\]

Igualando con \((s+10)^2=s^2+20s+100\):

\[
\begin{aligned}
3+l_1 &= 20 \implies l_1=17 \\
3(17)+2+l_2 &= 100 \implies l_2=47 \\
L &= \begin{bmatrix}17\\47\end{bmatrix}
\end{aligned}
\]

**Por dualidad.** Colocar los polos de \(A-LC\) es lo mismo que colocar los de \(A^T-C^TL^T\) con entrada \(C^T\). Se puede usar la fórmula de Ackermann con \((A^T,C^T)\).

![Error de estimación con un observador rápido y uno lento](/content/figures/control-1/observador-error.svg)

#### Ejercicio 1 (Nivel 1 · Básico)

¿Qué pasa si el observador es más lento que el controlador?

<details>
<summary>Ver solución paso a paso</summary>

El error de estimación tarda más en desaparecer que la dinámica de control. El controlador actúa con estados estimados incorrectos y la respuesta real se degrada: puede oscilar o volverse inestable aunque el controlador ideal fuera estable.

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

¿Por qué el error del observador no depende de \(u\)?

<details>
<summary>Ver solución paso a paso</summary>

Porque \(u\) entra igual en la planta y en el observador. Al restar, el término \(Bu\) se cancela. El error solo depende de la diferencia de estados y de la corrección \(L(y-C\hat x)\).

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Para el ejemplo, coloca el observador en \(-6,-6\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
s^2+12s+36 &: 3+l_1=12 \implies l_1=9 \\
3(9)+2+l_2 &= 36 \implies l_2=7 \\
L &= \begin{bmatrix}9\\7\end{bmatrix}
\end{aligned}
\]

</details>

### Tema 3: Controlador con observador

Se usa \(u=-K\hat x\). El sistema completo tiene estado \(\begin{bmatrix}x\\e\end{bmatrix}\):

\[
\begin{aligned}
\begin{bmatrix}\dot x\\\dot e\end{bmatrix} &=
\begin{bmatrix}A-BK & BK\\0 & A-LC\end{bmatrix}
\begin{bmatrix}x\\e\end{bmatrix}
\end{aligned}
\]

La matriz es triangular por bloques, así que sus valores propios son la unión de los del controlador y los del observador:

\[
\begin{aligned}
\operatorname{eig} &= \operatorname{eig}(A-BK)\cup\operatorname{eig}(A-LC)
\end{aligned}
\]

Esto es el **principio de separación**: se diseñan \(K\) y \(L\) por separado y el sistema completo es estable si ambos lo son.

**Compensador equivalente.** La dinámica desde \(y\) hasta \(u\) es

\[
\begin{aligned}
G_c(s) &= K(sI-A+BK+LC)^{-1}L
\end{aligned}
\]

Es un controlador dinámico del mismo orden que la planta. Sus polos son los del observador; sus ceros dependen de \(K\).

**Ejemplo resuelto (continuación).** Del módulo 25, \(K=\begin{bmatrix}23&3\end{bmatrix}\) coloca el controlador en \(-3\pm j4\). Aquí, \(L=\begin{bmatrix}17\\47\end{bmatrix}\) coloca el observador en \(-10,-10\). El lazo completo tiene polos \(-3\pm j4,-10,-10\): estable.

#### Ejercicio 4 (Nivel 2 · Aplicación)

¿Los polos del observador aparecen en la respuesta entrada-salida del lazo completo?

<details>
<summary>Ver solución paso a paso</summary>

No. La función de transferencia desde \(r\) hasta \(y\) cancela los modos del observador con los ceros del compensador. Pero el error de estimación sí contiene esos modos: si hay ruido o condiciones iniciales, se ven en la señal interna aunque no en la salida de referencia.

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Diseña \(K\) y \(L\) para \(A=\begin{bmatrix}0&1\\-6&-5\end{bmatrix}\), \(B=\begin{bmatrix}0\\1\end{bmatrix}\), \(C=\begin{bmatrix}1&0\end{bmatrix}\), con controlador en \(-4\pm j4\) y observador en \(-16,-16\).

<details>
<summary>Ver solución paso a paso</summary>

Controlador:

\[
\begin{aligned}
(s+4)^2+16 &= s^2+8s+32 \\
A-BK &= \begin{bmatrix}0&1\\-6-k_1&-5-k_2\end{bmatrix} \\
5+k_2 &= 8 \implies k_2=3 \\
6+k_1 &= 32 \implies k_1=26 \\
K &= \begin{bmatrix}26&3\end{bmatrix}
\end{aligned}
\]

Observador:

\[
\begin{aligned}
(s+16)^2 &= s^2+32s+256 \\
A-LC &= \begin{bmatrix}-l_1&1\\-6-l_2&-5\end{bmatrix} \\
5+l_1 &= 32 \implies l_1=27 \\
5(27)+6+l_2 &= 256 \implies l_2=115 \\
L &= \begin{bmatrix}27\\115\end{bmatrix}
\end{aligned}
\]

Polos completos: \(-4\pm j4,-16,-16\). Estable.

</details>

**Referencia de estudio:** Ogata, *Ingeniería de control moderna* (5ª ed.), Cap. 9; Nise, *Sistemas de control moderno*, Cap. 12.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 25](/curso/control-1/25) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 27](/curso/control-1/27).
