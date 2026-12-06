# Módulo 7: Corriente alterna (AC): senoidales, valor eficaz (RMS) y Biot-Savart

Interpretarás ondas senoidales, distinguirás valor pico de valor eficaz (RMS) y calcularás campos magnéticos producidos por corrientes (Ley de Biot-Savart).

### Tema 1: Teoría puntual y esquema eléctrico

Una señal senoidal \(v(t) = V_p\cos(\omega t + \phi)\) gira a frecuencia angular \(\omega = 2\pi f = 2\pi/T\). Su **valor eficaz (RMS)** es el valor DC equivalente que produce igual potencia térmica en una resistencia: para toda senoidal pura, \(V_{\text{rms}} = V_p / \sqrt{2}\). Además, toda corriente rectilínea larga \(I\) genera a distancia radial \(R\) un campo magnético circular dado por la **Ley de Biot-Savart**.

\[
V_{\text{rms}} = \frac{V_p}{\sqrt{2}}, \qquad \omega = 2\pi f, \qquad B = \frac{\mu_0 I}{2\pi R} \;\left(\mu_0 = 4\pi\times 10^{-7}\,\text{T}\cdot\text{m/A}\right)
\]

![Onda senoidal AC RMS y campo magnético de Biot-Savart](/content/figures/circuitos/m07-ac-rms-biotsavart.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Valor pico y frecuencia angular de la red eléctrica

La red residencial entrega \(120\,\text{V}_{\text{rms}}\) a \(60\,\text{Hz}\). Calcula \(V_p\), \(V_{pp}\), \(T\) y \(\omega\).

**Desarrollo paso a paso:**

\[
\begin{aligned}
V_p &= 120\sqrt{2} \approx 169.7\,\text{V}, \qquad V_{pp} = 2 V_p \approx 339.4\,\text{V} \\
T &= \frac{1}{60} \approx 16.67\,\text{ms}, \qquad \omega = 2\pi(60) \approx 377.0\,\text{rad/s}
\end{aligned}
\]

#### Ejemplo 2: Problema real — Campo magnético por Ley de Biot-Savart

Un conductor recto largo lleva una corriente \(I = 12\,\text{A}\). Calcula la magnitud del campo magnético \(B\) a una distancia \(R = 2\,\text{cm}\).

![Problema real — Campo magnético por Ley de Biot-Savart](/content/figures/parciales/biot-savart.png)

**Desarrollo paso a paso:**

\[
\begin{aligned}
R &= 2\,\text{cm} = 0.02\,\text{m} \\
B &= \frac{\mu_0 I}{2\pi R} = \frac{(4\pi\times 10^{-7}\,\text{T}\cdot\text{m/A})(12\,\text{A})}{2\pi (0.02\,\text{m})} \\
B &= \frac{2\times 10^{-7} \cdot 12}{0.02} = 1.2\times 10^{-4}\,\text{T} = \mathbf{120\,\mu\text{T}}
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

Resuelve cada problema primero en papel con unidades SI antes de desplegar la solución.

#### Ejercicio 1 (Nivel 1 · Básico)

Una red europea es de \(230\,\text{V}_{\text{rms}}\) a \(50\,\text{Hz}\). Halla \(V_p\) y \(\omega\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
V_p &= 230\sqrt{2} \approx 325.3\,\text{V}, \qquad \omega = 2\pi(50) = 100\pi \approx 314.16\,\text{rad/s}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Dada \(v(t) = 10\sin(1000 t)\,\text{V}\), halla \(V_{\text{rms}}\) y la frecuencia \(f\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
V_{\text{rms}} &= \frac{10}{\sqrt{2}} = 7.071\,\text{V}, \qquad f = \frac{1000}{2\pi} \approx 159.15\,\text{Hz}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Calcula el campo magnético a \(R = 5\,\text{cm}\) de un cable con \(I = 25\,\text{A}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
B &= \frac{2\times 10^{-7}(25)}{0.05} = 1.0\times 10^{-4}\,\text{T} = 100\,\mu\text{T}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

¿Cuál es el desfase entre \(v(t) = 12\cos(\omega t + 25^\circ)\) e \(i(t) = 3\sin(\omega t + 10^\circ)\)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
i(t) &= 3\cos(\omega t + 10^\circ - 90^\circ) = 3\cos(\omega t - 80^\circ) \\ \Delta\phi &= 25^\circ - (-80^\circ) = 105^\circ \;(\text{el voltaje adelanta } 105^\circ)
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

¿Cuál es el valor RMS de una señal cuadrada simétrica que alterna entre \(+5\,\text{V}\) y \(-5\,\text{V}\)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
V_{\text{rms}} &= \sqrt{\frac{1}{T}\int_0^T (\pm 5)^2\,dt} = \sqrt{25} = 5\,\text{V}
\end{aligned}
\]

</details>

**Referencia de estudio:** Alexander & Sadiku, Cap. 9.1–9.2; Serway & Jewett, *Electricidad y Magnetismo* (9ª ed.), Cap. 30.
