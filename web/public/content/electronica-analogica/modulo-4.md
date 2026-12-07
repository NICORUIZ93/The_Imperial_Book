# Módulo 4: Topologías de realimentación negativa

**Objetivo:** Identificar las 4 topologías de realimentación negativa (serie-paralelo, paralelo-serie, serie-serie, paralelo-paralelo), calcular la ganancia de lazo cerrado \(A_f\) y predecir cómo cambian \(R_{\text{in}}\) y \(R_{\text{out}}\).

#### Problema de apertura
La ganancia \(\beta\) de un BJT varía de \(80\) a \(250\) entre lotes y con la temperatura. ¿Cómo construir un amplificador cuya ganancia sea exactamente \(20 \pm 1\%\) y cuya impedancia de entrada suba de \(1\,\text{k}\Omega\) a más de \(100\,\text{k}\Omega\)?

#### Marco teórico y modelo mental
Un sistema realimentado negativamente combina un amplificador directo \(A\) y una red de realimentación \(\beta\) (factor de realimentación):
\[A_f = \frac{A}{1 + A\beta}\]
La cantidad \(T = A\beta\) se llama **ganancia de lazo** y \((1 + A\beta)\) es la **cantidad de realimentación** (desensibilización). Si \(A\beta \gg 1\), entonces \(A_f \approx \frac{1}{\beta}\), dependiendo solo de resistencias pasivas precisas!

Las **4 topologías** se nombran según **(cómo se mezcla en la entrada) – (cómo se muestrea en la salida)**:
1. **Serie–Paralelo (Amplificador de voltaje, \(V_o/V_s\)):** sube \(R_{\text{in}}\) (\(\times (1+T)\)) y baja \(R_{\text{out}}\) (\(\div (1+T)\)).
2. **Paralelo–Serie (Amplificador de corriente, \(I_o/I_s\)):** baja \(R_{\text{in}}\) (\(\div (1+T)\)) y sube \(R_{\text{out}}\) (\(\times (1+T)\)).
3. **Serie–Serie (Transconductancia, \(I_o/V_s\)):** sube \(R_{\text{in}}\) (\(\times (1+T)\)) y sube \(R_{\text{out}}\) (\(\times (1+T)\)).
4. **Paralelo–Paralelo (Transresistencia, \(V_o/I_s\)):** baja \(R_{\text{in}}\) (\(\div (1+T)\)) y baja \(R_{\text{out}}\) (\(\div (1+T)\)).

Regla mnemotécnica infalible: **Serie siempre Sube impedancia (\(\times(1+T)\)); Paralelo (Shunt) siempre Baja impedancia (\(\div(1+T)\)).**

### Tema 1: Ganancia de lazo cerrado, desensibilización e impedancias · Desarrollo · 45 min

#### Ejemplo resuelto 4.1: Amplificador de voltaje (Serie–Paralelo)
Un amplificador de voltaje tiene ganancia de lazo abierto \(A = 10^4\), \(R_{\text{in}} = 10\,\text{k}\Omega\), \(R_{\text{out}} = 2\,\text{k}\Omega\) y red de realimentación \(\beta = 0.0499\).
1. **Ganancia de lazo:** \(T = A\beta = 10^4(0.0499) = 499 \implies 1 + A\beta = \mathbf{500}\).
2. **Ganancia de lazo cerrado:** \(A_f = \frac{10^4}{500} = \mathbf{20}\).
3. **Impedancias con realimentación (Serie en entrada, Paralelo en salida):**
   \[R_{\text{in},f} = R_{\text{in}}(1 + A\beta) = 10\,\text{k}\Omega \times 500 = \mathbf{5\,\text{M}\Omega}\]
   \[R_{\text{out},f} = \frac{R_{\text{out}}}{1 + A\beta} = \frac{2\,\text{k}\Omega}{500} = \mathbf{4\,\Omega}\]

#### Práctica guiada (predice antes de desplegar)
Un amplificador inversor con Op-Amp toma una muestra de voltaje en la salida y la devuelve como corriente al nodo inversor. ¿Qué topología es y qué ocurre con \(R_{\text{in}}\) y \(R_{\text{out}}\)?

<details>
<summary>Comprobar predicción</summary>

Es **Paralelo–Paralelo** (transresistencia): la mezcla en paralelo crea tierra virtual (baja \(R_{\text{in}}\) hacia \(0\,\Omega\) en el pin inversor) y el muestreo de voltaje en paralelo baja \(R_{\text{out}}\).

</details>

