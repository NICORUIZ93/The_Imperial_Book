# Módulo 25: Método algebraico de diseño

Vas a igualar la función de transferencia del lazo cerrado a un modelo deseado y a resolver la ecuación polinomial que da el controlador.

**Objetivo:** Sintetizar controladores polinomiales por igualación de modelos (asignación algebraica de polinomios cerrados) resolviendo la ecuación diofántica.

#### Problema de apertura
En lugar de tantear valores en el lugar de las raíces o en Bode, quieres imponer un polinomio característico exacto de orden superior mediante un controlador racional \(C(s) = B_c(s)/A_c(s)\).

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Método algebraico de diseño**.

### Tema 1: Igualación de modelos

Con planta \(G(s)=\dfrac{B(s)}{A(s)}\) y controlador \(C(s)=\dfrac{Q(s)}{P(s)}\), el lazo cerrado unitario es

\[
\begin{aligned}
T(s) &= \frac{BQ}{AP+BQ}
\end{aligned}
\]

Si se desea \(T_d(s)\), se despeja el controlador:

\[
\begin{aligned}
T_d &= \frac{CG}{1+CG} \implies C = \frac{T_d}{G(1-T_d)}
\end{aligned}
\]

**Cuándo el resultado es implementable.**
- \(C(s)\) debe ser propia o impropia solo en el caso de derivadores puros (no realizables).
- No se pueden cancelar polos o ceros inestables de \(G\): la cancelación no es física y deja modos ocultos.
- El grado relativo de \(T_d\) debe ser al menos el de \(G\).

**Ejemplo resuelto.** \(G(s)=\dfrac{1}{s+1}\), \(T_d=\dfrac{16}{s^2+4s+16}\).

\[
\begin{aligned}
C(s) &= \frac{\frac{16}{s^2+4s+16}}{\frac{1}{s+1}\left(1-\frac{16}{s^2+4s+16}\right)} \\
&= \frac{16(s+1)}{s(s+4)}
\end{aligned}
\]

Es propia, con integrador. Verificación: \(CG=16/[s(s+4)]\); \(T=16/(s^2+4s+16)\). \(\checkmark\)

#### Ejercicio 1 (Nivel 1 · Básico)

¿Por qué no se puede cancelar un polo en \(s=+2\) con un cero del controlador?

<details>
<summary>Ver solución paso a paso</summary>

Porque la cancelación no elimina el modo inestable: sigue presente en la dinámica interna. Ante una perturbación o condición inicial, \(e^{2t}\) crece aunque no aparezca en la función de transferencia entrada-salida. El sistema no es internamente estable.

</details>

### Tema 2: Ubicación de polos con la ecuación diofántica

**Fundamento teórico:** En **Ubicación de polos con la ecuación diofántica**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

Se elige un polinomio característico deseado \(D(s)\) y se resuelve

\[
\begin{aligned}
A(s)P(s)+B(s)Q(s) &= D(s)
\end{aligned}
\]

**Cómo se resuelve.** Se proponen \(P\) y \(Q\) con grados adecuados (normalmente \(\deg P=\deg A\), \(\deg Q<\deg A\)) y se igualan coeficientes.

**Ejemplo resuelto.** \(G=\dfrac{1}{s+1}\), \(D=s^2+4s+16\). Se elige \(P=s\) (integrador) y \(Q=q_1s+q_0\).

\[
\begin{aligned}
(s+1)s + 1(q_1s+q_0) &= s^2+(1+q_1)s+q_0 \\
&= s^2+4s+16 \\
q_1 &= 3, \qquad q_0=16 \\
C(s) &= \frac{3s+16}{s}
\end{aligned}
\]

El lazo cerrado queda \(T=\dfrac{3s+16}{s^2+4s+16}\): el denominador es el deseado, pero el numerador no es constante. El método de un parámetro no puede fijar numerador y denominador a la vez.

