# Módulo 1: Imperfecciones del Op-Amp real: Offset, Bias, GBWP y Slew Rate

**Objetivo:** Cuantificar los límites reales de un amplificador operacional práctico: tensión de offset de entrada (\(V_{\text{OS}}\)), corrientes de polarización (\(I_B, I_{\text{OS}}\)), producto ganancia-ancho de banda (\(\text{GBWP}\)) y rapidez máxima de subida (\(\text{SR}\)).

#### Problema de apertura
Configuras un LM741 (\(\text{GBWP} = 1\,\text{MHz}\), \(\text{SR} = 0.5\,\text{V/}\mu\text{s}\), \(V_{\text{OS}} = 2\,\text{mV}\)) como amplificador no inversor de ganancia \(G = 100\) para leer un sensor de \(20\,\text{kHz}\). Esperabas \(20\,\text{kHz}\) limpios y \(0\,\text{V}\) en reposo, pero en el osciloscopio ves un error DC de \(200\,\text{mV}\) y la señal cae a la mitad de amplitud. ¿Por qué?

#### Marco teórico y modelo mental
Un Op-Amp real presenta cuatro límites principales que no existen en el modelo ideal:
1. **Tensión de offset de entrada (\(V_{\text{OS}}\)):** pequeña diferencia de tensión entre las entradas debida al desbalance interno del par diferencial. Se multiplica por la **ganancia de ruido** \(G_n = 1 + \frac{R_f}{R_1}\):
   \[V_{o,\text{OS}} = \pm \left(1 + \frac{R_f}{R_1}\right)V_{\text{OS}}\]
2. **Corriente de polarización (\(I_B\)) y de offset (\(I_{\text{OS}} = |I_{B+} - I_{B-}|\)):** las entradas consumen corrientes pequeñas (\(\text{nA}\) en BJT, \(\text{pA}\) en CMOS/JFET). Para cancelar el error de \(I_B\), se coloca una resistencia de compensación en la entrada no inversora:
   \[R_{\text{comp}} = R_1 \parallel R_f\]
3. **Producto ganancia-ancho de banda (\(\text{GBWP} = f_T\)):** para un Op-Amp compensado internamente por polo dominante, la ganancia de lazo abierto cae a \(-20\,\text{dB/década}\), cumpliendo:
   \[|A_{v,\text{CL}}| \cdot f_{-3\text{dB}} = \text{GBWP} \implies f_{-3\text{dB}} = \frac{\text{GBWP}}{1 + R_f/R_1}\]
4. **Slew Rate (\(\text{SR}\)):** máxima tasa de cambio de la salida \(\left.\frac{dv_o}{dt}\right|_{\text{máx}}\) (en \(\text{V/}\mu\text{s}\)). Para una senoidal \(v_o(t) = V_p\operatorname{sen}(2\pi f t)\) sin distorsión triangular, debe cumplirse:
   \[2\pi f V_p \le \text{SR} \implies f_{\text{máx,SR}} = \frac{\text{SR}}{2\pi V_p}\]

### Tema 1: Límites DC (Offset y Bias) y límites AC (GBWP y Slew Rate) · Desarrollo · 45 min

![Modelo real de Op-Amp con offset, Rcomp, GBWP y Slew Rate](/content/figures/circuitos/electronica-analogica-m1-opamp-real.svg)

#### Ejemplo resuelto 1.1: Error DC, ancho de banda y frecuencia máxima por Slew Rate
Un Op-Amp con \(V_{\text{OS}} = 2\,\text{mV}\), \(I_B = 80\,\text{nA}\), \(\text{GBWP} = 4\,\text{MHz}\) y \(\text{SR} = 2\,\text{V/}\mu\text{s}\) se configura como no inversor con \(R_1 = 1\,\text{k}\Omega\) y \(R_f = 39\,\text{k}\Omega\).
1. **Ganancia de lazo cerrado:** \(A_{v,\text{CL}} = 1 + \frac{39}{1} = 40\,(32\,\text{dB})\).
2. **Error DC por offset:** \(V_{o,\text{OS}} = 40(2\,\text{mV}) = \mathbf{80\,\text{mV}}\).
3. **Resistencia de compensación de \(I_B\):** \(R_{\text{comp}} = 1\,\text{k}\Omega \parallel 39\,\text{k}\Omega = \mathbf{975\,\Omega}\).
4. **Ancho de banda a \(-3\,\text{dB}\):** \(f_{-3\text{dB}} = \frac{4\,\text{MHz}}{40} = \mathbf{100\,\text{kHz}}\).
5. **Frecuencia máxima sin distorsión por SR para \(V_p = 5\,\text{V}\):**
   \[f_{\text{máx,SR}} = \frac{2\times 10^6\,\text{V/s}}{2\pi(5\,\text{V})} \approx \mathbf{63.7\,\text{kHz}}\]
   Como \(63.7\,\text{kHz} < 100\,\text{kHz}\), a \(5\,\text{V}\) de pico la salida se vuelve triangular antes de llegar al corte de pequeña señal.

#### Práctica guiada (predice antes de desplegar)
Si duplicas la ganancia de un amplificador no inversor manteniendo el mismo Op-Amp, ¿qué le ocurre al ancho de banda \(f_{-3\text{dB}}\)?

