# Módulo 0: Señales elementales: escalón u(t), impulso δ(t), rampa y energía/potencia

Clasificarás señales continuas y discretas, operarás desplazamientos temporales y dominarás las tres señales de prueba estándar de Control.

### Tema 1: Teoría puntual y representación visual

En ingeniería de control las entradas fundamentales son el **impulso** \(\delta(t)\) (área 1 en \(t=0\)), el **escalón** \(u(t)\) (0 para \(t<0\), 1 para \(t\ge 0\)) y la **rampa** \(r(t) = t\,u(t)\). Un desplazamiento \(x(t - t_0)\) con \(t_0 > 0\) retrasa la señal hacia la derecha.

\[
\int_{-\infty}^{\infty} f(t)\,\delta(t - t_0)\,dt = f(t_0), \qquad E = \int_{-\infty}^{\infty} |x(t)|^2\,dt
\]

![Señales elementales impulso, escalón y rampa](/content/figures/senales/senales-elementales.svg)

#### Entorno opcional para simulaciones PLC / digitales (Windows, macOS y Linux)
| Sistema Operativo | Comando oficial |
|---|---|
| **Windows 11/10** | `winget install -e --id Python.Python.3.12` |
| **macOS** | `brew install python` |
| **Linux (Ubuntu/Debian)** | `sudo apt update && sudo apt install -y python3` |

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Propiedad de muestreo del impulso

Evalúa \(\int_{-\infty}^{\infty} (t^2 + 4)\,\delta(t - 2)\,dt\).

\[
\begin{aligned}
\int_{-\infty}^{\infty} (t^2 + 4)\,\delta(t - 2)\,dt &= (2)^2 + 4 = 8
\end{aligned}
\]

#### Ejemplo 2: Energía total de un decaimiento exponencial

Calcula la energía de \(x(t) = e^{-2t}u(t)\).

\[
\begin{aligned}
E &= \int_0^{\infty} (e^{-2t})^2\,dt = \int_0^{\infty} e^{-4t}\,dt = \frac{1}{4}
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Evalúa \(\int_{-\infty}^\infty \cos(t)\,\delta(t)\,dt\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\cos(0) = 1
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

¿Qué representa \(u(t) - u(t - 4)\)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\text{Pulso rectangular de amplitud } 1 \text{ en } [0, 4]
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Calcula la energía de \(x(t) = 3e^{-t}u(t)\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
E = \int_0^\infty 9e^{-2t}\,dt = \frac{9}{2} = 4.5
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Halla la potencia promedio de \(x(t) = 5\cos(10t)\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
P = \frac{A^2}{2} = \frac{25}{2} = 12.5
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Evalúa \(\int_0^5 (3t + 1)\,\delta(t - 2)\,dt\) y \(\int_0^5 (3t + 1)\,\delta(t + 2)\,dt\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\text{Primera: } 3(2)+1 = 7; \qquad \text{Segunda: } 0 \;(\text{el impulso en } t=-2 \text{ queda fuera de } [0,5])
\end{aligned}
\]

</details>

**Referencia de estudio:** Hsu, *Señales y Sistemas (Schaum)*, Cap. 1.
