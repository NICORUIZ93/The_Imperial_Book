# Módulo 7: Osciladores senoidales y de relajación (Wien, Colpitts, 555)

**Objetivo:** Aplicar el criterio de Barkhausen para diseñar osciladores senoidales (puente de Wien y tanque LC Colpitts) y calcular frecuencia y ciclo útil en osciladores de relajación (temporizador 555 astable).

#### Problema de apertura
Necesitas generar una onda senoidal pura de \(10\,\text{kHz}\) para excitar un puente de sensores o un reloj de pulsos sin depender de un generador externo. ¿Cómo logra un circuito sin señal de entrada arrancar desde el ruido térmico y sostener una frecuencia exacta?

#### Marco teórico y modelo mental
1. **Criterio de Barkhausen (osciladores senoidales):** un lazo con amplificador \(A\) y red selectiva \(\beta(j\omega)\) sostiene oscilación senoidal a \(\omega_0\) si:
   \[|A(j\omega_0)\beta(j\omega_0)| = 1 \quad \text{y} \quad \angle A(j\omega_0)\beta(j\omega_0) = 0^\circ\text{ (o } 360^\circ n\text{)}\]
   Para garantizar el **arranque** desde el ruido inicial se diseña \(|A\beta| \approx 1.05\text{–}1.2\) y luego un limitador suave (diodos o JFET) estabiliza \(|A\beta| = 1\) sin recortar.
2. **Oscilador Puente de Wien (audio/baja frecuencia):** usa una rama RC serie + RC paralelo en \(\beta(s)\) con Op-Amp no inversor:
   \[f_0 = \frac{1}{2\pi R C}, \qquad \beta(j\omega_0) = \frac{1}{3}\angle 0^\circ \implies A_v = 1 + \frac{R_f}{R_1} = \mathbf{3}\;\left(R_f = 2R_1\right)\]
3. **Oscilador Colpitts (RF, tanque LC con divisor capacitivo \(C_1, C_2\)):**
   \[f_0 = \frac{1}{2\pi\sqrt{L\,C_{\text{eq}}}}, \qquad C_{\text{eq}} = \frac{C_1 C_2}{C_1 + C_2}\]
4. **Temporizador 555 en modo astable (onda cuadrada):** carga por \(R_A + R_B\) y descarga solo por \(R_B\) entre \(\frac{1}{3}V_{CC}\) y \(\frac{2}{3}V_{CC}\):
   \[t_H = 0.693(R_A + R_B)C, \qquad t_L = 0.693\,R_B\,C, \qquad f = \frac{1.44}{(R_A + 2R_B)C}, \qquad D = \frac{R_A + R_B}{R_A + 2R_B}\]

### Tema 1: Barkhausen, Puente de Wien, Colpitts y 555 astable · Desarrollo · 45 min

#### Ejemplo resuelto 7.1: Diseño de oscilador Puente de Wien de \(2\,\text{kHz}\)
Se desea generar \(f_0 = 2\,\text{kHz}\) con \(C = 10\,\text{nF}\) y \(R_1 = 10\,\text{k}\Omega\).
1. **Resistencias del puente RC:**
   \[R = \frac{1}{2\pi f_0 C} = \frac{1}{2\pi(2000)(10\times 10^{-9})} \approx \mathbf{7.96\,\text{k}\Omega}\]
2. **Ganancia mínima de arranque:**
   \[A_v = 1 + \frac{R_f}{R_1} \ge 3 \implies R_f \ge 2 R_1 = \mathbf{20\,\text{k}\Omega}\quad (\text{usar } 22\,\text{k}\Omega \text{ con limitación por diodos})\]

#### Práctica guiada (predice antes de desplegar)
En un 555 astable clásico (sin diodos adicionales), ¿puede obtenerse un ciclo útil \(D\) menor o igual al \(50\%\)?

<details>
<summary>Comprobar predicción</summary>

No, porque \(t_H = 0.693(R_A + R_B)C\) siempre es estrictamente mayor que \(t_L = 0.693 R_B C\) (si \(R_A > 0\)), por lo que \(D = \frac{R_A + R_B}{R_A + 2R_B} > 50\%\). Para lograr \(D \le 50\%\) se coloca un diodo en paralelo con \(R_B\) durante la carga.

</details>

