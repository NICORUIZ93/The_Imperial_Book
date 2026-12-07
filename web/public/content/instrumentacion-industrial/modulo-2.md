# Módulo 2: Medición de temperatura: RTD (Pt100), Termopares y compensación de unión fría

**Objetivo:** Analizar la curva resistencia-temperatura de una Pt100 (IEC 60751), eliminar el error por resistencia de cable mediante conexiones de 3 y 4 hilos en puente de Wheatstone, y aplicar el efecto Seebeck junto con la compensación de unión fría (CJC) en termopares tipo J y K.

---

#### Problema de apertura
Instalas una sonda Pt100 de **2 hilos** en una tubería a \(100\,^\circ\text{C}\) usando un cable de \(100\,\text{m}\) por conductor (\(4{,}2\,\Omega\) por hilo, \(8{,}4\,\Omega\) ida y vuelta). Si el transmisor espera \(138{,}51\,\Omega\) para \(100\,^\circ\text{C}\), ¿cuántos grados Celsius de error introducirá el cable en la lectura?

---

#### Marco teórico y modelo mental

1. **Termorresistencias RTD (Pt100, norma IEC 60751):**
   - Una Pt100 tiene \(R_0 = 100{,}00\,\Omega\) a \(0\,^\circ\text{C}\) y un coeficiente térmico \(\alpha = 0{,}00385\,\Omega/(\Omega\cdot^\circ\text{C})\).
   - Aproximación lineal útil en rangos moderados (\(0\text{–}150\,^\circ\text{C}\)):
     $$R(T) \approx R_0 (1 + \alpha \cdot T) \quad \Rightarrow \quad \text{Sensibilidad} \approx 0{,}385\,\Omega/^\circ\text{C}$$
   - Ecuación exacta de Callendar-Van Dusen para \(T \ge 0\,^\circ\text{C}\):
     $$R(T) = R_0 \left(1 + A\cdot T + B\cdot T^2\right)$$
     con \(A = 3{,}9083 \times 10^{-3}\,^\circ\text{C}^{-1}\) y \(B = -5{,}775 \times 10^{-7}\,^\circ\text{C}^{-2}\).

2. **Conexión de 2, 3 y 4 hilos en Pt100:**
   - **2 hilos:** La resistencia de ambos conductores (\(2R_L\)) se suma directamente a \(R_{\text{Pt100}}\). A \(0{,}385\,\Omega/^\circ\text{C}\), cada \(1\,\Omega\) de cable produce \(\approx 2{,}6\,^\circ\text{C}\) de error.
   - **3 hilos (Puente de Wheatstone):** Un hilo alimenta la rama del sensor y otro la rama adyacente de referencia, cancelando \(R_L\) siempre que los tres conductores sean idénticos.
   - **4 hilos (Método Kelvin):** Dos hilos inyectan corriente constante (\(I_{\text{exc}} \le 1\,\text{mA}\) para evitar autocalentamiento) y otros dos hilos de alta impedancia miden únicamente la caída \(V = I_{\text{exc}} \cdot R_{\text{Pt100}}\) con cero corriente, eliminando por completo \(R_L\) incluso si los cables son asimétricos.

```mermaid
flowchart LR
    subgraph Puente["Puente de Wheatstone 3 hilos"]
        V["Fuente V_exc"] --> R1["R1 (100 Ohm)"]
        V --> R2["R2 (100 Ohm)"]
        R1 --> N1["Nodo A (+)"]
        R2 --> N2["Nodo B (-)"]
        N1 -->|"Hilo 1 (RL1)"| PT["Pt100"]
        PT -->|"Hilo 3 (RL3) a GND"| GND["Retorno"]
        N2 -->|"Hilo 2 (RL2)"| R3["R3 ajustable"]
        R3 --> GND
    end
```

3. **Termopares (Efecto Seebeck) y Compensación de Unión Fría (CJC):**
   - Dos metales distintos unidos en una junta caliente (\(T_h\)) y terminados en una junta de referencia o fría (\(T_c\)) generan una fem del orden de \(\text{mV}\) proporcional a la diferencia de temperatura:
     $$E_{\text{medido}} = E(T_h) - E(T_c)$$
   - **Tipo K (Cromel-Alumel):** \(\approx 41\,\mu\text{V}/^\circ\text{C}\) (uso general hasta \(1260\,^\circ\text{C}\)).
   - **Tipo J (Hierro-Constantán):** \(\approx 52\,\mu\text{V}/^\circ\text{C}\) (atmósferas reductoras hasta \(760\,^\circ\text{C}\)).
   - **Compensación de Unión Fría (CJC):** Un sensor auxiliar (RTD o termistor) mide la temperatura real de los bornes del instrumento \(T_{\text{amb}}\) (\(T_c\)). El transmisor busca \(E(T_c)\) en tabla, lo suma a la tensión medida \(E_{\text{medido}}\) y obtiene \(E(T_h) = E_{\text{medido}} + E(T_c)\) para interpolar \(T_h\).

---

#### Ejemplo resuelto paso a paso (Problema de apertura)

