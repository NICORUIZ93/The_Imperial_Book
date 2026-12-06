# Módulo 15: Filtros activos, fuentes reguladas (Zener + Op-Amp) y acondicionamiento ADC

Combinarás Zener, Op-Amps y transistores para diseñar fuentes reguladas precisas y etapas de entrada seguras para sensores y microcontroladores.

### Tema 1: Teoría puntual y esquema eléctrico

Al combinar una referencia Zener \(V_Z\) en la entrada no inversora de un Op-Amp con un transistor de paso NPN, el voltaje de salida queda regulado con alta corriente y baja impedancia: \(V_{\text{reg}} = V_Z\left(1 + \frac{R_1}{R_2}\right)\). Para conectar señales de \(0\text{–}25\,\text{V}\) a un conversor ADC de \(0\text{–}5\,\text{V}\) (por ejemplo Arduino, 10 bits = 1024 niveles), se interpone un divisor resistivo más un buffer Op-Amp.

\[
V_{\text{reg}} = V_Z\left(1 + \frac{R_1}{R_2}\right), \qquad \Delta V_{\text{ADC}} = \frac{V_{\text{ref}}}{2^N - 1}
\]

![Esquema de fuente regulada Zener + Op-Amp + BJT de paso](/content/figures/circuitos/m15-fuente-regulada-adc.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Diseño de fuente regulada de \(9.4\,\text{V}\)

Con \(V_Z = 4.7\,\text{V}\), \(R_1 = 10\,\text{k}\Omega\) y \(R_2 = 10\,\text{k}\Omega\), calcula \(V_{\text{reg}}\) y la potencia en el transistor de paso si \(V_{\text{in}} = 15\,\text{V}\) e \(I_{\text{carga}} = 0.5\,\text{A}\).

**Desarrollo paso a paso:**

\[
\begin{aligned}
V_{\text{reg}} &= 4.7\left(1 + \frac{10\,\text{k}}{10\,\text{k}}\right) = 9.4\,\text{V} \\
P_{\text{BJT}} &= (V_{\text{in}} - V_{\text{reg}})\cdot I_{\text{carga}} = (15 - 9.4)(0.5) = 2.8\,\text{W} \;(\text{requiere disipador})
\end{aligned}
\]

#### Ejemplo 2: Acondicionamiento para voltímetro ADC (\(0\text{–}25\,\text{V} \to 0\text{–}5\,\text{V}\))

Diseña el divisor con \(R_2 = 10\,\text{k}\Omega\) y calcula la lectura entera de un ADC de 10 bits cuando la batería mide \(14.4\,\text{V}\).

**Desarrollo paso a paso:**

\[
\begin{aligned}
\frac{R_2}{R_1 + R_2} &= \frac{5}{25} = \frac{1}{5} \implies R_1 = 4 R_2 = 40\,\text{k}\Omega \\
V_{\text{ADC}} &= \frac{14.4}{5} = 2.88\,\text{V} \implies \text{cuenta} = \text{round}\!\left(\frac{2.88}{5.0}\cdot 1023\right) = 589
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

Resuelve cada problema primero en papel con unidades SI antes de desplegar la solución.

#### Ejercicio 1 (Nivel 1 · Básico)

Con \(V_Z = 3.3\,\text{V}\), \(R_1 = 20\,\text{k}\Omega\), \(R_2 = 10\,\text{k}\Omega\), calcula \(V_{\text{reg}}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
V_{\text{reg}} = 3.3\left(1 + \frac{20}{10}\right) = 9.9\,\text{V}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Calcula la resolución por paso (\(\Delta V\)) de un ADC de 10 bits y de uno de 12 bits con \(V_{\text{ref}} = 5\,\text{V}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
10\text{ bits: } \frac{5}{1023} = 4.89\,\text{mV}; \qquad 12\text{ bits: } \frac{5}{4095} = 1.22\,\text{mV}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Una señal PWM de \(5\,\text{V}\) tiene ciclo de trabajo del \(40\%\). ¿Cuál es su valor DC promedio tras filtrarla?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
V_{\text{prom}} = 0.40 \times 5\,\text{V} = 2.0\,\text{V}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Diseña \(R_1\) (con \(R_2 = 10\,\text{k}\Omega\)) para una fuente regulada de \(12\,\text{V}\) usando un Zener de \(V_Z = 5.1\,\text{V}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
12 &= 5.1\left(1 + \frac{R_1}{10\,\text{k}}\right) \implies R_1 = 10\,\text{k}\left(\frac{12}{5.1} - 1\right) = 13.53\,\text{k}\Omega
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

En la fuente del Ejemplo 1, calcula su eficiencia eléctrica \(\eta = \frac{P_{\text{carga}}}{P_{\text{entrada}}}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\eta \approx \frac{V_{\text{reg}}}{V_{\text{in}}} = \frac{9.4}{15} = 62.7\%
\end{aligned}
\]

</details>

**Referencia de estudio:** Malvino & Bates, Cap. 24 (Fuentes reguladas); Sergio Franco, Caps. 3–4 (Filtros activos).
