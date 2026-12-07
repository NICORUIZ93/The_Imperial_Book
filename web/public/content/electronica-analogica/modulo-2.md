# Módulo 2: Amplificadores multietapa y espejos de corriente

**Objetivo:** Analizar amplificadores en cascada (CE–CC, par diferencial) acoplados en DC/AC y diseñar espejos de corriente BJT/MOSFET para polarización activa.

#### Problema de apertura
Una sola etapa emisor común puede dar \(A_v = -100\), pero su impedancia de salida \(R_o \approx R_C = 5\,\text{k}\Omega\) cae drásticamente si conectas un parlante o carga de \(100\,\Omega\). ¿Cómo conservar la ganancia de voltaje y entregar corriente a cargas bajas sin capacitores gigantes de acoplo?

#### Marco teórico y modelo mental
1. **Amplificadores en cascada:** la carga de la etapa \(k\) es la impedancia de entrada \(Z_{\text{in},k+1}\) de la etapa siguiente. La ganancia total en vacío cargado es:
   \[A_{v,\text{tot}} = A_{v1} \cdot A_{v2} \cdots A_{vn} \quad \text{con } R_{L,k} = Z_{\text{in},k+1}\]
   - Combinación clásica **CE + CC (seguidor de emisor):** la 1.ª etapa da alta ganancia de voltaje y la 2.ª da alta \(Z_{\text{in}}\) y baja \(Z_{\text{out}}\) para manejar carga.
2. **Espejo de corriente básico:** copia una corriente de referencia \(I_{\text{ref}}\) hacia una o varias ramas de salida:
   - **BJT (con \(\beta\) finito):** \(I_o = \frac{I_{\text{ref}}}{1 + 2/\beta}\) (para \(\beta \gg 2\), \(I_o \approx I_{\text{ref}}\) si ambos transistores son idénticos).
   - **MOSFET (en saturación):** \(I_o = I_{\text{ref}} \frac{(W/L)_2}{(W/L)_1}\) (con \(I_G = 0\), sin error por \(\beta\)).
3. **Par diferencial (etapa de entrada de todo Op-Amp):** amplifica la diferencia \(v_d = v_1 - v_2\) con ganancia diferencial \(A_d = g_m R_C\) (o \(\frac{1}{2}g_m R_C\) en salida simple) y rechaza señales en modo común (\(A_{\text{cm}} \approx -\frac{R_C}{2R_{EE}}\)), medido por el rechazo en modo común:
   \[\text{CMRR}_{\text{dB}} = 20\log_{10}\left|\frac{A_d}{A_{\text{cm}}}\right|\]

### Tema 1: Cascadas, espejos de corriente y par diferencial · Desarrollo · 45 min

#### Ejemplo resuelto 2.1: Cascada CE + Seguidor de emisor (CC)
Una etapa CE (\(g_{m1} = 40\,\text{mS}, R_{C1} = 4\,\text{k}\Omega\)) ataca un seguidor CC (\(r_{\pi 2} = 1\,\text{k}\Omega, \beta_2 = 100, R_{E2} = 1\,\text{k}\Omega\)) con carga final \(R_L = 1\,\text{k}\Omega\).
1. **Impedancia de entrada del seguidor (etapa 2):**
   \[R_{E,\text{tot}} = R_{E2} \parallel R_L = 1\,\text{k} \parallel 1\,\text{k} = 500\,\Omega\]
   \[Z_{\text{in}2} = r_{\pi 2} + (\beta_2 + 1)R_{E,\text{tot}} = 1\,\text{k}\Omega + 101(500\,\Omega) = \mathbf{51.5\,\text{k}\Omega}\]
2. **Ganancia de la etapa 1 (cargada por \(Z_{\text{in}2}\)):**
   \[A_{v1} = -g_{m1}(R_{C1} \parallel Z_{\text{in}2}) = -0.04(4000 \parallel 51500) \approx -0.04(3712) = \mathbf{-148.5}\]
3. **Ganancia del seguidor (etapa 2):** \(A_{v2} \approx \frac{500}{500 + 1/g_{m2}} \approx \mathbf{0.98} \implies A_{v,\text{tot}} \approx \mathbf{-145.5}\).

#### Práctica guiada (predice antes de desplegar)
En un par diferencial, ¿por qué reemplazar la resistencia de cola \(R_{EE}\) por un espejo de corriente aumenta drásticamente el \(\text{CMRR}\)?

<details>
<summary>Comprobar predicción</summary>

Porque un espejo de corriente ideal tiene resistencia de salida \(r_o\) muy alta (decenas o cientos de \(\text{k}\Omega\)), lo que hace tender la ganancia en modo común \(A_{\text{cm}} \propto \frac{1}{2 r_o}\) hacia cero y eleva el \(\text{CMRR}\).

</details>