**Datos:** \(T_{\text{real}} = 100\,^\circ\text{C}\), \(R_{\text{Pt100}}(100\,^\circ\text{C}) = 138{,}51\,\Omega\), cable de 2 hilos con \(2 R_L = 8{,}4\,\Omega\).

- **Paso 1 — Resistencia total vista por el transmisor:**
  $$R_{\text{medida}} = 138{,}51\,\Omega + 8{,}4\,\Omega = 146{,}91\,\Omega$$
- **Paso 2 — Temperatura aparente usando \(\alpha = 0{,}00385\,^\circ\text{C}^{-1}\) (o Callendar-Van Dusen):**
  Con aproximación lineal:
  $$T_{\text{aparente}} \approx \frac{146{,}91 - 100}{100 \times 0{,}00385} = \frac{46{,}91}{0{,}385} = 121{,}84\,^\circ\text{C}$$
  (Con Callendar-Van Dusen exacta: \(122{,}32\,^\circ\text{C}\).)
- **Paso 3 — Error introducido:**
  $$\Delta T = 121{,}84 - 100 = +21{,}84\,^\circ\text{C}$$
  Un error inadmisible en proceso industrial; se corrige pasando a configuración de **3 o 4 hilos**.

---

#### Práctica guiada (predice antes de desplegar)
Conectas un termopar Tipo K a un controlador usando **cable de cobre común** en los últimos 30 metros en lugar de cable de extensión compensado Tipo K. La bornera del controlador está a \(25\,^\circ\text{C}\) pero la caja de empalme en campo donde hiciste el cambio a cobre está a \(45\,^\circ\text{C}\). ¿Qué temperatura leerá el controlador respecto a la real?

<details>
<summary>Comprobar predicción</summary>

La unión fría efectiva se trasladó a la caja de empalme (\(45\,^\circ\text{C}\)), pero la CJC del controlador compensa usando \(25\,^\circ\text{C}\). Como falta compensar esos \(20\,^\circ\text{C}\) de diferencia en la unión fría, el controlador leerá aproximadamente **\(20\,^\circ\text{C}\) por debajo** de la temperatura real del proceso.

</details>

---

#### Detecta el error
Un ingeniero diseña un circuito de excitación para una Pt100 haciendo circular \(15\,\text{mA}\) continuos para obtener mayor voltaje de salida sin amplificar tanto. ¿Qué problema físico introduce esta corriente?

> **Diagnóstico:** La potencia disipada en la Pt100 es \(P = I^2 R = (0{,}015)^2 \times 100 = 22{,}5\,\text{mW}\). Con un coeficiente típico de autocalentamiento de \(0{,}2\text{–}0{,}5\,^\circ\text{C}/\text{mW}\) en aire, la sonda se autocalentará entre \(4{,}5\,^\circ\text{C}\) y \(11\,^\circ\text{C}\) por encima del fluido. En instrumentación industrial, la corriente de excitación de una Pt100 se limita a **\(0{,}2\text{–}1{,}0\,\text{mA}\)**.

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Callendar-Van Dusen de Pt100)
Calcula la resistencia exacta de una Pt100 IEC 60751 a \(T = 200\,^\circ\text{C}\) usando la ecuación de Callendar-Van Dusen (\(R_0 = 100\,\Omega\), \(A = 3{,}9083 \times 10^{-3}\,^\circ\text{C}^{-1}\), \(B = -5{,}775 \times 10^{-7}\,^\circ\text{C}^{-2}\)) y compárala con la aproximación lineal \(\alpha = 0{,}00385\).

<details>
<summary>Ver solución paso a paso</summary>

- **Ecuación exacta:**
  $$R(200) = 100 \cdot \left[1 + (3{,}9083 \times 10^{-3})(200) + (-5{,}775 \times 10^{-7})(200)^2\right]$$
  $$R(200) = 100 \cdot (1 + 0{,}78166 - 0{,}02310) = 100 \cdot 1{,}75856 = 175{,}86\,\Omega$$
- **Aproximación lineal:**
  $$R_{\text{lin}}(200) = 100 \cdot (1 + 0{,}00385 \times 200) = 177{,}00\,\Omega$$
- **Diferencia:** \(177{,}00 - 175{,}86 = 1{,}14\,\Omega\) (\(\approx 3\,^\circ\text{C}\) de desviación si no se linealiza).

</details>

#### Ejercicio 2 (Nivel 2 · Puente de Wheatstone en Pt100 de 3 hilos)
Un puente de Wheatstone está formado por \(R_1 = 100\,\Omega\), \(R_2 = 100\,\Omega\), \(R_3 = 100\,\Omega\) y una Pt100 conectada a 3 hilos (\(R_L = 2{,}5\,\Omega\) por hilo). Se alimenta con \(V_{\text{exc}} = 2{,}0\,\text{V}_{\text{DC}}\).
a) Demuestra numéricamente la resistencia equivalente de cada rama a \(0\,^\circ\text{C}\) (\(R_{\text{Pt100}} = 100\,\Omega\)).
b) Calcula la tensión diferencial \(V_{AB} = V_A - V_B\) cuando la Pt100 sube a \(50\,^\circ\text{C}\) (\(R_{\text{Pt100}} = 119{,}40\,\Omega\)).

