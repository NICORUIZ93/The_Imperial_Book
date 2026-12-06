# Módulo 5: Capacitores y respuesta transitoria RC de primer orden

Comprenderás cómo almacena energía un capacitor y resolverás cualquier carga o descarga RC mediante la fórmula universal de primer orden.

### Tema 1: Teoría puntual y esquema eléctrico

Un capacitor almacena energía en campo eléctrico (\(E = \frac{1}{2}CV^2\)) y obedece \(i_C = C\frac{dv_C}{dt}\). Su voltaje \(v_C(t)\) **no puede cambiar instantáneamente**: \(v_C(0^+) = v_C(0^-)\). En régimen permanente DC (\(t \to \infty\)) actúa como **circuito abierto**. Todo circuito RC de primer orden se resuelve en 3 pasos hallando \(v_C(0)\), \(v_C(\infty)\) y \(\tau = R_{\text{th}} C\).

\[
v_C(t) = v_C(\infty) + \left[v_C(0) - v_C(\infty)\right] e^{-t/\tau}, \qquad \tau = R_{\text{th}} C
\]

![Esquema de circuito RC y curva de carga exponencial](/content/figures/circuitos/m05-transitorio-rc.svg)

> **Nota clave:** En \(t = 1\tau\) el capacitor alcanza el \(63.2\%\) de su cambio total; en \(t = 5\tau\) alcanza el \(99.3\%\) y se considera estable.

[Simulador interactivo: Carga RC en tiempo real (Pestaña 3)](/visuals/temas/ingenieria/circuitos-dc-ac-lab.html)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Carga completa de un circuito RC

Un capacitor descargado \(C = 100\,\mu\text{F}\) se conecta en \(t = 0\) a \(V_0 = 10\,\text{V}\) en serie con \(R = 10\,\text{k}\Omega\). Halla \(v_C(t)\), \(v_C(1\,\text{s})\) y el tiempo para alcanzar \(9\,\text{V}\).

**Desarrollo paso a paso:**

\[
\begin{aligned}
\tau &= R C = (10\times 10^3\,\Omega)(100\times 10^{-6}\,\text{F}) = 1.0\,\text{s} \\
v_C(t) &= 10 + (0 - 10)e^{-t/1} = 10\left(1 - e^{-t}\right)\,\text{V} \\
v_C(1\,\text{s}) &= 10(1 - e^{-1}) = 6.32\,\text{V} \\
9 &= 10(1 - e^{-t}) \implies e^{-t} = 0.1 \implies t = -\ln(0.1) = 2.303\,\text{s}
\end{aligned}
\]

#### Ejemplo 2: Descarga desde un voltaje inicial

Un capacitor de \(47\,\mu\text{F}\) cargado a \(12\,\text{V}\) se descarga en \(t = 0\) sobre \(R = 10\,\text{k}\Omega\). Halla \(v_C(t)\) y la energía inicial almacenada.

**Desarrollo paso a paso:**

\[
\begin{aligned}
\tau &= (10\times 10^3)(47\times 10^{-6}) = 0.47\,\text{s} \\
v_C(t) &= 0 + (12 - 0)e^{-t/0.47} = 12 e^{-2.128 t}\,\text{V} \\
E_0 &= \frac{1}{2} C V_0^2 = \frac{1}{2}(47\times 10^{-6})(12^2) = 3.384\,\text{mJ}
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

Resuelve cada problema primero en papel con unidades SI antes de desplegar la solución.

#### Ejercicio 1 (Nivel 1 · Básico)

Calcula la constante de tiempo \(\tau\) para \(R = 2\,\text{k}\Omega\) y \(C = 50\,\mu\text{F}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\tau &= (2\times 10^3)(50\times 10^{-6}) = 0.1\,\text{s} = 100\,\text{ms}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Calcula \(C_{\text{eq}}\) de \(10\,\mu\text{F}\) y \(20\,\mu\text{F}\) primero en paralelo y luego en serie.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
C_{\text{par}} &= 10 + 20 = 30\,\mu\text{F}, \qquad C_{\text{ser}} = \frac{10\cdot 20}{30} = 6.67\,\mu\text{F}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Un capacitor con \(v_C(0) = 4\,\text{V}\) se carga hacia \(12\,\text{V}\) con \(\tau = 0.5\,\text{s}\). Escribe \(v_C(t)\) y evalúalo en \(t = 0.5\,\text{s}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
v_C(t) &= 12 + (4 - 12)e^{-2t} = 12 - 8e^{-2t}\,\text{V} \\ v_C(0.5) &= 12 - 8e^{-1} \approx 9.06\,\text{V}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

¿Cuánto tiempo tarda un circuito RC en cargarse desde \(0\,\text{V}\) hasta el \(50\%\) de \(V_0\)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
0.5 &= 1 - e^{-t/\tau} \implies e^{-t/\tau} = 0.5 \implies t = \tau \ln(2) \approx 0.693\,\tau
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Una fuente de \(10\,\text{V}\) alimenta un divisor \(R_1 = 6\,\text{k}\Omega\), \(R_2 = 6\,\text{k}\Omega\) con un capacitor \(C = 10\,\mu\text{F}\) en paralelo con \(R_2\), inicialmente descargado. Halla \(v_C(t)\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
v_C(\infty) &= 10\cdot \frac{6}{12} = 5\,\text{V}, \qquad R_{\text{th}} = 6\,\text{k} \parallel 6\,\text{k} = 3\,\text{k}\Omega \\ \tau &= (3\times 10^3)(10\times 10^{-6}) = 0.03\,\text{s} = 30\,\text{ms} \\ v_C(t) &= 5\left(1 - e^{-t/0.03}\right)\,\text{V}
\end{aligned}
\]

</details>

**Referencia de estudio:** Alexander & Sadiku, Caps. 6–7; Boylestad, Cap. 10.