<details>
<summary>Comprobar predicción</summary>

Se reduce exactamente a la mitad, porque \(A_{v,\text{CL}} \cdot f_{-3\text{dB}} = \text{GBWP}\) es constante.

</details>

#### Detecta el error
Un diseñador calculó que su amplificador de \(\text{GBWP} = 1\,\text{MHz}\) y \(G = 10\) llega a \(100\,\text{kHz}\), pero al probarlo con una salida de \(V_p = 10\,\text{V}\) y \(\text{SR} = 0.5\,\text{V/}\mu\text{s}\) obtuvo una onda triangular muy atenuada. ¿Qué omitió?

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Un amplificador inversor usa \(R_1 = 2\,\text{k}\Omega\), \(R_f = 18\,\text{k}\Omega\) y un Op-Amp con \(V_{\text{OS}} = 1.5\,\text{mV}\) e \(I_B = 100\,\text{nA}\). Calcula el error de salida por \(V_{\text{OS}}\) y el valor de \(R_{\text{comp}}\) en el pin no inversor.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada:** Aunque la ganancia de señal del inversor es \(-R_f/R_1 = -9\), el offset \(V_{\text{OS}}\) se amplifica por la **ganancia de ruido** \(1 + R_f/R_1 = 10\).
- **Cálculo:**
  \[V_{o,\text{OS}} = \pm\left(1 + \frac{18}{2}\right)(1.5\,\text{mV}) = \mathbf{\pm 15\,\text{mV}}\]
  \[R_{\text{comp}} = R_1 \parallel R_f = \frac{2\cdot 18}{2+18} = \mathbf{1.8\,\text{k}\Omega}\]
- **Comprobación:** Con \(R_{\text{comp}} = 1.8\,\text{k}\Omega\), ambas entradas ven la misma resistencia equivalente a tierra en DC, cancelando la caída de \(I_B = 100\,\text{nA}\).

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Se requiere una ganancia no inversora \(A_v = 25\) hasta \(f_{-3\text{dB}} = 80\,\text{kHz}\). ¿Qué \(\text{GBWP}\) mínimo debe tener el Op-Amp? Si el elegido tiene \(\text{GBWP} = 3\,\text{MHz}\), ¿cuál será su ancho de banda real?

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada:** En compensación dominante, \(\text{GBWP} \ge A_{v,\text{CL}} \cdot f_{-3\text{dB}}\).
- **Cálculo:**
  \[\text{GBWP}_{\text{mín}} = 25 \times 80\,\text{kHz} = \mathbf{2.0\,\text{MHz}}\]
  Con un Op-Amp de \(\text{GBWP} = 3\,\text{MHz}\):
  \[f_{-3\text{dB,real}} = \frac{3\,\text{MHz}}{25} = \mathbf{120\,\text{kHz}}\]
- **Comprobación:** \(25 \times 120\,\text{kHz} = 3\,\text{MHz}\), cumpliendo con margen de \(50\%\) sobre los \(80\,\text{kHz}\) exigidos.

</details>

#### Ejercicio 3 (Nivel 3 · Examen)
Un seguidor de voltaje debe entregar \(v_o(t) = 8\operatorname{sen}(2\pi \cdot 40\,\text{kHz}\cdot t)\,\text{V}\) sin distorsión por Slew Rate ni atenuación de más de \(3\,\text{dB}\). Calcula el \(\text{SR}\) mínimo (en \(\text{V/}\mu\text{s}\)) y el \(\text{GBWP}\) mínimo requeridos.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada:** La pendiente máxima de una senoidal es \(\left.\frac{dv_o}{dt}\right|_{\text{máx}} = 2\pi f V_p\), y el seguidor tiene ganancia \(G_n = 1\).
- **Cálculo:**
  \[\text{SR}_{\text{mín}} = 2\pi (40\times 10^3)(8) \approx 2.01\times 10^6\,\text{V/s} = \mathbf{2.01\,\text{V/}\mu\text{s}}\]
  \[\text{GBWP}_{\text{mín}} = 1 \cdot 40\,\text{kHz} = \mathbf{40\,\text{kHz}}\]
- **Comprobación:** El cuello de botella real en señales grandes de alta frecuencia casi siempre es el **Slew Rate**, no el GBWP de pequeña señal.

</details>

## Resumen de fórmulas
| Parámetro | Fórmula | Significado |
|---|---|---|
| Offset en salida | \(V_{o,\text{OS}} = \pm(1 + R_f/R_1)V_{\text{OS}}\) | Error DC amplificado por ganancia de ruido |
| Compensación de bias | \(R_{\text{comp}} = R_1 \parallel R_f\) | Iguala impedancia DC en \(+\) y \(-\) |
| Ancho de banda | \(f_{-3\text{dB}} = \text{GBWP} / (1 + R_f/R_1)\) | Conservación del producto ganancia-ancho de banda |
| Slew Rate | \(f_{\text{máx,SR}} = \text{SR} / (2\pi V_p)\) | Frecuencia máxima a gran señal sin recorte triangular |

## Bibliografía
- Franco, S. *Design with Operational Amplifiers and Analog Integrated Circuits*, McGraw-Hill, Cap. 5–6.
- Sedra, A. & Smith, K. *Circuitos microelectrónicos*, Oxford, Cap. 2.
