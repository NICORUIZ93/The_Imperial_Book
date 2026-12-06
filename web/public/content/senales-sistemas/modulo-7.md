# Módulo 7: Modelado de sistemas físicos y analogías eléctrico–mecánico–hidráulico

Obtendrás la función de transferencia \(G(s)\) de plantas mecánicas y de fluidos aprovechando las analogías exactas con circuitos RLC.

### Tema 1: Teoría puntual y representación visual

Por la segunda ley de Newton, un sistema masa-resorte-amortiguador obedece \(m\ddot{x} + b\dot{x} + kx = F(t)\), exactamente análogo a un RLC serie (\(m \leftrightarrow L,\; b \leftrightarrow R,\; k \leftrightarrow 1/C\)). Un tanque de nivel de área \(A\) y válvula de resistencia \(R\) obedece \(AR\dot{h} + h = R q_{\text{in}}\), análogo exacto a un circuito RC.

\[
G_{\text{mec}}(s) = \frac{1}{m s^2 + b s + k}, \qquad G_{\text{tanque}}(s) = \frac{R}{A R s + 1}, \qquad \omega_n = \sqrt{\frac{k}{m}}, \quad \zeta = \frac{b}{2\sqrt{km}}
\]

![Ubicación de polos de plantas físicas de 1.º y 2.º orden](/content/figures/senales/plano-s-a-plano-z.svg)

[Simulador interactivo: Respuesta al Escalón de 2.º Orden (Pestaña 2)](/visuals/temas/ingenieria/control-lab.html)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Parámetros dinámicos de un sistema masa-resorte-amortiguador

Con \(m = 1\,\text{kg},\; b = 4\,\text{N}\cdot\text{s/m},\; k = 16\,\text{N/m}\), calcula \(G(s)\), \(\omega_n\), \(\zeta\), \(M_p\) y \(t_s\).

\[
\begin{aligned}
G(s) &= \frac{1}{s^2 + 4s + 16}, \qquad \omega_n = \sqrt{16} = 4\,\text{rad/s}, \qquad \zeta = \frac{4}{2(4)} = 0.5 \\ M_p &= e^{-\pi(0.5)/\sqrt{0.75}} = 16.3\%, \qquad t_s \approx \frac{4}{\zeta\omega_n} = \frac{4}{2} = 2.0\,\text{s}
\end{aligned}
\]

#### Ejemplo 2: Constante de tiempo de un tanque de nivel

Un tanque de área \(A = 2\,\text{m}^2\) descarga por una válvula de \(R = 5\,\text{s/m}^2\). Halla \(G(s)\) y \(\tau\).

\[
\begin{aligned}
\tau &= A R = (2)(5) = 10\,\text{s} \implies G(s) = \frac{5}{10s + 1}
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

En la analogía fuerza–voltaje, ¿a qué elemento eléctrico equivalen \(m\), \(b\) y \(k\)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
m \leftrightarrow L, \qquad b \leftrightarrow R, \qquad k \leftrightarrow \frac{1}{C}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Calcula la ganancia estática DC \(G(0)\) de \(G(s) = \frac{1}{s^2 + 4s + 16}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
G(0) = \frac{1}{16} = 0.0625\,\text{m/N}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

En el Ejemplo 1, ¿qué valor de \(b\) hace críticamente amortiguado al sistema (\(\zeta = 1\))?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
b = 2\sqrt{km} = 2(4) = 8\,\text{N}\cdot\text{s/m}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Halla los polos de \(G(s) = \frac{1}{s^2 + 4s + 16}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
(s + 2)^2 + 12 = 0 \implies s = -2 \pm j2\sqrt{3} \approx -2 \pm 3.46j
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Para un sistema térmico \(C_t\dot{T} + \frac{1}{R_t}T = q_{\text{in}}\), escribe \(G(s) = T(s)/Q_{\text{in}}(s)\) y su constante de tiempo.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
G(s) = \frac{R_t}{R_t C_t s + 1}, \qquad \tau = R_t C_t
\end{aligned}
\]

</details>

**Referencia de estudio:** Ogata, *Ingeniería de Control Moderna* (5ª ed.), Caps. 3–4.
