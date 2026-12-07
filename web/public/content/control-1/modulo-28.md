# Módulo 28: Anexo de evaluación — Simulacro y formulario

Un examen de práctica de siete puntos y el formulario mínimo para resolverlo. Cronométrate: 90 minutos.

**Objetivo:** Ejecutar un simulacro cronometrado de bloques, Laplace, estabilidad y respuesta temporal verificando cada fórmula clave con su condición de validez.

#### Problema de apertura
Tienes 60 minutos para resolver una batería representativa de los primeros bloques del curso sin consultar apuntes paso a paso, identificando tus propios cuellos de botella.

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Simulacro y formulario**.

### Tema 1: Simulacro con solución

**Fundamento teórico:** En **Simulacro con solución**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

#### Ejercicio 1 (Nivel 1 · Básico)

Halla las raíces de \(s^2+4s+29\) y su módulo.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
s &= \frac{-4\pm\sqrt{16-116}}{2} = \frac{-4\pm j10}{2} = -2\pm j5 \\
|s| &= \sqrt{4+25}=\sqrt{29}=5.385
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Antitransforma \(F(s)=\dfrac{6}{s(s+3)}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
F(s) &= \frac{2}{s}-\frac{2}{s+3} \implies f(t)=2\left(1-e^{-3t}\right)
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Obtén \(G(s)\) de \(2\ddot y+3\dot y+y=4u\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
(2s^2+3s+1)Y &= 4U \implies G(s)=\frac{4}{2s^2+3s+1} = \frac{2}{(s+1)(s+0.5)}
\end{aligned}
\]

Polos en \(-1\) y \(-0.5\): estable.

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Un primer orden \(G(s)=\dfrac{5e^{-0.2s}}{0.8s+1}\) recibe un escalón de 4. Halla el valor final y el tiempo al 95%.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
y_\infty &= 5(4)=20 \\
t_{95} &= T+3\tau = 0.2+2.4=2.6\,\text{s}
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 2 · Aplicación)

Para \(G(s)=\dfrac{25}{s^2+4s+25}\), calcula \(M_p\), \(t_p\) y \(t_s\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\omega_n &= 5, \qquad \zeta=\frac{4}{2(5)}=0.4 \\
M_p &= e^{-\pi(0.4)/\sqrt{0.84}}=25.4\% \\
\omega_d &= 5\sqrt{0.84}=4.583 \implies t_p=\frac{\pi}{4.583}=0.686\,\text{s} \\
t_s &\approx \frac{4}{5(0.4)}=2\,\text{s}
\end{aligned}
\]

</details>

#### Ejercicio 6 (Nivel 2 · Aplicación)

Para \(G(s)=\dfrac{20}{s(s+2)}\), halla el error ante rampa unitaria.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
K_v &= \lim_{s\to0}sG(s)=\frac{20}{2}=10 \\
e_{ss} &= \frac{1}{10}=0.1
\end{aligned}
\]

</details>

#### Ejercicio 7 (Nivel 3 · Tipo Parcial)

Halla el rango de \(K\) para que \(\dfrac{K}{s(s+1)(s+4)}\) sea estable en lazo cerrado.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
1+G &= \frac{s(s+1)(s+4)+K}{s(s+1)(s+4)} = \frac{s^3+5s^2+4s+K}{s(s+1)(s+4)} \\
s^3 &: 1 \quad 4 \\
s^2 &: 5 \quad K \\
s^1 &: \frac{20-K}{5} \\
s^0 &: K
\end{aligned}
\]

Estable si \(0<K<20\).

</details>

#### Procedimiento y ejemplo resuelto paso a paso (Simulacro con solución)

- **Paso 1 — Reduce al formato estándar del dominio:** En **Simulacro con solución**, expresa la planta o polinomio en su forma normalizada (ganancia DC \(K\), constante de tiempo \(\tau\), \(\omega_n, \zeta\) o matrices \((A,B,C,D)\)).
- **Paso 2 — Calcula polos, ceros o márgenes clave:** Aplica el criterio correspondiente (Routh, ángulo/magnitud, Bode, Nyquist o Ackermann) mostrando cada fila o término intermedio.
- **Paso 3 — Contrasta con las especificaciones de diseño:** Verifica estabilidad absoluta (todos los polos en \(\operatorname{Re}\{s\}<0\)) y desempeño (\(M_p, t_s, e_{ss}\)).

*Ejemplo rápido:* Dada la planta de prueba \(G(s)=\frac{4}{s+2}\) en lazo unitario, la función cerrada es \(T(s)=\frac{4}{s+6}\), el polo se mueve a \(s=-6\) (estable), \(\tau=1/6\,\text{s}\) y el valor estacionario ante escalón es \(T(0)=4/6=0.667\).

### Tema 2: Formulario completo

**Transformadas**