<details>
<summary>Ver solución paso a paso</summary>

- **a)** En configuración de 3 hilos:
  - Rama izquierda inferior: \(R_{\text{izq}} = R_{\text{Pt100}} + R_{L1} = 100 + 2{,}5 = 102{,}5\,\Omega\).
  - Rama derecha inferior: \(R_{\text{der}} = R_3 + R_{L2} = 100 + 2{,}5 = 102{,}5\,\Omega\).
  - El hilo 3 (\(R_{L3}\)) queda en el retorno común de la fuente, por lo que no desequilibra el puente. A \(0\,^\circ\text{C}\), \(V_A = V_B = 2{,}0 \cdot \frac{102{,}5}{100 + 102{,}5} = 1{,}0123\,\text{V} \Rightarrow V_{AB} = 0\,\text{V}\).
- **b)** A \(50\,^\circ\text{C}\), \(R_{\text{izq}} = 119{,}40 + 2{,}5 = 121{,}90\,\Omega\):
  $$V_A = 2{,}0 \cdot \frac{121{,}90}{100 + 121{,}90} = 2{,}0 \cdot \frac{121{,}90}{221{,}90} = 1{,}0987\,\text{V}$$
  $$V_B = 2{,}0 \cdot \frac{102{,}5}{100 + 102{,}5} = 1{,}0123\,\text{V}$$
  $$V_{AB} = 1{,}0987 - 1{,}0123 = 0{,}0864\,\text{V} = 86{,}4\,\text{mV}$$

</details>

#### Ejercicio 3 (Nivel 3 · Compensación de unión fría en Termopar Tipo K)
Un termopar Tipo K mide un horno generando \(E_{\text{medido}} = 15{,}378\,\text{mV}\) en los bornes del transmisor, cuya bornera está a \(T_c = 25\,^\circ\text{C}\).
Datos de tabla ITS-90 para Tipo K (referencia \(0\,^\circ\text{C}\)):
- \(E(25\,^\circ\text{C}) = 1{,}000\,\text{mV}\)
- \(E(400\,^\circ\text{C}) = 16{,}397\,\text{mV}\)
- \(E(410\,^\circ\text{C}) = 16{,}820\,\text{mV}\)
Calcula la temperatura real del horno \(T_h\) mediante compensación de unión fría e interpolación lineal.

<details>
<summary>Ver solución paso a paso</summary>

- **Paso 1 — Suma de compensación CJC:**
  $$E(T_h) = E_{\text{medido}} + E(T_c) = 15{,}378 + 1{,}000 = 16{,}378\,\text{mV}$$
- **Paso 2 — Interpolación en la tabla Tipo K:**
  Como \(16{,}378\,\text{mV}\) está ligeramente por debajo de \(16{,}397\,\text{mV}\) (\(400\,^\circ\text{C}\)), usamos la pendiente del tramo \(400\text{–}410\,^\circ\text{C}\) (\(\Delta E / \Delta T = \frac{16{,}820 - 16{,}397}{10} = 0{,}0423\,\text{mV}/^\circ\text{C}\)):
  $$T_h = 400 + \frac{16{,}378 - 16{,}397}{0{,}0423} = 400 - 0{,}45 = 399{,}55\,^\circ\text{C}$$

</details>

---

### Resumen de fórmulas
| Concepto | Fórmula | Notas |
|---|---|---|
| Pt100 Callendar-Van Dusen (\(T \ge 0\,^\circ\text{C}\)) | \(R(T) = R_0(1 + AT + BT^2)\) | \(R_0 = 100\,\Omega\), \(A = 3{,}9083\times 10^{-3}\), \(B = -5{,}775\times 10^{-7}\) |
| Pt100 aproximación lineal | \(R(T) \approx 100(1 + 0{,}00385\,T)\) | Error \(< 0{,}5\,^\circ\text{C}\) en \(0\text{–}100\,^\circ\text{C}\) |
| Equilibrio Puente Wheatstone | \(\frac{R_1}{R_2} = \frac{R_{\text{Pt100}} + R_L}{R_3 + R_L}\) | 3 hilos cancela \(R_L\) si \(R_1 = R_2\) |
| Compensación unión fría (CJC) | \(E(T_h) = E_{\text{medido}} + E(T_c)\) | Suma en \(\text{mV}\), nunca en \(^\circ\text{C}\) |

---

### Bibliografía
1. Creus Solé, A. (2011). *Instrumentación Industrial* (8.ª ed.). Marcombo. Cap. 6 (Temperatura).
2. IEC 60751: *Industrial platinum resistance thermometers and platinum temperature sensors*.
3. NIST ITS-90: *Thermocouple Database* (Tablas tipo J y K).

#### Puente al siguiente módulo
Con la medición de temperatura dominada, en el [Módulo 3](/curso/instrumentacion-industrial/3) abordarás las tres variables mecánicas clave de planta: **presión, nivel y caudal**.
