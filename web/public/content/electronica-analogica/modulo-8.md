# Módulo 8: Ruido térmico/shot y relación señal-ruido (SNR)

**Objetivo:** Cuantificar el ruido térmico (Johnson-Nyquist) y ruido de disparo (shot), combinar fuentes no correlacionadas por suma cuadrática y calcular la relación señal-ruido (\(\text{SNR}\)) en preamplificadores.

#### Problema de apertura
Amplificas un micrófono o termopar de \(100\,\mu\text{V}\) con ganancia \(1000\) esperando \(100\,\text{mV}\) limpios, pero la entrada tiene una resistencia de \(100\,\text{k}\Omega\) y un ancho de banda de \(100\,\text{kHz}\). ¿Cuánto ruido térmico inevitable genera la propia resistencia y por qué importa limitar el ancho de banda?

#### Marco teórico y modelo mental
1. **Ruido térmico (Johnson-Nyquist) en toda resistencia \(R\):**
   \[v_{n,\text{rms}} = \sqrt{4 k_B T R\,\Delta f}\]
   donde \(k_B = 1.38\times 10^{-23}\,\text{J/K}\) y a \(T = 300\,\text{K}\), \(4 k_B T \approx \mathbf{1.656\times 10^{-20}\,\text{V}^2/\text{Hz}}\) (densidad espectral \(\sqrt{4k_B T R}\); para \(1\,\text{k}\Omega\) equivale a \(\approx \mathbf{4.07\,\text{nV}/\sqrt{\text{Hz}}}\)).
2. **Ruido de disparo (shot) en uniones PN / colector BJT:**
   \[i_{n,\text{rms}} = \sqrt{2 q I_{DC}\,\Delta f}, \qquad q = 1.602\times 10^{-19}\,\text{C}\]
3. **Suma de fuentes de ruido independientes (no correlacionadas):** se suman sus **potencias (varianzas)**, nunca sus amplitudes lineales:
   \[v_{n,\text{tot}} = \sqrt{v_{n1}^2 + v_{n2}^2 + \cdots}\]
4. **Relación señal-ruido (\(\text{SNR}\)):**
   \[\text{SNR}_{\text{dB}} = 20\log_{10}\left(\frac{V_{s,\text{rms}}}{V_{n,\text{rms}}}\right)\]
5. **Fórmula de Friis (cascada de etapas):** la primera etapa (preamplificador de bajo ruido, LNA) domina el ruido total; sus ganancias atenúan el impacto del ruido de etapas posteriores.

### Tema 1: Ruido térmico, ruido shot, suma RMS y SNR · Desarrollo · 45 min

#### Ejemplo resuelto 8.1: Ruido térmico de un resistor y SNR
Una resistencia de \(R = 50\,\text{k}\Omega\) a \(T = 300\,\text{K}\) opera en un ancho de banda \(\Delta f = 20\,\text{kHz}\) con una señal útil de \(V_{s,\text{rms}} = 1\,\text{mV}\).
1. **Tensión RMS de ruido térmico:**
   \[v_{n,\text{rms}} = \sqrt{(1.656\times 10^{-20})(5\times 10^4)(2\times 10^4)} = \sqrt{1.656\times 10^{-11}} \approx \mathbf{4.07\,\mu\text{V}_{\text{rms}}}\]
2. **SNR resultante:**
   \[\text{SNR}_{\text{dB}} = 20\log_{10}\left(\frac{1\times 10^{-3}}{4.07\times 10^{-6}}\right) = 20\log_{10}(245.7) \approx \mathbf{47.8\,\text{dB}}\]

#### Práctica guiada (predice antes de desplegar)
Si dos fuentes independientes de ruido miden \(3\,\mu\text{V}_{\text{rms}}\) y \(4\,\mu\text{V}_{\text{rms}}\), ¿el ruido total es \(7\,\mu\text{V}_{\text{rms}}\)?

<details>
<summary>Comprobar predicción</summary>

No: al no estar correlacionadas, se suman en cuadratura (RMS): \(\sqrt{3^2 + 4^2} = \mathbf{5\,\mu\text{V}_{\text{rms}}}\).

</details>