#### Detecta el error
Un estudiante afirmó que la realimentación negativa reduce la distorsión no lineal sin reducir la ganancia. Corrige: la distorsión armónica se reduce por el factor \((1 + A\beta)\) precisamente porque se sacrifica ganancia en ese mismo factor para obtener linealidad.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Un amplificador tiene ganancia de lazo abierto \(A = 2000\) y se realimenta negativamente con \(\beta = 0.02\). Halla la ganancia de lazo \(T = A\beta\), la ganancia cerrada \(A_f\) y en qué porcentaje cambia \(A_f\) si \(A\) cae un \(20\%\) (a \(1600\)).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada:** \(A_f = \frac{A}{1 + A\beta}\) y sensibilidad \(\frac{\Delta A_f}{A_f} \approx \frac{1}{1+A\beta}\frac{\Delta A}{A}\).
- **Cálculo:**
  \[T = 2000(0.02) = 40 \implies A_f = \frac{2000}{41} \approx \mathbf{48.78}\]
  Si \(A = 1600\):
  \[A_f' = \frac{1600}{1 + 1600(0.02)} = \frac{1600}{33} \approx 48.48 \implies \Delta\% = \frac{48.48 - 48.78}{48.78} \approx \mathbf{-0.61\%}\]
- **Comprobación:** Una caída brutal del \(20\%\) en \(A\) solo mueve \(A_f\) en \(0.61\%\) (desensibilización por un factor \(\sim 40\)).

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Un amplificador no inversor tiene \(A = 10^5\), \(R_{\text{id}} = 50\,\text{k}\Omega\), \(R_{\text{out}} = 100\,\Omega\), \(R_1 = 1\,\text{k}\Omega\) y \(R_f = 9\,\text{k}\Omega\). Calcula \(\beta\), \(R_{\text{in},f}\) y \(R_{\text{out},f}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada:** Topología Serie–Paralelo con \(\beta = \frac{R_1}{R_1 + R_f}\).
- **Cálculo:**
  \[\beta = \frac{1}{1 + 9} = \mathbf{0.1}, \qquad 1 + A\beta = 1 + 10^5(0.1) = \mathbf{10\,001}\]
  \[R_{\text{in},f} = 50\,\text{k}\Omega \times 10\,001 \approx \mathbf{500\,\text{M}\Omega}\]
  \[R_{\text{out},f} = \frac{100\,\Omega}{10\,001} \approx \mathbf{0.01\,\Omega}\]
- **Comprobación:** En DC y baja frecuencia, el seguidor/no inversor convierte la salida en una fuente de voltaje casi ideal.

</details>

#### Ejercicio 3 (Nivel 3 · Examen)
¿Qué topología corresponde a un amplificador BJT con resistencia de emisor \(R_E\) **sin desacoplar** (donde \(v_e = i_e R_E\) se resta de \(v_b\)) si la salida se toma como corriente de colector \(i_c \approx i_e\)? Si \(R_E = 500\,\Omega\) y \(g_m = 40\,\text{mS}\), calcula el factor \((1 + g_m R_E)\) y la impedancia de entrada vista en la base si \(r_\pi = 2.5\,\text{k}\Omega\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada:** Muestrea corriente de salida (\(i_e \approx i_c\)) y mezcla voltaje en serie en la entrada (\(v_b = v_{be} + v_e\)) \(\implies\) topología **Serie–Serie** (transconductancia).
- **Cálculo:**
  \[1 + g_m R_E = 1 + (0.04)(500) = \mathbf{21}\]
  \[R_{\text{in},f} \approx r_\pi (1 + g_m R_E) = 2.5\,\text{k}\Omega \times 21 = \mathbf{52.5\,\text{k}\Omega}\]
- **Comprobación:** Coincide con la fórmula exacta \(r_\pi + (\beta+1)R_E = 2.5\,\text{k} + 101(500) = 53\,\text{k}\Omega\).

</details>

## Resumen de fórmulas
| Topología | Muestra / Mezcla | \(R_{\text{in},f}\) | \(R_{\text{out},f}\) |
|---|---|---|---|
| Serie–Paralelo (Voltaje) | \(V_o\) / Serie | \(R_{\text{in}}(1+T)\) | \(R_{\text{out}}/(1+T)\) |
| Paralelo–Serie (Corriente) | \(I_o\) / Paralelo | \(R_{\text{in}}/(1+T)\) | \(R_{\text{out}}(1+T)\) |
| Serie–Serie (Transconductancia) | \(I_o\) / Serie | \(R_{\text{in}}(1+T)\) | \(R_{\text{out}}(1+T)\) |
| Paralelo–Paralelo (Transresistencia) | \(V_o\) / Paralelo | \(R_{\text{in}}/(1+T)\) | \(R_{\text{out}}/(1+T)\) |

## Bibliografía
- Sedra, A. & Smith, K. *Circuitos microelectrónicos*, Oxford, Cap. 10.
- Franco, S. *Design with Operational Amplifiers and Analog Integrated Circuits*, McGraw-Hill, Cap. 8.