#### Ejercicio 2 (Nivel 2 · Aplicación)

Resuelve \(AP+BQ=D\) para \(A=s+2\), \(B=1\), \(D=s^2+6s+25\), con \(P=s\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
s(s+2)+Q &= s^2+6s+25 \\
Q &= 4s+25 \\
C(s) &= \frac{4s+25}{s}
\end{aligned}
\]

</details>

### Tema 3: Compensador de dos parámetros

Para fijar numerador y denominador se usan dos caminos:

\[
\begin{aligned}
U(s) &= \frac{Q(s)}{P(s)}R(s)-\frac{R_c(s)}{P(s)}Y(s)
\end{aligned}
\]

Entonces

\[
\begin{aligned}
T(s) &= \frac{BQ}{AP+BR_c}
\end{aligned}
\]

- \(Q\) fija el numerador (la forma de la respuesta).
- \(P\) y \(R_c\) fijan el denominador (los polos).

**Ejemplo resuelto.** Mismo \(G=1/(s+1)\), \(T_d=16/(s^2+4s+16)\). Se elige \(Q=16\) y \(P=s\). La ecuación del denominador es

\[
\begin{aligned}
(s+1)s + 1\cdot R_c &= s^2+4s+16 \\
R_c &= 3s+16
\end{aligned}
\]

El controlador es

\[
\begin{aligned}
U &= \frac{16}{s}R-\frac{3s+16}{s}Y
\end{aligned}
\]

Verificación: \(T=16/(s^2+4s+16)\). \(\checkmark\) Ahora el numerador es constante: no aparecen ceros que aumenten el sobrepico.

**Por qué el integrador va en \(P\) y no en \(Q\).** El integrador en \(P\) afecta a ambos caminos y garantiza error cero ante escalón. Si se pone en \(Q\), solo actúa sobre la referencia y no rechaza perturbaciones.

**Filtro de referencia \(M(s)\).** Si el numerador \(BQ\) agrega ceros indeseados, se antepone

\[
\begin{aligned}
T &= M(s)\frac{BQ}{D}
\end{aligned}
\]

y se elige \(M\) para cancelar esos ceros (si son estables) o para suavizar la referencia.

#### Ejercicio 3 (Nivel 2 · Aplicación)

Diseña un controlador de dos parámetros para \(G=1/(s+2)\) con \(T_d=9/(s^2+6s+9)\) y \(P=s\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
Q &= 9 \\
s(s+2)+R_c &= s^2+6s+9 \implies R_c=4s+9 \\
U &= \frac{9}{s}R-\frac{4s+9}{s}Y
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 3 · Tipo Parcial)

¿Qué condición debe cumplir \(T_d\) para que \(C=T_d/[G(1-T_d)]\) sea propia?

<details>
<summary>Ver solución paso a paso</summary>

El grado relativo de \(T_d\) debe ser mayor o igual que el de \(G\). Si \(T_d\) cae más rápido que \(G\) en alta frecuencia, \(C\) resulta impropia (más ceros que polos) y no se puede implementar sin derivadores puros.

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Para \(G=\dfrac{s+3}{(s+1)(s+2)}\), ¿se puede cancelar el cero \(-3\) con un polo del controlador? ¿Y el polo \(-1\)?

<details>
<summary>Ver solución paso a paso</summary>

El cero \(-3\) es estable y de fase mínima: se puede cancelar, aunque es preferible no hacerlo para conservar robustez. El polo \(-1\) también es estable, pero cancelarlo elimina el modo lento dominante; el lazo dependerá solo de \(-2\). Ninguna de las dos cancelaciones es inestable, pero ambas reducen la robustez ante errores de modelado.

</details>

**Referencia de estudio:** Ogata, *Ingeniería de control moderna* (5ª ed.), Cap. 9; Astrom & Murray, *Feedback Systems*, Cap. 7.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 26](/curso/control-1/26) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 28](/curso/control-1/28).