#### Detecta el error
Un estudiante conectó \(R_L = 100\,\Omega\) directamente al colector de una etapa CE (\(R_C = 4\,\text{k}\Omega\)) esperando \(A_v \approx -160\), pero midió solo \(A_v \approx -4\). ¿Qué pasó y cómo se corrige?

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Un espejo de corriente BJT tiene \(V_{CC} = 12\,\text{V}\), \(V_{BE} = 0.7\,\text{V}\), \(R_{\text{ref}} = 5.65\,\text{k}\Omega\) y \(\beta = 100\). Calcula \(I_{\text{ref}}\) y la corriente de salida \(I_o\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada:** \(I_{\text{ref}} = \frac{V_{CC} - V_{BE}}{R_{\text{ref}}}\) y \(I_o = \frac{I_{\text{ref}}}{1 + 2/\beta}\).
- **Cálculo:**
  \[I_{\text{ref}} = \frac{12 - 0.7}{5.65\,\text{k}\Omega} = \mathbf{2.0\,\text{mA}}\]
  \[I_o = \frac{2.0\,\text{mA}}{1 + 2/100} = \frac{2.0}{1.02} \approx \mathbf{1.96\,\text{mA}}\]
- **Comprobación:** El error por corriente de base es \(\approx 2\%\) (\(40\,\mu\text{A}\) divididos en las dos bases).

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Un espejo de corriente MOSFET tiene \(I_{\text{ref}} = 250\,\mu\text{A}\) en \(Q_1\) con relación \((W/L)_1 = 10\). Si \(Q_2\) tiene \((W/L)_2 = 40\) y ambos operan en saturación (ignorando modulación de longitud de canal \(\lambda\)), halla \(I_o\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada:** Como ambos MOSFET comparten el mismo \(V_{GS}\), \(I_o = I_{\text{ref}}\frac{(W/L)_2}{(W/L)_1}\).
- **Cálculo:**
  \[I_o = 250\,\mu\text{A} \cdot \frac{40}{10} = \mathbf{1.0\,\text{mA}}\]
- **Comprobación:** La razón de espejado es \(4:1\) sin pérdida por corriente de compuerta (\(I_G = 0\)).

</details>

#### Ejercicio 3 (Nivel 3 · Examen)
Un par diferencial BJT está polarizado con corriente de cola \(I_{EE} = 2\,\text{mA}\), \(R_C = 5\,\text{k}\Omega\) y resistencia de cola \(R_{EE} = 25\,\text{k}\Omega\) (\(V_T = 25\,\text{mV}\)). Halla la ganancia diferencial de salida simple \(A_d\), la ganancia en modo común \(A_{\text{cm}}\) y el \(\text{CMRR}\) en \(\text{dB}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada:** Cada transistor conduce \(I_C = I_{EE}/2 = 1\,\text{mA}\), luego \(g_m = I_C/V_T\). Para salida simple: \(|A_d| = \frac{1}{2}g_m R_C\) y \(|A_{\text{cm}}| \approx \frac{R_C}{2R_{EE}}\).
- **Cálculo:**
  \[g_m = \frac{1\,\text{mA}}{25\,\text{mV}} = 40\,\text{mS} \implies |A_d| = \frac{1}{2}(0.04)(5000) = \mathbf{100}\]
  \[|A_{\text{cm}}| \approx \frac{5000}{2(25000)} = \mathbf{0.1}\]
  \[\text{CMRR}_{\text{dB}} = 20\log_{10}\left(\frac{100}{0.1}\right) = 20\log_{10}(1000) = \mathbf{60\,\text{dB}}\]
- **Comprobación:** El rechazo de \(60\,\text{dB}\) significa que una interferencia común de \(1\,\text{V}\) se atenúa \(1000\) veces respecto a una señal diferencial de \(1\,\text{V}\).

</details>

## Resumen de fórmulas
| Concepto | Fórmula | Uso |
|---|---|---|
| Espejo BJT | \(I_o = I_{\text{ref}} / (1 + 2/\beta)\) | Corriente de polarización con error por \(\beta\) |
| Espejo MOSFET | \(I_o = I_{\text{ref}} \cdot (W/L)_2 / (W/L)_1\) | Escalado geométrico de corriente en CI |
| Par diferencial (salida simple) | \(A_d = \frac{1}{2}g_m R_C,\; A_{\text{cm}} \approx -\frac{R_C}{2R_{EE}}\) | Ganancia diferencial vs modo común |
| CMRR | \(\text{CMRR}_{\text{dB}} = 20\log_{10}|A_d/A_{\text{cm}}|\) | Métrica de rechazo a ruido común |

## Bibliografía
- Sedra, A. & Smith, K. *Circuitos microelectrónicos*, Oxford, Cap. 7–8.
- Gray, P., Hurst, P., Lewis, S. & Meyer, R. *Analysis and Design of Analog Integrated Circuits*, Wiley, Cap. 3–4.
