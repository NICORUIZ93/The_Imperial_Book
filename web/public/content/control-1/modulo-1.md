# Módulo 1: Números complejos

Los polos de un sistema subamortiguado son complejos. Aquí deduces por qué aparecen, cómo se opera con ellos y qué significan su módulo y su ángulo.

**Objetivo:** Convertir polos y raíces complejas entre forma rectangular, polar y exponencial para calcular magnitud, ángulo y frecuencia de oscilación.

#### Problema de apertura
Al resolver la ecuación característica de un circuito RLC aparece \(s^2 + 4s + 13 = 0\). Sus raíces no están en la recta real: ¿cómo lees en \(s = -2 \pm j3\) qué tan rápido se apaga la respuesta y a qué frecuencia oscila?

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Números complejos**.

### Tema 1: De dónde salen los números complejos

La ecuación \(x^2+1=0\) no tiene solución real: ningún número real al cuadrado da \(-1\). Para resolverla se define la unidad imaginaria:

\[
\begin{aligned}
j^2 &= -1, \qquad z = a + jb
\end{aligned}
\]

\(a=\operatorname{Re}(z)\) es la parte real y \(b=\operatorname{Im}(z)\) la imaginaria. Un número complejo es un punto del plano: \(a\) en el eje horizontal y \(b\) en el vertical.

**Por qué los polos complejos vienen en parejas conjugadas.** Si un polinomio tiene coeficientes reales y \(z\) es raíz, entonces \(\bar z\) también lo es. La razón: conjugar no cambia los coeficientes,

\[
\begin{aligned}
p(\bar z) &= a_n\bar z^n + \cdots + a_0 = \overline{a_n z^n + \cdots + a_0} = \overline{p(z)} = 0
\end{aligned}
\]

Por eso un sistema físico real nunca tiene un polo complejo solo: siempre aparece con su conjugado.

![Puntos \(2+j\), \(-3+4j\) y su conjugado \(-3-4j\) en el plano complejo](/content/figures/control-1/plano-complejo.svg)

#### Procedimiento y ejemplo resuelto paso a paso (De dónde salen los números complejos)

- **Paso 1 — Reduce al formato estándar del dominio:** En **De dónde salen los números complejos**, expresa la planta o polinomio en su forma normalizada (ganancia DC \(K\), constante de tiempo \(\tau\), \(\omega_n, \zeta\) o matrices \((A,B,C,D)\)).
- **Paso 2 — Calcula polos, ceros o márgenes clave:** Aplica el criterio correspondiente (Routh, ángulo/magnitud, Bode, Nyquist o Ackermann) mostrando cada fila o término intermedio.
- **Paso 3 — Contrasta con las especificaciones de diseño:** Verifica estabilidad absoluta (todos los polos en \(\operatorname{Re}\{s\}<0\)) y desempeño (\(M_p, t_s, e_{ss}\)).

*Ejemplo rápido:* Dada la planta de prueba \(G(s)=\frac{4}{s+2}\) en lazo unitario, la función cerrada es \(T(s)=\frac{4}{s+6}\), el polo se mueve a \(s=-6\) (estable), \(\tau=1/6\,\text{s}\) y el valor estacionario ante escalón es \(T(0)=4/6=0.667\).

### Tema 2: Operaciones, módulo y forma polar

**Suma y producto.** Se suman partes reales e imaginarias por separado; el producto se expande usando \(j^2=-1\):

\[
\begin{aligned}
(a+jb)+(c+jd) &= (a+c)+j(b+d) \\
(a+jb)(c+jd) &= (ac-bd)+j(ad+bc)
\end{aligned}
\]

**División.** Multiplicar numerador y denominador por el conjugado elimina la parte imaginaria del denominador:

\[
\begin{aligned}
\frac{a+jb}{c+jd} &= \frac{(a+jb)(c-jd)}{(c+jd)(c-jd)} = \frac{(ac+bd)+j(bc-ad)}{c^2+d^2}
\end{aligned}
\]

**Módulo y ángulo.** El módulo es la distancia al origen y el ángulo se mide desde el eje real positivo:

\[
\begin{aligned}
|z| &= \sqrt{a^2+b^2}, \qquad \theta = \operatorname{atan2}(b,a)
\end{aligned}
\]

**Forma polar y Euler.** Con \(z=|z|(\cos\theta+j\sin\theta)\) y \(e^{j\theta}=\cos\theta+j\sin\theta\):

\[
\begin{aligned}
z &= |z|\,e^{j\theta}
\end{aligned}
\]

En forma polar, multiplicar multiplica módulos y suma ángulos; dividir divide módulos y resta ángulos. Sale directo de \(e^{j\theta_1}e^{j\theta_2}=e^{j(\theta_1+\theta_2)}\).

**Ejemplo resuelto.** Calcula \((3-2j)(4+j)\) y \((3-2j)/(4+j)\).

\[
\begin{aligned}
(3-2j)(4+j) &= 12+3j-8j-2j^2 = 12-5j+2 = 14-5j \\
\frac{3-2j}{4+j} &= \frac{(3-2j)(4-j)}{4^2+1^2} = \frac{12-3j-8j+2j^2}{17} = \frac{10-11j}{17}
\end{aligned}
\]

