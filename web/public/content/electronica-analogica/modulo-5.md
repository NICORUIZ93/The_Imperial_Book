# Módulo 5: Estabilidad en amplificadores y compensación dominante

**Objetivo:** Evaluar el margen de fase (PM) y margen de ganancia (GM) en lazos realimentados, diagnosticar oscilaciones por cargas capacitivas y diseñar redes de compensación por polo dominante.

#### Problema de apertura
Conectas un Op-Amp como seguidor de ganancia unitaria directamente a un cable coaxial de \(5\,\text{nF}\) y en lugar de una señal limpia aparece una oscilación sostenida de \(800\,\text{kHz}\). ¿Cómo puede oscilar un circuito con realimentación *negativa*?

#### Marco teórico y modelo mental
Aunque la realimentación sea negativa en DC, los polos internos del amplificador introducen desfase adicional a alta frecuencia. Cuando la ganancia de lazo \(T(j\omega) = A(j\omega)\beta(j\omega)\) acumula \(-180^\circ\) de desfase adicional, la realimentación negativa se vuelve **positiva**.
1. **Criterio de estabilidad (Nyquist/Bode):**
   - **Frecuencia de cruce de ganancia (\(\omega_{gc}\)):** donde \(|A(j\omega_{gc})\beta| = 1\,(0\,\text{dB})\).
   - **Margen de fase (\(\text{PM}\)):**
     \[\text{PM} = 180^\circ + \angle T(j\omega_{gc})\]
     Para respuesta bien amortiguada sin sobreimpulso excesivo se exige típicamente \(\text{PM} \ge 45^\circ\) (ideal \(\ge 60^\circ\)).
   - **Margen de ganancia (\(\text{GM}\)):** \(-20\log_{10}|T(j\omega_{-180^\circ})|\) donde \(\angle T = -180^\circ\).
2. **Compensación por polo dominante (capacitor Miller \(C_c\)):** introduce un polo muy bajo \(f_{p1}\) para que \(|A\beta|\) cruce \(0\,\text{dB}\) antes de llegar al segundo polo \(f_{p2}\):
   \[\text{Si } f_{gc} = f_{p2} \implies \text{PM} \approx 45^\circ, \qquad \text{si } f_{gc} \le \frac{f_{p2}}{2} \implies \text{PM} \ge 63.4^\circ\]
3. **Aislamiento de carga capacitiva \(C_L\):** la resistencia de salida \(R_o\) forma un polo con \(C_L\) en \(f_{pL} = \frac{1}{2\pi R_o C_L}\); se corrige intercalando una resistencia serie de aislamiento \(R_{\text{iso}}\) (\(10\text{–}100\,\Omega\)) fuera o dentro del lazo con capacitor de adelanto \(C_f\).

### Tema 1: Margen de fase, carga capacitiva y compensación · Desarrollo · 45 min

#### Ejemplo resuelto 5.1: Margen de fase de un amplificador de dos polos
Un amplificador tiene ganancia DC \(A_0 = 1000\,(60\,\text{dB})\) y dos polos en \(f_{p1} = 10\,\text{kHz}\) y \(f_{p2} = 1\,\text{MHz}\). Se configura con \(\beta = 0.1\) (\(A_{v,\text{CL}} \approx 10\)).
1. **Ganancia de lazo en DC:** \(T_0 = A_0 \beta = 1000(0.1) = 100\,(40\,\text{dB})\).
2. **Frecuencia de cruce de ganancia (\(f_{gc}\)):** desde \(10\,\text{kHz}\) cae a \(-20\,\text{dB/década}\), así que los \(40\,\text{dB}\) se pierden en 2 décadas:
   \[f_{gc} = 10\,\text{kHz} \times 10^2 = \mathbf{1\,\text{MHz}} = f_{p2}\]
3. **Margen de fase:**
   \[\angle T(f_{gc}) = -\arctan\left(\frac{1\,\text{MHz}}{10\,\text{kHz}}\right) - \arctan\left(\frac{1\,\text{MHz}}{1\,\text{MHz}}\right) = -89.4^\circ - 45^\circ = -134.4^\circ\]
   \[\text{PM} = 180^\circ - 134.4^\circ = \mathbf{45.6^\circ}\]

#### Práctica guiada (predice antes de desplegar)
¿Por qué la configuración de **seguidor de voltaje (\(\beta = 1\))** es el peor caso de estabilidad frente a una ganancia de \(10\) (\(\beta = 0.1\))?

<details>
<summary>Comprobar predicción</summary>

