# Módulo 5: Muestreo (Nyquist-Shannon), aliasing y conversión ADC

Calcularás frecuencias mínimas de muestreo, predecirás frecuencias falsas de aliasing y dimensionarás conversores ADC.

### Tema 1: Teoría puntual y representación visual

El **Teorema de Nyquist-Shannon** exige muestrear estrictamente por encima del doble de la frecuencia máxima: \(f_s > 2 f_{\max}\) (en control digital real se usa \(10\text{–}20\,f_{\max}\)). Si submuestreas, aparece una frecuencia falsa irreversible (**aliasing**) dada por \(f_{\text{alias}} = |f - k f_s|\); por eso siempre va un filtro pasa-bajos analógico **antes** del ADC.

\[
f_s > 2 f_{\max}, \qquad f_{\text{alias}} = |f - k\cdot f_s|, \qquad \Delta V_{\text{ADC}} = \frac{V_{\text{ref}}}{2^N}
\]

![Paso de señal continua a discreta mediante muestreo](/content/figures/senales/plano-s-a-plano-z.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Cálculo exacto de frecuencia alias

Una vibración de \(f = 50\,\text{Hz}\) se muestrea a \(f_s = 60\,\text{Hz}\). ¿Qué frecuencia falsa mide el PLC?

\[
\begin{aligned}
f_{\text{Nyquist}} &= \frac{60}{2} = 30\,\text{Hz} < 50\,\text{Hz} \implies \text{hay aliasing} \\ f_{\text{alias}} &= |50 - 60| = \mathbf{10\,\text{Hz}}
\end{aligned}
\]

#### Ejemplo 2: Resolución de un ADC industrial de 12 bits

Un módulo analógico de PLC tiene 12 bits en rango \(0\text{–}10\,\text{V}\). Calcula su paso mínimo.

\[
\begin{aligned}
\Delta V &= \frac{10\,\text{V}}{2^{12}} = \frac{10}{4096} \approx 2.44\,\text{mV/bit}
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Para una señal limitada a \(f_{\max} = 4\,\text{kHz}\), ¿cuál es la frecuencia mínima de Nyquist?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
f_s > 8\,\text{kHz}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

¿Cuántos niveles discretos tiene un ADC de 12 bits?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
2^{12} = 4096 \text{ niveles}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Una onda de \(70\,\text{Hz}\) se muestrea a \(f_s = 100\,\text{Hz}\). Halla la frecuencia aparente.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
|70 - 100| = 30\,\text{Hz}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Un sensor cambia hasta \(25\,\text{Hz}\). ¿Qué frecuencia de muestreo elegirías en un lazo de control real (regla 10×)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
f_s \approx 250\,\text{Hz} \;(T_s = 4\,\text{ms})
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Una señal de \(180\,\text{Hz}\) se muestrea a \(f_s = 100\,\text{Hz}\). Halla su alias dentro de \([0,\; 50\,\text{Hz}]\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
|180 - 2(100)| = 20\,\text{Hz}
\end{aligned}
\]

</details>

**Referencia de estudio:** Hsu, Cap. 5.6; Ogata, *Sistemas de Control en Tiempo Discreto*, Cap. 3.