#### Ejercicio 1 (Nivel 1 · Básico)

Para \(z_1=2+3j\) y \(z_2=1-4j\), calcula \(z_1+z_2\), \(z_1z_2\) y \(|z_1|\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
z_1+z_2 &= 3-j \\
z_1z_2 &= (2+3j)(1-4j) = 2-8j+3j-12j^2 = 14-5j \\
|z_1| &= \sqrt{2^2+3^2} = \sqrt{13} = 3.606
\end{aligned}
\]

</details>

### Tema 3: Raíces de \(s^2+bs+c\)

Completar el cuadrado muestra de dónde salen los polos:

\[
\begin{aligned}
s^2+bs+c &= \left(s+\frac{b}{2}\right)^2 + \left(c-\frac{b^2}{4}\right) = 0 \\
s &= -\frac{b}{2} \pm \sqrt{\frac{b^2}{4}-c}
\end{aligned}
\]

Si el discriminante \(b^2-4c\) es negativo, la raíz es imaginaria y aparecen dos polos conjugados:

\[
\begin{aligned}
s_{1,2} &= -\frac{b}{2} \pm j\sqrt{c-\frac{b^2}{4}}
\end{aligned}
\]

**Ejemplo resuelto.** Polos de \(s^2+6s+25\).

\[
\begin{aligned}
s &= \frac{-6\pm\sqrt{36-100}}{2} = \frac{-6\pm j8}{2} = -3\pm j4
\end{aligned}
\]

La parte real \(-3\) fija el decaimiento \(e^{-3t}\); la imaginaria \(4\), la oscilación \(\sin 4t\). El módulo es \(\sqrt{9+16}=5\) y el ángulo \(126.87^\circ\).

**Camino inverso.** Si los polos son \(-2\pm j5\), el denominador es

\[
\begin{aligned}
(s+2)^2+25 &= s^2+4s+29
\end{aligned}
\]

#### Ejercicio 2 (Nivel 1 · Básico)

Halla las raíces de \(s^2+4s+13\) y su módulo.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
s &= \frac{-4\pm\sqrt{16-52}}{2} = \frac{-4\pm j6}{2} = -2\pm j3 \\
|s| &= \sqrt{4+9} = \sqrt{13} = 3.606
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Construye el denominador de segundo orden con polos en \(-1\pm j2\) y escribe su forma estándar.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
(s+1)^2+4 &= s^2+2s+5 \\
\omega_n &= \sqrt{5} = 2.236, \qquad 2\zeta\omega_n = 2 \implies \zeta = \frac{1}{\sqrt5} = 0.447
\end{aligned}
\]

</details>

### Tema 4: Evaluar \(G(j\omega)\)

En régimen senoidal permanente, \(s=j\omega\). El valor \(G(j\omega)\) es un complejo: su módulo es la ganancia y su ángulo, el desfase entre salida y entrada:

\[
\begin{aligned}
|G(j\omega)| &= \frac{|N(j\omega)|}{|D(j\omega)|}, \qquad \angle G(j\omega) = \angle N(j\omega)-\angle D(j\omega)
\end{aligned}
\]

**Ejemplo resuelto.** Para \(G(s)=\frac{10}{s+2}\), evalúa en \(\omega=3\).

\[
\begin{aligned}
G(j3) &= \frac{10}{2+j3} = \frac{10(2-j3)}{13} = \frac{20-j30}{13} \\
|G(j3)| &= \frac{10}{\sqrt{13}} = 2.774, \qquad \angle G(j3) = -\arctan\frac{3}{2} = -56.31^\circ
\end{aligned}
\]

Una senoidal de entrada de amplitud 1 sale con amplitud \(2.774\), retrasada \(56.31^\circ\).

#### Ejercicio 4 (Nivel 2 · Aplicación)

Divide \(\frac{5+j}{2-3j}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{5+j}{2-3j} &= \frac{(5+j)(2+3j)}{4+9} = \frac{10+15j+2j+3j^2}{13} = \frac{7+17j}{13}
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Para \(G(s)=\frac{25}{s^2+4s+25}\), calcula \(|G(j5)|\) y \(\angle G(j5)\). ¿Qué le hace a una senoidal de \(5\,\text{rad/s}\)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
G(j5) &= \frac{25}{(j5)^2+4(j5)+25} = \frac{25}{-25+j20+25} = \frac{25}{j20} = -j1.25 \\
|G(j5)| &= 1.25, \qquad \angle G(j5) = -90^\circ
\end{aligned}
\]

A \(5\,\text{rad/s}\) —la frecuencia natural— el sistema amplifica \(1.25\) veces y retrasa \(90^\circ\). Es la resonancia del segundo orden.

</details>

**Referencia de estudio:** Ogata, *Ingeniería de control moderna* (5ª ed.), Cap. 2; Nise, *Sistemas de control moderno*, Apéndice A.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 0](/curso/control-1/0) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 2](/curso/control-1/2).
