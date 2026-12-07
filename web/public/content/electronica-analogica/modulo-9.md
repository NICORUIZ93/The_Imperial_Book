# Módulo 9: Reguladores lineales, LDOs y diseño integrador analógico

**Objetivo:** Diseñar reguladores lineales serie y LDOs (Low-Dropout), calcular el voltaje mínimo de entrada (\(V_{\text{in,mín}} = V_{\text{out}} + V_{\text{DO}}\)), eficiencia, potencia disipada y presupuesto térmico (\(T_J\)) en una etapa analógica completa.

#### Problema de apertura
Alimentas un microcontrolador de \(3.3\,\text{V}\) que consume \(400\,\text{mA}\) desde una fuente de \(12\,\text{V}\) usando un regulador lineal LM7805/AMS1117 sin disipador (\(R_{\theta JA} = 65^\circ\text{C/W}\)). A los 10 segundos el regulador entra en apagado térmico. ¿Por qué un regulador lineal «tan simple» se sobrecalienta así y cuándo usar un LDO o un pre-regulador?

#### Marco teórico y modelo mental
1. **Principio de regulación lineal serie:** un Op-Amp de error compara una fracción de \(V_{\text{out}}\) contra una referencia interna \(V_{\text{ref}}\) (\(1.25\,\text{V}\) típica) y controla un transistor de paso (BJT NPN/Darlington en clásicos 78xx/LM317, o PNP/PMOS en LDOs):
   \[V_{\text{out}} = V_{\text{ref}}\left(1 + \frac{R_2}{R_1}\right) + I_{\text{adj}}R_2\]
2. **Voltaje de Dropout (\(V_{\text{DO}}\)):** caída mínima \(V_{\text{in}} - V_{\text{out}}\) para mantener la regulación:
   - Reguladores estándar (LM7805, LM317): \(V_{\text{DO}} \approx 1.7\text{–}2.5\,\text{V}\).
   - **LDO (PMOS/PNP):** \(V_{\text{DO}} = I_{\text{out}} R_{DS(\text{on})} \approx 0.1\text{–}0.4\,\text{V}\).
3. **Potencia disipada y eficiencia:** la corriente de entrada es prácticamente igual a la de carga (\(I_{\text{in}} \approx I_{\text{out}} + I_q\)):
   \[P_D \approx (V_{\text{in}} - V_{\text{out}})I_{\text{out}}, \qquad \eta \approx \frac{V_{\text{out}}}{V_{\text{in}}}\]
4. **Límite térmico (\(T_J\)):**
   \[T_J = T_A + P_D \cdot R_{\theta JA} \le T_{J,\text{máx}}\quad (\text{típicamente } 125^\circ\text{C})\]

### Tema 1: LDO, disipación térmica y diseño integrador · Desarrollo · 45 min

#### Ejemplo resuelto 9.1: Cálculo térmico y eficiencia de un LDO
Un LDO entrega \(V_{\text{out}} = 3.3\,\text{V}\) a \(I_{\text{out}} = 0.5\,\text{A}\) desde \(V_{\text{in}} = 5.0\,\text{V}\) con \(V_{\text{DO}} = 0.3\,\text{V}\), \(T_A = 25^\circ\text{C}\) y \(R_{\theta JA} = 50^\circ\text{C/W}\).
1. **Margen de Dropout:** \(V_{\text{in}} - V_{\text{out}} = 1.7\,\text{V} > V_{\text{DO}} = 0.3\,\text{V}\) (regula correctamente).
2. **Potencia disipada y eficiencia:**
   \[P_D = (5.0 - 3.3)(0.5) = \mathbf{0.85\,\text{W}}, \qquad \eta = \frac{3.3}{5.0} = \mathbf{66\%}\]
3. **Temperatura de unión:**
   \[T_J = 25^\circ\text{C} + 0.85(50) = \mathbf{67.5^\circ\text{C}} < 125^\circ\text{C}\quad (\text{seguro sin disipador externo})\]

#### Práctica guiada (predice antes de desplegar)
¿Por qué los LDO modernos usan un **PMOS** como elemento de paso en lugar de un seguidor **NPN**?

<details>
<summary>Comprobar predicción</summary>

Porque un seguidor NPN exige \(V_{\text{in}} \ge V_{\text{out}} + V_{BE} + V_{CE(\text{sat})} \approx V_{\text{out}} + 1.0\,\text{V}\) solo para polarizar la base, mientras que un PMOS en fuente común solo cae \(I_{\text{out}} R_{DS(\text{on})}\) (cientos de \(\text{mV}\)).

</details>

