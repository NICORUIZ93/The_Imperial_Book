# Módulo 13: BJT en pequeña señal (AC) y transistores MOSFET

Calcularás la ganancia de voltaje AC de un amplificador emisor común y dimensionarás un MOSFET de potencia con protección flyback.

### Tema 1: Teoría puntual y esquema eléctrico

En pequeña señal AC del BJT emisor común (emisor desacoplado), la resistencia dinámica interna es \(r_e' \approx \frac{25\,\text{mV}}{I_E}\) y la ganancia de voltaje vale \(A_v = -\frac{R_C \parallel R_L}{r_e'}\). El **MOSFET** se controla por voltaje en compuerta (\(V_{GS} > V_{GS(\text{th})}\)) con corriente de entrada prácticamente nula (\(I_G \approx 0\)), comportándose al conmutar como una resistencia diminuta \(R_{DS(\text{on})}\).

\[
r_e' \approx \frac{25\,\text{mV}}{I_E}, \qquad A_v = -\frac{R_C \parallel R_L}{r_e'}, \qquad P_{\text{MOSFET}} = I_D^2 R_{DS(\text{on})}
\]

![MOSFET canal N conmutando un motor con diodo flyback](/content/figures/circuitos/m13-mosfet-flyback.svg)

> **Nota clave:** Coloca siempre un diodo **flyback** en antiparalelo con cualquier motor o relé para absorber el pico inductivo \(L\frac{di}{dt}\) al apagar el MOSFET.

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Ganancia AC de un amplificador emisor común

Un BJT polarizado con \(I_E = 2.5\,\text{mA}\), \(R_C = 2.2\,\text{k}\Omega\) alimenta una carga \(R_L = 4.7\,\text{k}\Omega\). Halla \(r_e'\) y \(A_v\).

**Desarrollo paso a paso:**

\[
\begin{aligned}
r_e' &= \frac{25\,\text{mV}}{2.5\,\text{mA}} = 10\,\Omega \\
R_{ac} &= R_C \parallel R_L = \frac{(2.2)(4.7)}{2.2 + 4.7} = 1.499\,\text{k}\Omega \\
A_v &= -\frac{1499\,\Omega}{10\,\Omega} = -149.9 \;(\text{amplifica } 150\times \text{ e invierte fase } 180^\circ)
\end{aligned}
\]

#### Ejemplo 2: Disipación térmica en un MOSFET conmutador

Un MOSFET con \(R_{DS(\text{on})} = 40\,\text{m}\Omega\) controla un motor de \(I_D = 5\,\text{A}\). Calcula la caída \(V_{DS}\) y la potencia disipada.

**Desarrollo paso a paso:**

\[
\begin{aligned}
V_{DS} &= I_D R_{DS(\text{on})} = (5\,\text{A})(0.04\,\Omega) = 0.20\,\text{V} \\
P &= I_D^2 R_{DS(\text{on})} = (25)(0.04) = 1.0\,\text{W}
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

Resuelve cada problema primero en papel con unidades SI antes de desplegar la solución.

#### Ejercicio 1 (Nivel 1 · Básico)

Calcula \(r_e'\) para \(I_E = 1\,\text{mA}\) y para \(I_E = 5\,\text{mA}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
I_E = 1\,\text{mA} \implies r_e' = 25\,\Omega; \qquad I_E = 5\,\text{mA} \implies r_e' = 5\,\Omega
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Un MOSFET de \(R_{DS(\text{on})} = 25\,\text{m}\Omega\) conduce \(4\,\text{A}\). Halla la potencia disipada.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
P &= 4^2(0.025) = 0.40\,\text{W}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

En el Ejemplo 1, si desconectas la carga (\(R_L \to \infty\)), ¿cuál es la ganancia sin carga \(A_{v0}\)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
A_{v0} &= -\frac{2200}{10} = -220
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Si aplicas \(v_{\text{in}} = 5\,\text{mV}_{\text{pico}}\) al amplificador del Ejemplo 1 (\(A_v = -150\)), ¿qué voltaje AC sale?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
v_{\text{out}} &= (-150)(5\,\text{mV}) = -0.75\,\text{V}_{\text{pico}}
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Si agregas una resistencia de emisor sin desacoplar \(R_{E1} = 90\,\Omega\) al Ejemplo 1, calcula la nueva ganancia estabilizada \(A_v \approx -\frac{R_C \parallel R_L}{r_e' + R_{E1}}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
A_v &= -\frac{1499}{10 + 90} = -14.99 \;(\text{ganancia exacta y estable frente a cambios de temperatura})
\end{aligned}
\]

</details>

**Referencia de estudio:** Boylestad & Nashelsky, Caps. 5–7; Malvino & Bates, Caps. 10 y 13.
