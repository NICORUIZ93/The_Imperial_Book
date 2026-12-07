# Módulo 3: Respuesta en frecuencia de amplificadores BJT y MOSFET

**Objetivo:** Determinar la frecuencia de corte inferior \(f_L\) (capacitores de acoplo y desacople) y la frecuencia de corte superior \(f_H\) (capacitancias parásitas y efecto Miller) en amplificadores BJT y MOSFET.

#### Problema de apertura
Un amplificador emisor común tiene ganancia plana \(A_{v0} = -80\) a \(1\,\text{kHz}\). Pero a \(40\,\text{Hz}\) el audio pierde los bajos, y a \(2\,\text{MHz}\) la ganancia cae a la mitad aunque la capacitancia parásita \(C_\mu\) del BJT sea de apenas \(2\,\text{pF}\). ¿Por qué \(2\,\text{pF}\) pueden cortar la señal a \(2\,\text{MHz}\)?

#### Marco teórico y modelo mental
1. **Baja frecuencia (\(f_L\), polos externos):** los capacitores grandes (\(\mu\text{F}\)) de acoplo entrada (\(C_{C1}\)), acoplo salida (\(C_{C2}\)) y desacople de emisor/fuente (\(C_E/C_S\)) bloquean DC y crean polos pasa-altos:
   \[f_{p,k} = \frac{1}{2\pi R_{\text{eq},k} C_k}, \qquad f_L \approx \sqrt{\sum f_{p,k}^2} \quad \text{(o dominado por el mayor } f_{p,k}\text{)}\]
2. **Alta frecuencia (\(f_H\), capacitancias parásitas y Teorema de Miller):** una capacitancia \(C_f\) conectada entre entrada y salida con ganancia inversora \(A_v < 0\) equivale en la entrada a:
   \[C_{M,\text{in}} = C_f(1 - A_v) = C_f(1 + |A_v|)\]
   Por eso en emisor común (\(C_\mu\)) o fuente común (\(C_{gd}\)), una capacitancia de \(2\,\text{pF}\) con \(|A_v| = 80\) se ve en la entrada como \(2\,\text{pF}(81) = 162\,\text{pF}\)!
3. **Método de constantes de tiempo en circuito abierto (OCTC):**
   \[f_H \approx \frac{1}{2\pi \sum_i R_{i0} C_i}\]
   donde \(R_{i0}\) es la resistencia vista por cada capacitor parásito \(C_i\) con los demás capacitores parásitos abiertos.
4. **Frecuencia de transición (\(f_T\)) del transistor:**
   \[f_T = \frac{g_m}{2\pi(C_\pi + C_\mu)}\]

### Tema 1: Baja frecuencia, efecto Miller y polo dominante de alta frecuencia · Desarrollo · 45 min

#### Ejemplo resuelto 3.1: Efecto Miller y frecuencia de corte superior \(f_H\)
Un amplificador fuente común tiene \(R_{\text{sig}} = 10\,\text{k}\Omega\) en la compuerta, ganancia de banda media \(A_v = -20\), \(C_{gs} = 4\,\text{pF}\) y \(C_{gd} = 1.5\,\text{pF}\).
1. **Capacitancia Miller en la entrada:**
   \[C_{M,\text{in}} = C_{gd}(1 + |A_v|) = 1.5\,\text{pF}(1 + 20) = \mathbf{31.5\,\text{pF}}\]
2. **Capacitancia total de entrada:**
   \[C_{\text{in,tot}} = C_{gs} + C_{M,\text{in}} = 4 + 31.5 = \mathbf{35.5\,\text{pF}}\]
3. **Polo de entrada (\(f_H\)):**
   \[f_H \approx \frac{1}{2\pi R_{\text{sig}} C_{\text{in,tot}}} = \frac{1}{2\pi (10\times 10^3)(35.5\times 10^{-12})} \approx \mathbf{448.3\,\text{kHz}}\]

#### Práctica guiada (predice antes de desplegar)
¿Por qué la configuración **Base Común (o Cascode)** tiene una \(f_H\) muchísimo mayor que Emisor Común para el mismo transistor?

<details>
<summary>Comprobar predicción</summary>

Porque en Base Común / Cascode la ganancia entre entrada y salida del primer transistor es \(\approx -1\) (o la base está a tierra AC), eliminando el factor multiplicador \((1 + |A_v|)\) del efecto Miller sobre \(C_\mu / C_{gd}\).

</details>