\[
\begin{aligned}
\mathcal{L}\{1\}&=\frac1s, \quad \mathcal{L}\{t\}=\frac{1}{s^2}, \quad \mathcal{L}\{e^{-at}\}=\frac{1}{s+a} \\
\mathcal{L}\{\sin\omega t\}&=\frac{\omega}{s^2+\omega^2}, \quad
\mathcal{L}\{\cos\omega t\}=\frac{s}{s^2+\omega^2} \\
\mathcal{L}\{e^{-at}\sin\omega t\}&=\frac{\omega}{(s+a)^2+\omega^2}, \quad
\mathcal{L}\{e^{-at}\cos\omega t\}=\frac{s+a}{(s+a)^2+\omega^2} \\
\mathcal{L}\{f'\}&=sF(s)-f(0^-), \quad \mathcal{L}\{f''\}=s^2F-sf(0^-)-f'(0^-)
\end{aligned}
\]

**Primer orden** \(G=\dfrac{K}{\tau s+1}\):

\[
\begin{aligned}
y(t)&=AK\left(1-e^{-t/\tau}\right), \quad y(\tau)=0.632AK, \quad t_s\approx4\tau
\end{aligned}
\]

**Segundo orden** \(G=\dfrac{K\omega_n^2}{s^2+2\zeta\omega_n s+\omega_n^2}\):

\[
\begin{aligned}
s&=-\zeta\omega_n\pm j\omega_n\sqrt{1-\zeta^2}, \quad \omega_d=\omega_n\sqrt{1-\zeta^2} \\
M_p&=e^{-\pi\zeta/\sqrt{1-\zeta^2}}, \quad t_p=\frac{\pi}{\omega_d}, \quad t_s\approx\frac{4}{\zeta\omega_n}, \quad t_r=\frac{\pi-\arccos\zeta}{\omega_d}
\end{aligned}
\]

**Error estacionario**

\[
\begin{aligned}
e_{ss}&=\lim_{s\to0}\frac{sR(s)}{1+G(s)} \\
K_p&=G(0), \quad K_v=\lim_{s\to0}sG(s), \quad K_a=\lim_{s\to0}s^2G(s)
\end{aligned}
\]

**Routh** \(b_1=\dfrac{a_{n-1}a_{n-2}-a_na_{n-3}}{a_{n-1}}\). Estable si no hay cambios de signo en la primera columna.

**Bode**

\[
\begin{aligned}
|G|_{\text{dB}}&=20\log|G|, \qquad \text{MF}=180^\circ+\angle L(j\omega_{gc}), \qquad \text{MG}=-20\log|L(j\omega_{pc})|
\end{aligned}
\]

**PID**

\[
\begin{aligned}
C(s)&=K_p+\frac{K_i}{s}+K_ds=K_p\left(1+\frac{1}{T_i s}+T_ds\right) \\
\text{ZN lazo cerrado: }& K_p=0.6K_u, \quad T_i=0.5T_u, \quad T_d=0.125T_u \\
\text{ZN curva: }& K_p=\frac{1.2\tau}{KL}, \quad T_i=2L, \quad T_d=0.5L
\end{aligned}
\]

**Casos límite para verificar**

- \(s=0\): continua (condensador abierto, inductor corto).
- \(t\to\infty\): valor final solo si todos los polos de \(sY(s)\) están a la izquierda.
- \(\omega\to0\): Bode con pendiente dada por el número de integradores.

**Referencia de estudio:** formulario propio del curso; Ogata, *Ingeniería de control moderna* (5ª ed.), caps. 2–8.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 21](/curso/control-1/21) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 23](/curso/control-1/23).

#### Procedimiento y ejemplo resuelto paso a paso (Formulario completo)

- **Paso 1 — Reduce al formato estándar del dominio:** En **Formulario completo**, expresa la planta o polinomio en su forma normalizada (ganancia DC \(K\), constante de tiempo \(\tau\), \(\omega_n, \zeta\) o matrices \((A,B,C,D)\)).
- **Paso 2 — Calcula polos, ceros o márgenes clave:** Aplica el criterio correspondiente (Routh, ángulo/magnitud, Bode, Nyquist o Ackermann) mostrando cada fila o término intermedio.
- **Paso 3 — Contrasta con las especificaciones de diseño:** Verifica estabilidad absoluta (todos los polos en \(\operatorname{Re}\{s\}<0\)) y desempeño (\(M_p, t_s, e_{ss}\)).

*Ejemplo rápido:* Dada la planta de prueba \(G(s)=\frac{4}{s+2}\) en lazo unitario, la función cerrada es \(T(s)=\frac{4}{s+6}\), el polo se mueve a \(s=-6\) (estable), \(\tau=1/6\,\text{s}\) y el valor estacionario ante escalón es \(T(0)=4/6=0.667\).

