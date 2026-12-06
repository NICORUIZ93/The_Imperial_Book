# Módulo 14: Amplificadores operacionales ideales y controladores analógicos P/PI/PD

Aplicarás las dos reglas de oro del Op-Amp ideal, resolverás el problema real con carga \(R_L = 25\,\text{k}\Omega\) y construirás bloques PID analógicos.

### Tema 1: Teoría puntual y esquema eléctrico

Con **realimentación negativa** y sin saturar, un Op-Amp ideal cumple dos reglas exactas: (1) **cortocircuito virtual** entre entradas (\(v_- = v_+\)) y (2) **corrientes de entrada nulas** (\(i_- = i_+ = 0\)). La corriente de **salida** \(I_o\) NO es nula: se halla aplicando LKC en el nodo de salida.

\[
v_- = v_+, \quad i_- = i_+ = 0, \qquad A_{v,\text{inv}} = -\frac{R_f}{R_{\text{in}}}, \qquad A_{v,\text{no-inv}} = 1 + \frac{R_f}{R_1}
\]

![Esquema de Op-Amp ideal inversor con carga RL de 25 kΩ](/content/figures/circuitos/m14-opamp-inversor-carga.svg)

[Simulador interactivo: Op-Amp Inversor y Saturación ±12 V (Pestaña 2)](/visuals/temas/ingenieria/electronica-lab.html)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Problema real — Op-Amp ideal inversor con carga \(R_L = 25\,\text{k}\Omega\)

Del circuito de la imagen (\(V_i = 1\,\text{V}\), \(R_{\text{in}} = 10\,\text{k}\Omega\), \(R_f = 100\,\text{k}\Omega\), \(R_L = 25\,\text{k}\Omega\)), halla \(I\), \(V_o\), \(I_L\) y la corriente de salida \(I_o\).

![Problema real — Op-Amp ideal inversor con carga \(R_L = 25\,\text{k}\Omega\)](/content/figures/parciales/opamp-inversor-carga.png)

**Desarrollo paso a paso:**

\[
\begin{aligned}
\text{1) Tierra virtual: } v_p &= 0\,\text{V} \implies v_n = 0\,\text{V} \\
\text{2) Corriente de entrada y realimentación: } I &= \frac{V_i - v_n}{10\,\text{k}\Omega} = \frac{1 - 0}{10\,\text{k}\Omega} = 0.1\,\text{mA} \\
\text{3) Voltaje de salida: } V_o &= -\frac{R_f}{R_{\text{in}}}V_i = -\frac{100\,\text{k}}{10\,\text{k}}(1\,\text{V}) = \mathbf{-10\,\text{V}} \\
\text{4) Corriente en la carga: } |I_L| &= \frac{|V_o|}{R_L} = \frac{10\,\text{V}}{25\,\text{k}\Omega} = \mathbf{0.4\,\text{mA}} \;(\text{subiendo desde tierra}) \\
\text{5) LKC en el nodo de salida: } I_o &= I + |I_L| = 0.1\,\text{mA} + 0.4\,\text{mA} = \mathbf{0.5\,\text{mA}}
\end{aligned}
\]

#### Ejemplo 2: Controlador analógico PI con Op-Amp (puente a Control 1)

Un Op-Amp inversor tiene \(R_{\text{in}} = 10\,\text{k}\Omega\) y en la realimentación \(R_f = 50\,\text{k}\Omega\) en serie con \(C = 2\,\mu\text{F}\). Halla \(H(s) = V_o(s)/V_i(s)\).

**Desarrollo paso a paso:**

\[
\begin{aligned}
Z_f(s) &= R_f + \frac{1}{sC} \implies H(s) = -\frac{Z_f(s)}{R_{\text{in}}} = -\left(\frac{R_f}{R_{\text{in}}} + \frac{1}{R_{\text{in}} C s}\right) \\
H(s) &= -\left(5 + \frac{1}{(10^4)(2\times 10^{-6}) s}\right) = -\left(5 + \frac{50}{s}\right) \;\left(K_p = 5,\; K_i = 50\right)
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

Resuelve cada problema primero en papel con unidades SI antes de desplegar la solución.

#### Ejercicio 1 (Nivel 1 · Básico)

Calcula \(V_o\) de un inversor con \(R_{\text{in}} = 2\,\text{k}\Omega\), \(R_f = 20\,\text{k}\Omega\) y \(V_i = 0.4\,\text{V}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
V_o &= -\frac{20}{2}(0.4) = -4.0\,\text{V}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Calcula la ganancia de un **no inversor** con \(R_1 = 5\,\text{k}\Omega\) y \(R_f = 20\,\text{k}\Omega\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
A_v &= 1 + \frac{20}{5} = +5
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

En un sumador inversor con \(R_f = 10\,\text{k}\Omega\), \(R_1 = 5\,\text{k}\Omega\) (\(V_1 = 1\,\text{V}\)) y \(R_2 = 10\,\text{k}\Omega\) (\(V_2 = 3\,\text{V}\)), calcula \(V_o\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
V_o &= -R_f\left(\frac{V_1}{R_1} + \frac{V_2}{R_2}\right) = -10\,\text{k}\left(\frac{1}{5\,\text{k}} + \frac{3}{10\,\text{k}}\right) = -5\,\text{V}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

El inversor del Ejercicio 1 se alimenta con \(\pm 12\,\text{V}\) y recibe \(V_i = 2\,\text{V}\). ¿Cuál es la salida real?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
V_{o,\text{teórico}} &= -10(2) = -20\,\text{V} \implies \text{se satura en } V_o \approx -12\,\text{V}
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Si al Op-Amp del Problema Real le cambias la carga a \(R_L = 5\,\text{k}\Omega\), calcula la nueva corriente total de salida \(I_o\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
|I_L| &= \frac{10\,\text{V}}{5\,\text{k}\Omega} = 2.0\,\text{mA} \implies I_o = 0.1 + 2.0 = 2.1\,\text{mA}
\end{aligned}
\]

</details>

**Referencia de estudio:** Coughlin & Driscoll, *Amplificadores Operacionales* (5ª ed.), Caps. 1–3; Sergio Franco, Cap. 1–2.