#### Detecta el error
Un diseñador alimentó un LM317 configurado a \(5.0\,\text{V}\) (\(V_{\text{DO}} = 2.0\,\text{V}\)) desde una batería Li-Ion de \(4.2\text{–}3.7\,\text{V}\) o USB de \(5.0\,\text{V}\). Al no cumplir \(V_{\text{in}} \ge V_{\text{out}} + V_{\text{DO}} = 7.0\,\text{V}\), la salida cae sin regulación.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Calcula la resistencia \(R_2\) para un regulador ajustable LM317 (\(V_{\text{ref}} = 1.25\,\text{V}\), \(I_{\text{adj}}\) despreciable) si \(R_1 = 240\,\Omega\) y se desea \(V_{\text{out}} = 5.0\,\text{V}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada:** \(V_{\text{out}} = V_{\text{ref}}\left(1 + \frac{R_2}{R_1}\right)\).
- **Cálculo:**
  \[5.0 = 1.25\left(1 + \frac{R_2}{240}\right) \implies 4 = 1 + \frac{R_2}{240} \implies R_2 = 3(240) = \mathbf{720\,\Omega}\]
- **Comprobación:** Valor comercial cercano \(715\,\Omega\) (\(1\%\)) o \(680\,\Omega + 39\,\Omega\).

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Un LDO de \(3.3\,\text{V}\) con \(V_{\text{DO}} = 0.25\,\text{V}\) se alimenta desde \(12\,\text{V}\) y entrega \(400\,\text{mA}\). Calcula la potencia disipada \(P_D\), la eficiencia \(\eta\) y la temperatura de unión \(T_J\) si \(T_A = 30^\circ\text{C}\) y \(R_{\theta JA} = 65^\circ\text{C/W}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada:** \(P_D = (V_{\text{in}} - V_{\text{out}})I_{\text{out}}\) y \(T_J = T_A + P_D R_{\theta JA}\).
- **Cálculo:**
  \[P_D = (12 - 3.3)(0.4) = 8.7(0.4) = \mathbf{3.48\,\text{W}}, \qquad \eta = \frac{3.3}{12} = \mathbf{27.5\%}\]
  \[T_J = 30 + 3.48(65) = 30 + 226.2 = \mathbf{256.2^\circ\text{C}} \gg 125^\circ\text{C}\]
- **Comprobación:** El regulador se quema o entra en apagado térmico inmediato; se requiere un convertidor Buck previo (de \(12\,\text{V}\) a \(3.8\,\text{V}\)) antes del LDO.

</details>

#### Ejercicio 3 (Nivel 3 · Examen — Diseño integrador analógico)
Diseña una cadena analógica de adquisición para un sensor de \(2\,\text{mV}_{\text{rms}}\) (\(f_{\text{máx}} = 10\,\text{kHz}\), \(R_s = 1\,\text{k}\Omega\)) que debe entregar \(2\,\text{V}_{\text{rms}}\) a un ADC alimentado por un LDO de \(3.3\,\text{V}\). Determina: (a) la ganancia total en \(\text{dB}\), (b) el \(\text{GBWP}\) mínimo si se usa una etapa no inversora, y (c) el \(\text{SR}\) mínimo para no recortar a \(10\,\text{kHz}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada:** Integra ganancia en \(\text{dB}\) (M0), producto ganancia-ancho de banda (M1) y Slew Rate a valor pico \(V_p = \sqrt{2}\,V_{\text{rms}}\) (M1).
- **Cálculo:**
  - **(a) Ganancia:** \(A_v = \frac{2\,\text{V}}{2\,\text{mV}} = \mathbf{1000\,(60\,\text{dB})}\).
  - **(b) GBWP mínimo:** \(\text{GBWP} \ge A_v \cdot f_{\text{máx}} = 1000(10\,\text{kHz}) = \mathbf{10\,\text{MHz}}\) (en la práctica se recomiendan 2 etapas de \(G \approx 31.6\) para no exigir \(\text{GBWP} > 10\,\text{MHz}\) ni amplificar \(V_{\text{OS}}\) por \(1000\) en una sola etapa).
  - **(c) Slew Rate mínimo:** \(V_p = \sqrt{2}(2\,\text{V}) \approx 2.83\,\text{V} \implies \text{SR}_{\text{mín}} = 2\pi(10^4)(2.83) \approx \mathbf{0.18\,\text{V/}\mu\text{s}}\).
- **Comprobación:** Al repartir en dos etapas con filtro pasa-bajos Sallen-Key a \(10\,\text{kHz}\) (M6) y acoplo AC, se minimiza también el ruido térmico integrado (M8).

</details>

## Resumen de fórmulas
| Parámetro | Fórmula | Criterio de diseño |
|---|---|---|
| Tensión ajustable | \(V_{\text{out}} = V_{\text{ref}}(1 + R_2/R_1)\) | \(V_{\text{in}} \ge V_{\text{out}} + V_{\text{DO}}\) |
| Disipación y eficiencia | \(P_D \approx (V_{\text{in}} - V_{\text{out}})I_{\text{out}},\; \eta \approx V_{\text{out}}/V_{\text{in}}\) | Usar Buck si \(V_{\text{in}} \gg V_{\text{out}}\) |
| Temperatura de unión | \(T_J = T_A + P_D R_{\theta JA}\) | Mantener \(T_J \le 125^\circ\text{C}\) |

## Bibliografía
- Horowitz, P. & Hill, W. *The Art of Electronics*, Cambridge University Press, Cap. 9.
- Franco, S. *Design with Operational Amplifiers and Analog Integrated Circuits*, McGraw-Hill, Cap. 12.