#### Detecta el error
Un ingeniero diseñó un preamplificador de sensor de temperatura DC con ancho de banda abierto hasta \(10\,\text{MHz}\) en lugar de filtrar a \(100\,\text{Hz}\). Como \(v_n \propto \sqrt{\Delta f}\), aumentó innecesariamente el ruido térmico en \(\sqrt{10^5} \approx 316\) veces (\(+50\,\text{dB}\) de ruido).

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Calcula la densidad espectral de ruido térmico \(e_n = \sqrt{4k_B T R}\) (en \(\text{nV}/\sqrt{\text{Hz}}\)) de una resistencia de \(R = 10\,\text{k}\Omega\) a \(T = 300\,\text{K}\), y el ruido total integrado en \(\Delta f = 10\,\text{kHz}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada:** \(e_n = \sqrt{4k_B T R}\) y \(v_{n,\text{rms}} = e_n\sqrt{\Delta f}\).
- **Cálculo:**
  \[e_n = \sqrt{1.656\times 10^{-20} \cdot 10^4} = \sqrt{1.656\times 10^{-16}} \approx \mathbf{12.87\,\text{nV}/\sqrt{\text{Hz}}}\]
  \[v_{n,\text{rms}} = 12.87\times 10^{-9}\sqrt{10^4} = 12.87\times 10^{-9}(100) \approx \mathbf{1.29\,\mu\text{V}_{\text{rms}}}\]
- **Comprobación:** Como \(10\,\text{k}\Omega = 10 \times 1\,\text{k}\Omega\), su densidad es \(\sqrt{10}\,(4.07) \approx 12.87\,\text{nV}/\sqrt{\text{Hz}}\).

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Por un diodo circula una corriente continua \(I_{DC} = 1\,\text{mA}\). Calcula la corriente RMS de ruido shot en un ancho de banda \(\Delta f = 1\,\text{MHz}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada:** \(i_{n,\text{rms}} = \sqrt{2 q I_{DC}\,\Delta f}\) con \(q = 1.602\times 10^{-19}\,\text{C}\).
- **Cálculo:**
  \[i_{n,\text{rms}} = \sqrt{2(1.602\times 10^{-19})(10^{-3})(10^6)} = \sqrt{3.204\times 10^{-16}} \approx \mathbf{17.9\,\text{nA}_{\text{rms}}}\]
- **Comprobación:** La densidad espectral de shot es \(\sqrt{2qI_{DC}} \approx 17.9\,\text{pA}/\sqrt{\text{Hz}}\), que al multiplicar por \(\sqrt{10^6} = 1000\) da \(17.9\,\text{nA}\).

</details>

#### Ejercicio 3 (Nivel 3 · Examen)
Un Op-Amp tiene densidad de ruido de voltaje de entrada \(e_{n,\text{op}} = 8\,\text{nV}/\sqrt{\text{Hz}}\) y se conecta a un sensor con resistencia serie \(R_s = 2.2\,\text{k}\Omega\) (\(e_{n,R} \approx 6.04\,\text{nV}/\sqrt{\text{Hz}}\)) en \(\Delta f = 25\,\text{kHz}\). Si el sensor entrega \(V_{s,\text{rms}} = 500\,\mu\text{V}\), calcula el ruido total referido a la entrada y la \(\text{SNR}\) en \(\text{dB}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada:** \(e_{n,\text{tot}} = \sqrt{e_{n,\text{op}}^2 + e_{n,R}^2}\) y \(v_{n,\text{tot}} = e_{n,\text{tot}}\sqrt{\Delta f}\).
- **Cálculo:**
  \[e_{n,\text{tot}} = \sqrt{8^2 + 6.04^2} = \sqrt{64 + 36.48} \approx \mathbf{10.02\,\text{nV}/\sqrt{\text{Hz}}}\]
  \[v_{n,\text{tot}} = 10.02\times 10^{-9}\sqrt{25000} \approx 10.02\times 10^{-9}(158.11) \approx \mathbf{1.58\,\mu\text{V}_{\text{rms}}}\]
  \[\text{SNR}_{\text{dB}} = 20\log_{10}\left(\frac{500\,\mu\text{V}}{1.58\,\mu\text{V}}\right) = 20\log_{10}(316.5) \approx \mathbf{50.0\,\text{dB}}\]
- **Comprobación:** Como \(R_s\) y el Op-Amp son fuentes independientes, la combinación cuadrática mantiene el piso de ruido en \(1.58\,\mu\text{V}\) antes de la ganancia.

</details>

## Resumen de fórmulas
| Tipo de ruido | Fórmula | Regla práctica (\(300\,\text{K}\)) |
|---|---|---|
| Ruido térmico | \(v_{n,\text{rms}} = \sqrt{4k_B T R\,\Delta f}\) | \(1\,\text{k}\Omega \leftrightarrow 4.07\,\text{nV}/\sqrt{\text{Hz}}\) |
| Ruido shot | \(i_{n,\text{rms}} = \sqrt{2 q I_{DC}\,\Delta f}\) | Proporcional a \(\sqrt{I_{DC}}\) |
| Combinación / SNR | \(v_{n,\text{tot}} = \sqrt{\sum v_{ni}^2},\; \text{SNR} = 20\log_{10}(V_s/V_n)\) | Filtrar \(\Delta f\) al mínimo útil |

## Bibliografía
- Franco, S. *Design with Operational Amplifiers and Analog Integrated Circuits*, McGraw-Hill, Cap. 7.
- Horowitz, P. & Hill, W. *The Art of Electronics*, Cambridge University Press, Cap. 8.