#### Detecta el error
Un estudiante diseñó un puente de Wien con \(R_f = 18\,\text{k}\Omega\) y \(R_1 = 10\,\text{k}\Omega\) (\(A_v = 2.8\)). Como \(|A\beta| = 2.8/3 = 0.933 < 1\), toda perturbación se amortigua y el circuito **nunca oscila**.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Un puente de Wien usa \(R = 15.9\,\text{k}\Omega\) y \(C = 10\,\text{nF}\). Calcula su frecuencia de oscilación \(f_0\) y el valor exacto de \(R_f\) si \(R_1 = 12\,\text{k}\Omega\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada:** \(f_0 = \frac{1}{2\pi R C}\) y condición \(1 + R_f/R_1 = 3\).
- **Cálculo:**
  \[f_0 = \frac{1}{2\pi(15.9\times 10^3)(10\times 10^{-9})} \approx \mathbf{1.0\,\text{kHz}}\]
  \[R_f = 2 R_1 = 2(12\,\text{k}\Omega) = \mathbf{24\,\text{k}\Omega}\]
- **Comprobación:** En el punto de equilibrio \(|A\beta| = 3 \times \frac{1}{3} = 1\) y \(\angle\beta = 0^\circ\).

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Un oscilador Colpitts tiene \(L = 10\,\mu\text{H}\), \(C_1 = 200\,\text{pF}\) y \(C_2 = 200\,\text{pF}\). Calcula \(C_{\text{eq}}\) y la frecuencia de oscilación \(f_0\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada:** \(C_{\text{eq}} = \frac{C_1 C_2}{C_1 + C_2}\) y \(f_0 = \frac{1}{2\pi\sqrt{L C_{\text{eq}}}}\).
- **Cálculo:**
  \[C_{\text{eq}} = \frac{200 \cdot 200}{200 + 200} = \mathbf{100\,\text{pF}}\]
  \[f_0 = \frac{1}{2\pi\sqrt{(10\times 10^{-6})(100\times 10^{-12})}} = \frac{1}{2\pi\sqrt{10^{-15}}} \approx \mathbf{5.03\,\text{MHz}}\]
- **Comprobación:** La razón \(C_1/C_2 = 1\) fija el factor de realimentación del tanque para sostener la oscilación RF.

</details>

#### Ejercicio 3 (Nivel 3 · Examen)
Un 555 astable tiene \(R_A = 10\,\text{k}\Omega\), \(R_B = 20\,\text{k}\Omega\) y \(C = 100\,\text{nF}\). Calcula \(t_H\), \(t_L\), la frecuencia \(f\) y el ciclo útil \(D\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada:** \(t_H = 0.693(R_A+R_B)C\), \(t_L = 0.693 R_B C\), \(f = \frac{1}{t_H + t_L}\), \(D = \frac{t_H}{t_H+t_L}\).
- **Cálculo:**
  \[t_H = 0.693(30\,\text{k}\Omega)(100\,\text{nF}) \approx \mathbf{2.08\,\text{ms}}\]
  \[t_L = 0.693(20\,\text{k}\Omega)(100\,\text{nF}) \approx \mathbf{1.39\,\text{ms}}\]
  \[T = 3.47\,\text{ms} \implies f = \frac{1}{3.47\times 10^{-3}} \approx \mathbf{288.6\,\text{Hz}}, \qquad D = \frac{30}{50} = \mathbf{60\%}\]
- **Comprobación:** Usando la fórmula compacta \(f \approx \frac{1.44}{(10\text{k} + 40\text{k})(100\text{n})} = \mathbf{288\,\text{Hz}}\), coincidente.

</details>

## Resumen de fórmulas
| Oscilador | Frecuencia \(f_0\) | Condición de oscilación / Ciclo útil |
|---|---|---|
| Puente de Wien | \(1/(2\pi RC)\) | \(A_v = 1 + R_f/R_1 \ge 3\) |
| Colpitts | \(1/(2\pi\sqrt{L\,C_{\text{eq}}})\), \(C_{\text{eq}} = C_1\parallel_{\text{serie}} C_2\) | \(g_m R_p \ge C_2/C_1\) |
| 555 Astable | \(1.44 / [(R_A + 2R_B)C]\) | \(D = (R_A + R_B)/(R_A + 2R_B) > 50\%\) |

## Bibliografía
- Sedra, A. & Smith, K. *Circuitos microelectrónicos*, Oxford, Cap. 17.
- Boylestad, R. & Nashelsky, L. *Electrónica: teoría de circuitos y dispositivos electrónicos*, Pearson, Cap. 14.
