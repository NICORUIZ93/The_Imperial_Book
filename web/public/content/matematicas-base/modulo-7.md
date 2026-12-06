# Módulo 7: Exponenciales, número e, logaritmos y escala en decibelios (dB)

Dominarás el decaimiento exponencial \(e^{-t/\tau}\), el despeje con logaritmos y la escala de decibelios usada en diagramas de Bode.

### Tema 1: Teoría puntual y representación visual

El logaritmo es la operación inversa de la exponencial: \(\ln(e^x) = x\). Transforma productos en sumas (\(\log(ab) = \log a + \log b\)) y baja exponentes (\(\log(a^k) = k\log a\)). En ingeniería de control y filtros, las ganancias se miden en **decibelios**: \(|G|_{\text{dB}} = 20\log_{10}|G|\).

\[
\ln(e^x) = x, \qquad |G|_{\text{dB}} = 20\log_{10}|G|, \qquad e^{-t/\tau} = 0.02 \implies t \approx 3.91\tau
\]

![Curva de decaimiento exponencial y escala en decibelios](/content/figures/matematicas/exponencial-logaritmo.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Despeje de tiempo en un transitorio exponencial

Resuelve \(10(1 - e^{-t/2}) = 9.5\) para \(t\).

\[
\begin{aligned}
1 - e^{-t/2} &= 0.95 \implies e^{-t/2} = 0.05 \\ -\frac{t}{2} &= \ln(0.05) \approx -2.996 \implies t \approx 5.99\,\text{s}
\end{aligned}
\]

#### Ejemplo 2: Conversión rápida a decibelios (Bode)

Convierte \(|G| = 100\), \(|G| = 0.7071\) y \(|G| = 0.01\) a \(\text{dB}\).

\[
\begin{aligned}
20\log_{10}(100) &= +40\,\text{dB}, \qquad 20\log_{10}(0.7071) \approx -3.01\,\text{dB}, \qquad 20\log_{10}(0.01) = -40\,\text{dB}
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Simplifica \(\ln(e^5) - \ln(1)\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
5 - 0 = 5
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Convierte \(|G| = 10\) y \(|G| = 1\) a decibelios.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
+20\,\text{dB} \text{ y } 0\,\text{dB}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Despeja \(t\) de \(e^{-2t} = 0.05\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
t = -\frac{\ln(0.05)}{2} \approx 1.498\,\text{s}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Si una señal cae \(-6\,\text{dB}\), ¿por qué factor lineal aproximado se multiplicó?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
|G| = 10^{-6/20} = 10^{-0.3} \approx 0.501 \approx \frac{1}{2}
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Dos etapas en cascada tienen ganancias \(|G_1| = 20\) y \(|G_2| = 0.05\). Halla la ganancia total en dB.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
|G_{\text{tot}}| = 20 \times 0.05 = 1 \implies 0\,\text{dB}
\end{aligned}
\]

</details>

**Referencia de estudio:** Stewart, *Precálculo* (7ª ed.), Cap. 4.1–4.5.