Porque con \(\beta = 1\) la ganancia de lazo \(|A\beta| = |A|\) es máxima, empujando \(f_{gc}\) hasta la frecuencia más alta posible, donde los polos secundarios ya aportan mucho desfase negativo.

</details>

#### Detecta el error
Un técnico midió \(\text{PM} = -10^\circ\) en su simulación de Bode y aun así montó la placa esperando que solo tuviera «un poco de ruido». Un margen de fase \(\le 0^\circ\) implica polos en el semiplano derecho: el circuito **oscila** de forma sostenida.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Un lazo realimentado tiene \(\angle T(j\omega_{gc}) = -125^\circ\) en la frecuencia donde \(|T| = 0\,\text{dB}\). ¿Cuál es su margen de fase \(\text{PM}\)? ¿Cumple el criterio estándar \(\text{PM} \ge 45^\circ\)?

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada:** \(\text{PM} = 180^\circ + \angle T(j\omega_{gc})\).
- **Cálculo:**
  \[\text{PM} = 180^\circ - 125^\circ = \mathbf{55^\circ}\]
- **Comprobación:** Como \(55^\circ \ge 45^\circ\), el sistema es **estable** y tendrá un amortiguamiento limpio.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Un Op-Amp con \(R_o = 100\,\Omega\) y \(\text{GBWP} = 5\,\text{MHz}\) se usa como seguidor (\(\beta = 1\)) conectado a una carga capacitiva \(C_L = 1\,\text{nF}\). Calcula el polo externo \(f_{pL}\) introducido por \(C_L\) y explica si amenaza la estabilidad.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada:** \(f_{pL} = \frac{1}{2\pi R_o C_L}\). Si \(f_{pL} < \text{GBWP}\), el polo externo resta fase antes del cruce \(0\,\text{dB}\).
- **Cálculo:**
  \[f_{pL} = \frac{1}{2\pi(100)(1\times 10^{-9})} \approx \mathbf{1.59\,\text{MHz}}\]
- **Comprobación:** Como \(1.59\,\text{MHz} < 5\,\text{MHz}\), en el cruce a \(5\,\text{MHz}\) este polo aporta \(-\arctan(5/1.59) \approx -72.4^\circ\) sobre los \(-90^\circ\) internos (\(\text{PM} \approx 17.6^\circ\)), produciendo fuerte ringing o inestabilidad.

</details>

#### Ejercicio 3 (Nivel 3 · Examen)
Un amplificador de 2 polos (\(A_0 = 100\,\text{dB} = 10^5\), \(f_{p2} = 500\,\text{kHz}\)) debe operar estable en ganancia unitaria (\(\beta = 1\)) con \(\text{PM} \ge 60^\circ\). ¿Dónde debe ubicarse el polo dominante \(f_{p1}\) tras la compensación?

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada:** Para \(\text{PM} \ge 60^\circ\) con el 1.er polo en \(-90^\circ\), el 2.º polo puede aportar como máximo \(-30^\circ\): \(\tan(30^\circ) = \frac{f_{gc}}{f_{p2}} \implies f_{gc} \le 0.577 f_{p2}\). Con caída de \(-20\,\text{dB/década}\), \(f_{gc} = A_0 f_{p1}\).
- **Cálculo:**
  \[f_{gc,\text{máx}} = 0.577(500\,\text{kHz}) \approx 288.7\,\text{kHz}\]
  \[f_{p1} = \frac{f_{gc,\text{máx}}}{A_0} = \frac{288.7\times 10^3}{10^5} \approx \mathbf{2.89\,\text{Hz}}\]
- **Comprobación:** Es por esto que los Op-Amp compensados internamente (como el LM741 o TL081) tienen su polo dominante en apenas \(5\text{–}10\,\text{Hz}\).

</details>

## Resumen de fórmulas
| Concepto | Fórmula | Criterio |
|---|---|---|
| Margen de fase | \(\text{PM} = 180^\circ + \angle T(j\omega_{gc})\) | \(\ge 45^\circ\) (óptimo \(\ge 60^\circ\)) |
| Polo de carga capacitiva | \(f_{pL} = 1 / (2\pi R_o C_L)\) | Si \(f_{pL} < f_{gc}\), aislar con \(R_{\text{iso}}\) |
| Polo dominante (\(\beta=1\)) | \(f_{p1} = f_{gc} / A_0\) | Fija \(\text{PM}\) frente a \(f_{p2}\) |

## Bibliografía
- Sedra, A. & Smith, K. *Circuitos microelectrónicos*, Oxford, Cap. 10.
- Franco, S. *Design with Operational Amplifiers and Analog Integrated Circuits*, McGraw-Hill, Cap. 8.
