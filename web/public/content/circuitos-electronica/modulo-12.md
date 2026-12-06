# Módulo 12: Transistor BJT: polarización DC, punto Q, recta de carga y Par Darlington

Dominarás el análisis DC del transistor BJT y resolverás paso a paso **los 4 problemas reales de tus capturas** (realimentación de colector, recta de carga DC y par compuesto Darlington/Sziklai).

### Tema 1: Teoría puntual y esquema eléctrico

En región activa, una pequeña corriente de base \(I_B\) controla la corriente de colector \(I_C = \beta I_B\) con \(V_{BE} \approx 0.7\,\text{V}\) e \(I_E = (\beta + 1)I_B\). Si \(\beta I_B\) supera \(I_{C,\text{sat}} \approx \frac{V_{CC} - 0.2}{R_C + R_E}\), el transistor entra en **saturación**. La **recta de carga DC** une los cortes \((V_{CC}, 0)\) y \((0, I_{C,\text{sat}})\) y contiene el **Punto \(Q\)** \((V_{CEQ}, I_{CQ})\).

\[
I_C = \beta I_B, \qquad I_E = (\beta + 1)I_B, \qquad V_{CEQ} = V_{CC} - I_C R_C - I_E R_E
\]

![Esquema de polarización BJT NPN y recta de carga DC con punto Q](/content/figures/circuitos/m12-bjt-punto-q.svg)

[Simulador interactivo: BJT Punto Q y Recta de Carga DC (Pestaña 1)](/visuals/temas/ingenieria/electronica-lab.html)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Problema real #1 — Realimentación de colector con \(R_E\) (hallar \(V_{CEQ}\))

Determina el valor en reposo \(V_{CEQ}\) del circuito con realimentación de colector de la imagen (\(V_{CC} = 10\,\text{V}\), \(R_C = 4.7\,\text{k}\Omega\), \(R_B = 250\,\text{k}\Omega\), \(R_E = 1.2\,\text{k}\Omega\), \(\beta = 90\), \(V_{BE} = 0.7\,\text{V}\)).

