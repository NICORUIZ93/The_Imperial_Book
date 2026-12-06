# Módulo 11: Semiconductores, diodos, rectificadores y regulador Zener

Pasarás de componentes pasivos a semiconductores activos analizando diodos de silicio, puentes rectificadores y regulación Zener.

### Tema 1: Teoría puntual y esquema eléctrico

Un diodo de silicio conduce en polarización directa al superar \(V_D \approx 0.7\,\text{V}\) y bloquea en inversa. Un **puente de 4 diodos** convierte AC en DC pulsante de onda completa (frecuencia \(2f\)) con caída \(2 \times 0.7 = 1.4\,\text{V}\). Un **diodo Zener** trabaja en ruptura inversa manteniendo constante la tensión \(V_Z\) sobre una carga \(R_L\).

\[
I_D = \frac{V_s - 0.7\,\text{V}}{R}, \qquad V_r \approx \frac{I_L}{2 f C}, \qquad I_Z = I_s - I_L = \frac{V_s - V_Z}{R_s} - \frac{V_Z}{R_L}
\]

![Esquema de regulador de voltaje con diodo Zener y carga RL](/content/figures/circuitos/m11-diodo-zener.svg)

[Simulador interactivo: Diodo de Silicio en vivo (Pestaña 3)](/visuals/temas/ingenieria/electronica-lab.html)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Análisis completo de un regulador Zener con carga

En el esquema superior (\(V_s = 12\,\text{V}\), \(R_s = 220\,\Omega\), \(V_Z = 5.1\,\text{V}\), \(R_L = 510\,\Omega\)), calcula \(I_s\), \(I_L\), \(I_Z\) y la potencia \(P_Z\) con carga y sin carga.

**Desarrollo paso a paso:**

\[
\begin{aligned}
I_s &= \frac{12 - 5.1}{220} = \frac{6.9}{220} = 31.36\,\text{mA} \\
I_L &= \frac{5.1}{510} = 10.0\,\text{mA} \implies I_Z = 31.36 - 10.0 = 21.36\,\text{mA} \\
P_Z &= (5.1\,\text{V})(21.36\,\text{mA}) = 109\,\text{mW} \\
\text{Sin carga } (I_L = 0): \quad P_{Z,\max} &= (5.1\,\text{V})(31.36\,\text{mA}) = 160\,\text{mW}
\end{aligned}
\]

#### Ejemplo 2: Capacitor de filtro en puente rectificador

Un puente rectificador alimentado a \(60\,\text{Hz}\) entrega \(I_L = 0.24\,\text{A}\). Halla \(C\) para mantener un rizado \(V_r \le 0.5\,\text{V}\).

**Desarrollo paso a paso:**

\[
\begin{aligned}
C &= \frac{I_L}{2 f V_r} = \frac{0.24}{2(60)(0.5)} = \frac{0.24}{60} = 4\times 10^{-3}\,\text{F} = 4000\,\mu\text{F} \;(\text{comercial: } 4700\,\mu\text{F})
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

Resuelve cada problema primero en papel con unidades SI antes de desplegar la solución.

#### Ejercicio 1 (Nivel 1 · Básico)

Un diodo de silicio está en serie con \(R = 430\,\Omega\) y una fuente de \(5\,\text{V}\). Calcula \(I_D\) en directa y en inversa.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\text{Directa: } I_D = \frac{5 - 0.7}{430} = 10\,\text{mA}; \qquad \text{Inversa: } I_D = 0\,\text{mA}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Calcula el voltaje pico de salida de un puente de 4 diodos alimentado con secundario de \(12\,\text{V}_{\text{rms}}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
V_{p,\text{in}} &= 12\sqrt{2} = 16.97\,\text{V} \implies V_{p,\text{out}} = 16.97 - 1.4 = 15.57\,\text{V}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Dos diodos de silicio en serie con \(R = 1\,\text{k}\Omega\) se conectan a \(10\,\text{V}\). Halla \(I\) y \(V_R\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
V_R &= 10 - 2(0.7) = 8.6\,\text{V}, \qquad I = \frac{8.6}{1\,\text{k}} = 8.6\,\text{mA}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

En el regulador Zener del Ejemplo 1, ¿cuál es la resistencia mínima \(R_{L,\min}\) antes de que el Zener deje de regular (\(I_Z = 0\))?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
I_{L,\max} &= I_s = 31.36\,\text{mA} \implies R_{L,\min} = \frac{5.1}{31.36\times 10^{-3}} \approx 162.6\,\Omega
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

En un regulador Zener de \(V_Z = 9.1\,\text{V}\) con \(R_s = 150\,\Omega\) y \(R_L = 1\,\text{k}\Omega\), ¿qué voltaje mínimo de entrada \(V_{s,\min}\) mantiene la regulación?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
V_Z &= V_{s,\min}\cdot \frac{R_L}{R_s + R_L} \implies V_{s,\min} = 9.1\cdot \frac{1150}{1000} = 10.47\,\text{V}
\end{aligned}
\]

</details>

**Referencia de estudio:** Floyd, *Dispositivos Electrónicos* (8ª ed.), Caps. 2–3; Malvino & Bates, Caps. 3–5.
