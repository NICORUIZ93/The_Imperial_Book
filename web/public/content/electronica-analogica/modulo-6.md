# Módulo 6: Filtros activos de orden superior (Sallen-Key y MFB)

**Objetivo:** Diseñar filtros activos pasa-bajos, pasa-altos y pasa-banda de 2.º orden con topologías Sallen-Key y realimentación múltiple (MFB), ajustando frecuencia natural \(\omega_0\) y factor de calidad \(Q\) (Butterworth, Bessel, Chebyshev).

#### Problema de apertura
Necesitas eliminar el ruido de conmutación de \(50\,\text{kHz}\) encima de una señal de audio de \(10\,\text{kHz}\) con al menos \(-40\,\text{dB/década}\) de caída y sin usar inductores pesados ni voluminosos. ¿Cómo logras polos complejos conjugados usando solo resistencias, capacitores y Op-Amps?

#### Marco teórico y modelo mental
Un filtro pasa-bajos de 2.º orden tiene función de transferencia estándar:
\[H(s) = \frac{K\,\omega_0^2}{s^2 + \frac{\omega_0}{Q}s + \omega_0^2}\]
- **Butterworth (máximamente plano en banda de paso):** para 2.º orden exige \(Q = \frac{1}{\sqrt{2}} \approx 0.7071\) (atenuación de \(-40\,\text{dB/década}\) sin pico resonante).
- **Topología Sallen-Key pasa-bajos (con ganancia \(K = 1 + R_B/R_A\), \(R_1=R_2=R\), \(C_1=C_2=C\)):**
  \[\omega_0 = \frac{1}{RC}, \qquad Q = \frac{1}{3 - K}\]
  - Si \(K = 1\) (seguidor): \(Q = 0.5\) (sobreamortiguado).
  - Para **Butterworth** (\(Q = 0.7071\)): \(3 - K = \sqrt{2} \implies K = 3 - \sqrt{2} \approx \mathbf{1.586}\) (\(R_B / R_A = 0.586\)).
  - ¡Peligro!: si \(K \ge 3\), \(Q \to \infty\) o se vuelve negativo y el filtro **oscila**.
- **Alternativa \(K = 1\) con \(C_1 \ne C_2\):** con \(R_1 = R_2 = R\) y seguidor unitario (\(K=1\)), \(Q = \frac{1}{2}\sqrt{\frac{C_1}{C_2}}\) y \(\omega_0 = \frac{1}{R\sqrt{C_1 C_2}}\), permitiendo \(Q = 0.7071\) si \(C_1 = 2 C_2\).
- **Topología MFB (Multiple Feedback):** inversora, menor sensibilidad a tolerancias para \(Q\) altos (\(Q > 2\)) y mejor rechazo en alta frecuencia porque un capacitor realimenta directamente a la salida.

### Tema 1: Sallen-Key, Butterworth y MFB · Desarrollo · 45 min

#### Ejemplo resuelto 6.1: Diseño de Sallen-Key pasa-bajos Butterworth de \(1\,\text{kHz}\)
Diseña un filtro pasa-bajos Butterworth de 2.º orden a \(f_0 = 1\,\text{kHz}\) con \(R_1 = R_2 = R\) y \(C_1 = C_2 = 10\,\text{nF}\).
1. **Resistencia \(R\):**
   \[R = \frac{1}{2\pi f_0 C} = \frac{1}{2\pi (1000)(10\times 10^{-9})} \approx \mathbf{15.92\,\text{k}\Omega}\]
2. **Ganancia \(K\) para Butterworth (\(Q = 0.7071\)):**
   \[K = 3 - \frac{1}{0.7071} = 3 - 1.4142 = \mathbf{1.586}\]
3. **Divisor de realimentación (\(R_A = 10\,\text{k}\Omega\)):**
   \[\frac{R_B}{R_A} = K - 1 = 0.586 \implies R_B = \mathbf{5.86\,\text{k}\Omega}\]

#### Práctica guiada (predice antes de desplegar)
¿Qué sucede en un filtro Sallen-Key de componentes iguales (\(R_1=R_2, C_1=C_2\)) si por error montas \(R_B = 2 R_A\) (\(K = 3\))?

<details>
<summary>Comprobar predicción</summary>

El término de amortiguamiento \(3 - K\) se vuelve \(0\) (\(Q \to \infty\)), los polos caen sobre el eje \(j\omega\) y el filtro se convierte en un **oscilador** a \(f_0\).

</details>