![Problema real #1 — Realimentación de colector con \(R_E\) (hallar \(V_{CEQ}\))](/content/figures/parciales/bjt-punto-q.png)

**Desarrollo paso a paso:**

\[
\begin{aligned}
\text{En DC los capacitores son circuitos abiertos. LKV en la malla } V_{CC} \to R_C \to R_B \to V_{BE} \to R_E: \\
V_{CC} - I_E R_C - I_B R_B - V_{BE} - I_E R_E &= 0 \quad \left(I_E = (\beta + 1)I_B = 91 I_B\right) \\
I_B &= \frac{V_{CC} - V_{BE}}{R_B + (\beta + 1)(R_C + R_E)} = \frac{10 - 0.7}{250\,\text{k} + 91(4.7\,\text{k} + 1.2\,\text{k})} \\
I_B &= \frac{9.3}{250\,\text{k} + 536.9\,\text{k}} = \frac{9.3}{786.9\,\text{k}} = 11.82\,\mu\text{A} \\
I_E &= 91(11.82\,\mu\text{A}) = 1.076\,\text{mA} \\
V_{CEQ} &= V_{CC} - I_E(R_C + R_E) = 10 - (1.076\,\text{mA})(5.9\,\text{k}\Omega) = \mathbf{3.65\,\text{V}}
\end{aligned}
\]

Coincide exactamente con la **Opción B: \(3.65\,\text{V}\)**.

#### Ejemplo 2: Problema real #2 — Realimentación de colector simple (hallar \(I_C\))

Encuentra la corriente de colector \(I_C\) del circuito mostrado (\(V_{CC} = 10\,\text{V}\), \(R_C = 2.2\,\text{k}\Omega\), \(R_B = 330\,\text{k}\Omega\), \(\beta = 100\), \(V_{BE} = 0.7\,\text{V}\)).

![Problema real #2 — Realimentación de colector simple (hallar \(I_C\))](/content/figures/parciales/bjt-polarizacion-fija.png)

**Desarrollo paso a paso:**

\[
\begin{aligned}
V_{CC} - (I_C + I_B)R_C - I_B R_B - V_{BE} &= 0 \\
I_B &= \frac{V_{CC} - V_{BE}}{R_B + (\beta + 1)R_C} = \frac{10 - 0.7}{330\,\text{k} + 101(2.2\,\text{k})} = \frac{9.3}{552.2\,\text{k}} = 16.84\,\mu\text{A} \\
I_C &= \beta I_B = 100(16.84\,\mu\text{A}) = \mathbf{1.68\,\text{mA}} \quad \left(V_{CE} = 10 - 1.70(2.2) = 6.26\,\text{V}\right)
\end{aligned}
\]

#### Ejemplo 3: Problema real #3 — Punto Q y trazado de la recta de carga DC

Determina el punto \(Q\) y los extremos de la recta de carga DC para \(V_{BB} = 10\,\text{V}\), \(R_B = 47\,\text{k}\Omega\), \(V_{CC} = 20\,\text{V}\), \(R_C = 330\,\Omega\), \(\beta = 200\), \(V_{BE} = 0.7\,\text{V}\).

![Problema real #3 — Punto Q y trazado de la recta de carga DC](/content/figures/parciales/bjt-recta-carga.png)

**Desarrollo paso a paso:**

\[
\begin{aligned}
I_B &= \frac{V_{BB} - V_{BE}}{R_B} = \frac{10 - 0.7}{47\,\text{k}\Omega} = 197.9\,\mu\text{A} \approx 198\,\mu\text{A} \\
I_C &= \beta I_B = 200(198\,\mu\text{A}) = 39.6\,\text{mA} \\
V_{CEQ} &= V_{CC} - I_C R_C = 20 - (39.6\times 10^{-3})(330) = 20 - 13.07 = \mathbf{6.93\,\text{V}} \\
\text{Extremos recta de carga: } &\text{Corte } B(20\,\text{V},\; 0), \qquad \text{Saturación } A\!\left(0,\; \frac{20}{330} = 60.6\,\text{mA}\right)
\end{aligned}
\]

#### Ejemplo 4: Problema real #4 — Par compuesto Sziklai/Darlington (hallar \(I_{C2}\))

Calcula la corriente \(I_{C2}\) en el par compuesto realimentado de la imagen (\(V_{CC} = +18\,\text{V}\), \(R_C = 75\,\Omega\), \(R_B = 2\,\text{M}\Omega\), \(\beta_1 = 140\), \(\beta_2 = 180\)).

![Problema real #4 — Par compuesto Sziklai/Darlington (hallar \(I_{C2}\))](/content/figures/parciales/bjt-darlington.png)

**Desarrollo paso a paso:**

\[
\begin{aligned}
\beta_{\text{tot}} &= \beta_1 \beta_2 = (140)(180) = 25\,200, \qquad I_C \approx I_{C2} = \beta_{\text{tot}} I_{B1} \\
\text{Malla } V_{CC} \to R_C \to V_{EB1}(0.7\,\text{V}) \to R_B \to \text{tierra}: \\
V_{CC} - I_C R_C - 0.7 - I_{B1} R_B &= 0 \\
I_{B1} &= \frac{18 - 0.7}{R_B + \beta_{\text{tot}} R_C} = \frac{17.3}{2\times 10^6 + (25\,200)(75)} = \frac{17.3}{3.89\times 10^6} = 4.447\,\mu\text{A} \\
I_{C2} &= (25\,200)(4.447\,\mu\text{A}) = \mathbf{112.1\,\text{mA}}
\end{aligned}
\]

Coincide exactamente con la **Opción B: \(112.1\,\text{mA}\)**.

### Tema 3: Ejercicios propuestos (con solución paso a paso)

Resuelve cada problema primero en papel con unidades SI antes de desplegar la solución.

#### Ejercicio 1 (Nivel 1 · Básico)

En polarización fija NPN con \(V_{CC} = 12\,\text{V}\), \(R_B = 240\,\text{k}\Omega\), \(R_C = 2.2\,\text{k}\Omega\), \(\beta = 50\), halla \(I_B, I_C\) y \(V_{CEQ}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
I_B &= \frac{12 - 0.7}{240\,\text{k}} = 47.08\,\mu\text{A}, \quad I_C = 50(47.08\,\mu\text{A}) = 2.354\,\text{mA} \\ V_{CEQ} &= 12 - (2.354\,\text{mA})(2.2\,\text{k}\Omega) = 6.82\,\text{V}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Para el circuito anterior, halla los puntos de corte y saturación de la recta de carga DC.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
V_{CE,\text{corte}} &= 12\,\text{V}, \qquad I_{C,\text{sat}} = \frac{12}{2.2\,\text{k}} = 5.45\,\text{mA}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Repite el Ejercicio 1 subiendo \(\beta\) a \(150\). ¿Sigue en activa o entra en saturación?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\beta I_B &= 150(47.08\,\mu\text{A}) = 7.06\,\text{mA} > I_{C,\text{sat}} (5.45\,\text{mA}) \implies \text{SATURACIÓN } (V_{CE} \approx 0.2\,\text{V})
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

En un par Darlington NPN–NPN estándar (\(\beta_1 = 100, \beta_2 = 120\)), ¿cuánto valen \(\beta_{\text{tot}}\) y \(V_{BE,\text{tot}}\)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\beta_{\text{tot}} &= 100 \times 120 = 12\,000, \qquad V_{BE,\text{tot}} = 2(0.7) = 1.4\,\text{V}
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

En un BJT con resistencia de emisor (\(V_{CC}=20\,\text{V}, R_B=430\,\text{k}\Omega, R_C=2\,\text{k}\Omega, R_E=1\,\text{k}\Omega, \beta=50\)), calcula \(I_B, I_C, V_{CEQ}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
I_B &= \frac{20 - 0.7}{430\,\text{k} + 51(1\,\text{k})} = \frac{19.3}{481\,\text{k}} = 40.12\,\mu\text{A} \\ I_C &= 2.006\,\text{mA}, \qquad V_{CEQ} = 20 - (2.006)(3) \approx 13.98\,\text{V}
\end{aligned}
\]

</details>

**Referencia de estudio:** Boylestad & Nashelsky, *Electrónica* (10ª ed.), Cap. 4; Malvino & Bates, Caps. 7–8.