#### Detecta el error
Un alumno calculó \(f_H\) de un amplificador CE (\(A_v = -100\)) sumando simplemente \(C_\pi + C_\mu\) sin multiplicar \(C_\mu\) por \((1 + 100)\), sobreestimando el ancho de banda en más de un orden de magnitud.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Un amplificador BJT tiene \(R_{\text{sig}} = 1\,\text{k}\Omega\), \(Z_{\text{in}} = 4\,\text{k}\Omega\) y un capacitor de acoplo de entrada \(C_{C1} = 1\,\mu\text{F}\). Calcula la frecuencia de corte inferior \(f_{p1}\) debida a \(C_{C1}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada:** La resistencia equivalente vista por \(C_{C1}\) es \(R_{\text{eq}} = R_{\text{sig}} + Z_{\text{in}}\).
- **Cálculo:**
  \[R_{\text{eq}} = 1\,\text{k}\Omega + 4\,\text{k}\Omega = 5\,\text{k}\Omega\]
  \[f_{p1} = \frac{1}{2\pi (5000)(1\times 10^{-6})} \approx \mathbf{31.8\,\text{Hz}}\]
- **Comprobación:** Para pasar audio desde \(20\,\text{Hz}\) habría que subir \(C_{C1}\) al menos a \(2.2\,\mu\text{F}\).

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Un BJT opera con \(g_m = 50\,\text{mS}\), \(C_\pi = 10\,\text{pF}\) y \(C_\mu = 2\,\text{pF}\). Calcula su frecuencia de transición \(f_T\) y la capacitancia Miller de entrada si la etapa tiene ganancia \(A_v = -60\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada:** \(f_T = \frac{g_m}{2\pi(C_\pi + C_\mu)}\) y \(C_{M,\text{in}} = C_\mu(1 + |A_v|)\).
- **Cálculo:**
  \[f_T = \frac{0.05}{2\pi(12\times 10^{-12})} \approx \mathbf{663\,\text{MHz}}\]
  \[C_{M,\text{in}} = 2\,\text{pF}(1 + 60) = \mathbf{122\,\text{pF}}\]
- **Comprobación:** \(C_{M,\text{in}} = 122\,\text{pF}\) es más de 10 veces mayor que \(C_\pi = 10\,\text{pF}\), dominando por completo el polo de alta frecuencia.

</details>

#### Ejercicio 3 (Nivel 3 · Examen)
Un amplificador tiene \(C_{C1}\) aportando un polo en \(f_{p1} = 20\,\text{Hz}\), \(C_{C2}\) en \(f_{p2} = 15\,\text{Hz}\) y \(C_E\) en \(f_{pE} = 120\,\text{Hz}\). Estima \(f_L\) del amplificador y el ancho de banda \(\text{BW}\) si \(f_H = 250\,\text{kHz}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada:** El polo dominante de baja frecuencia es \(f_{pE} = 120\,\text{Hz}\) (mayor que \(10\times f_{p2}\) y \(6\times f_{p1}\)); con la aproximación cuadrática \(f_L \approx \sqrt{f_{p1}^2 + f_{p2}^2 + f_{pE}^2}\) o suma directa de polos dominantes.
- **Cálculo:**
  \[f_L \approx \sqrt{20^2 + 15^2 + 120^2} = \sqrt{400 + 225 + 14400} = \sqrt{15025} \approx \mathbf{122.6\,\text{Hz}}\]
  \[\text{BW} = f_H - f_L \approx 250\,000 - 122.6 \approx \mathbf{249.9\,\text{kHz}}\]
- **Comprobación:** El capacitor de desacople de emisor \(C_E\) casi siempre fija \(f_L\) porque ve una resistencia muy baja (\(\approx 1/g_m \parallel R_E\)).

</details>

## Resumen de fórmulas
| Concepto | Fórmula | Uso |
|---|---|---|
| Polo de baja frecuencia | \(f_p = 1 / (2\pi R_{\text{eq}} C)\) | Dimensionar \(C_{C1}, C_{C2}, C_E\) |
| Capacitancia Miller | \(C_{M,\text{in}} = C_f(1 + |A_v|)\) | Amplificación efectiva de \(C_\mu\) o \(C_{gd}\) |
| Frecuencia de transición | \(f_T = g_m / [2\pi(C_\pi + C_\mu)]\) | Límite intrínseco de alta frecuencia del transistor |

## Bibliografía
- Sedra, A. & Smith, K. *Circuitos microelectrónicos*, Oxford, Cap. 9.
- Boylestad, R. & Nashelsky, L. *Electrónica: teoría de circuitos y dispositivos electrónicos*, Pearson, Cap. 9.