#### Detecta el error
Un diseñador conectó en cascada dos etapas pasa-bajos idénticas de \(Q = 0.7071\) creyendo que la cascada seguía siendo Butterworth de 4.º orden. En realidad, en un Butterworth de 4.º orden las dos etapas tienen \(Q\) distintos (\(Q_1 = 0.541\) y \(Q_2 = 1.307\)); si repites \(Q = 0.7071\), la caída a \(f_0\) es de \(-6\,\text{dB}\) en lugar de \(-3\,\text{dB}\).

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Un filtro pasa-bajos Sallen-Key usa \(R_1 = R_2 = 10\,\text{k}\Omega\), \(C_1 = C_2 = 4.7\,\text{nF}\) y ganancia \(K = 1.586\). Calcula la frecuencia de corte \(f_0\) y el factor \(Q\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada:** \(f_0 = \frac{1}{2\pi R C}\) y \(Q = \frac{1}{3 - K}\).
- **Cálculo:**
  \[f_0 = \frac{1}{2\pi(10^4)(4.7\times 10^{-9})} \approx \mathbf{3.39\,\text{kHz}}\]
  \[Q = \frac{1}{3 - 1.586} = \frac{1}{1.414} \approx \mathbf{0.707}\]
- **Comprobación:** Con \(Q = 0.707\) la respuesta es Butterworth sin sobrepico en banda de paso.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Diseña un Sallen-Key pasa-bajos Butterworth con seguidor unitario (\(K = 1\)) a \(f_0 = 5\,\text{kHz}\) usando \(R_1 = R_2 = 10\,\text{k}\Omega\). Calcula \(C_1\) y \(C_2\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada:** Con \(K = 1\) y \(R_1 = R_2 = R\), \(Q = \frac{1}{2}\sqrt{\frac{C_1}{C_2}} = \frac{1}{\sqrt{2}} \implies C_1 = 2 C_2\), y \(\omega_0 = \frac{1}{R\sqrt{C_1 C_2}} = \frac{1}{R C_2\sqrt{2}}\).
- **Cálculo:**
  \[C_2 = \frac{1}{2\pi f_0 R \sqrt{2}} = \frac{1}{2\pi(5000)(10^4)(1.4142)} \approx \mathbf{2.25\,\text{nF}}\]
  \[C_1 = 2 C_2 \approx \mathbf{4.50\,\text{nF}}\]
- **Comprobación:** \(f_0 = \frac{1}{2\pi(10^4)\sqrt{4.5\times 2.25\times 10^{-18}}} = 5.0\,\text{kHz}\) y \(Q = 0.5\sqrt{2} = 0.707\).

</details>

#### Ejercicio 3 (Nivel 3 · Examen)
¿Cuánta atenuación adicional respecto a \(f_0 = 1\,\text{kHz}\) ofrece un filtro pasa-bajos de 4.º orden (dos etapas de 2.º orden en cascada) a \(f = 10\,\text{kHz}\)? ¿Y un filtro de 6.º orden?

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada:** Cada polo aporta \(-20\,\text{dB/década}\) por encima de \(f_0\), así que un filtro de orden \(n\) atenúa a \(-20n\,\text{dB/década}\).
- **Cálculo:** De \(1\,\text{kHz}\) a \(10\,\text{kHz}\) hay exactamente \(1\) década:
  - **4.º orden (\(n=4\)):** \(-20(4) = \mathbf{-80\,\text{dB}}\) (factor \(10\,000\) en voltaje).
  - **6.º orden (\(n=6\)):** \(-20(6) = \mathbf{-120\,\text{dB}}\) (factor \(10^6\) en voltaje).
- **Comprobación:** A \(10 f_0\), la aproximación asintótica de Butterworth coincide casi exactamente con la fórmula exacta \(-10\log_{10}(1 + (f/f_0)^{2n})\).

</details>

## Resumen de fórmulas
| Concepto | Fórmula | Notas |
|---|---|---|
| Sallen-Key (\(R, C\) iguales) | \(\omega_0 = \frac{1}{RC},\; Q = \frac{1}{3-K}\) | Butterworth: \(K = 1.586\) |
| Sallen-Key (\(K=1\)) | \(\omega_0 = \frac{1}{R\sqrt{C_1 C_2}},\; Q = \frac{1}{2}\sqrt{\frac{C_1}{C_2}}\) | Butterworth: \(C_1 = 2C_2\) |
| Pendiente asintótica orden \(n\) | \(-20n\,\text{dB/década}\) | 2.º orden: \(-40\,\text{dB/déc}\) |

## Bibliografía
- Franco, S. *Design with Operational Amplifiers and Analog Integrated Circuits*, McGraw-Hill, Cap. 3–4.
- Sedra, A. & Smith, K. *Circuitos microelectrónicos*, Oxford, Cap. 16.
