# Módulo 3: Medición de presión, nivel y caudal (DP, Coriolis, ultrasónico)

**Objetivo:** Calcular presión hidrostática en tanques abiertos y cerrados (con sello húmedo/seco), aplicar la extracción de raíz cuadrada en caudalímetros por presión diferencial (placa orificio) y comparar principios de Coriolis y ultrasónico.

---

#### Problema de apertura
Un transmisor de presión diferencial (\(\text{DP}\)) mide el nivel de agua (\(\rho = 1000\,\text{kg/m}^3\)) de un tanque **cerrado y presurizado** de \(4\,\text{m}\) de altura máxima. La toma de alta presión (\(\text{HP}\)) está en la base y la toma de baja (\(\text{LP}\)) se conecta al tope mediante una pierna húmeda (*wet leg*) llena de glicerina (\(\rho_g = 1260\,\text{kg/m}^3\)) de \(4{,}5\,\text{m}\) de altura vertical. ¿Cuál será la presión diferencial cuando el tanque esté vacío (\(0\,\%\)) y cuando esté lleno (\(100\,\%\))?

---

#### Marco teórico y modelo mental

1. **Presión hidrostática y medición de nivel por DP:**
   $$P = \rho \cdot g \cdot h \quad [\text{Pa}] \qquad (g = 9{,}81\,\text{m/s}^2)$$
   - **Tanque abierto:** \(\Delta P = P_{\text{HP}} - P_{\text{atm}} = \rho_{\text{proc}} \cdot g \cdot h\).
   - **Tanque cerrado con pierna seca (*dry leg*):** \(\text{LP}\) mide la presión de gas del tope \(P_{\text{gas}}\), por lo que \(P_{\text{gas}}\) se cancela: \(\Delta P = \rho_{\text{proc}} \cdot g \cdot h\).
   - **Tanque cerrado con pierna húmeda (*wet leg*):** La columna líquida en el lado \(\text{LP}\) genera una contrapresión constante \(P_{\text{wet}} = \rho_{\text{sello}} \cdot g \cdot H_{\text{wet}}\):
     $$\Delta P = P_{\text{HP}} - P_{\text{LP}} = \rho_{\text{proc}} \cdot g \cdot h - \rho_{\text{sello}} \cdot g \cdot H_{\text{wet}}$$
     Esto produce un **cero negativo** (*supresión/elevación de cero*) que se calibra como \(\text{LRV} < 0\).

2. **Caudal por presión diferencial (Placa Orificio / Venturi):**
   Por la ecuación de Bernoulli, el caudal volumétrico \(Q\) es proporcional a la raíz cuadrada de la presión diferencial \(\Delta P\):
   $$Q = k \sqrt{\Delta P} \quad \Rightarrow \quad \frac{Q}{Q_{\max}} = \sqrt{\frac{\Delta P}{\Delta P_{\max}}}$$
   - En términos de corriente \(4\text{–}20\,\text{mA}\) (si el transmisor entrega \(\Delta P\) lineal sin extractor de raíz):
     $$\frac{Q}{Q_{\max}} = \sqrt{\frac{I - 4}{16}} \quad \text{o bien} \quad I_{\text{DP}} = 4 + 16 \left(\frac{Q}{Q_{\max}}\right)^2$$

3. **Caudalímetros Coriolis y Ultrasónicos:**
   - **Coriolis:** Mide **caudal másico directo** (\(\dot{m}\)) mediante el desfase temporal \(\Delta t\) entre dos tubos vibrantes; además mide **densidad** por frecuencia de resonancia. Independiente de viscosidad, perfil de flujo o temperatura.
   - **Ultrasónico (Tiempo de tránsito):** Usa dos transductores a ángulo \(\theta\). La diferencia \(\Delta t = t_{\text{contra}} - t_{\text{a favor}}\) es proporcional a la velocidad media \(v\) del fluido limpio: \(v = \frac{c^2 \Delta t}{2 L \cos\theta}\).

---

#### Ejemplo resuelto paso a paso (Problema de apertura)

**Datos:** \(\rho_{\text{agua}} = 1000\,\text{kg/m}^3\), \(\rho_{\text{glic}} = 1260\,\text{kg/m}^3\), \(h_{\max} = 4{,}0\,\text{m}\), \(H_{\text{wet}} = 4{,}5\,\text{m}\), \(g = 9{,}81\,\text{m/s}^2\).

- **Paso 1 — Contrapresión constante de la pierna húmeda (\(\text{LP}\)):**
  $$P_{\text{wet}} = 1260 \times 9{,}81 \times 4{,}5 = 55\,622{,}7\,\text{Pa} = 55{,}62\,\text{kPa}$$
- **Paso 2 — LRV (Tanque vacío, \(h = 0\,\text{m}\)):**
  $$\Delta P_{\text{LRV}} = 0 - 55{,}62\,\text{kPa} = -55{,}62\,\text{kPa}$$
- **Paso 3 — URV (Tanque lleno, \(h = 4{,}0\,\text{m}\)):**
  $$P_{\text{agua}} = 1000 \times 9{,}81 \times 4{,}0 = 39\,240\,\text{Pa} = 39{,}24\,\text{kPa}$$
  $$\Delta P_{\text{URV}} = 39{,}24 - 55{,}62 = -16{,}38\,\text{kPa}$$
  El transmisor se calibra de **\(-55{,}62\,\text{kPa}\) (\(4\,\text{mA}\)) a \(-16{,}38\,\text{kPa}\) (\(20\,\text{mA}\))**, con un Span de \(39{,}24\,\text{kPa}\).

---

#### Práctica guiada (predice antes de desplegar)
Un caudalímetro por placa orificio tiene rango \(0\text{–}100\,\text{m}^3/\text{h}\) para \(\Delta P = 0\text{–}25\,\text{kPa}\). Si el transmisor (sin extracción de raíz activada) marca \(8{,}0\,\text{mA}\) (\(25\,\%\) de \(\Delta P\)), ¿el caudal es \(25\,\text{m}^3/\text{h}\) o \(50\,\text{m}^3/\text{h}\)?

<details>
<summary>Comprobar predicción</summary>

Es **\(50\,\text{m}^3/\text{h}\)**. A \(8{,}0\,\text{mA}\), la fracción de \(\Delta P\) es \(\frac{8 - 4}{16} = 0{,}25\). Aplicando raíz cuadrada: \(\frac{Q}{Q_{\max}} = \sqrt{0{,}25} = 0{,}50 \Rightarrow Q = 50\,\text{m}^3/\text{h}\).

</details>

---

#### Detecta el error
Un operador activa la extracción de raíz cuadrada **simultáneamente** en el transmisor de campo DP y en el bloque de entrada analógica del PLC. ¿Qué ocurre con la lectura en pantalla cuando el caudal real es \(50\,\%\) (\(Q/Q_{\max} = 0{,}50\))?

> **Diagnóstico:** Ocurre una **doble extracción de raíz cuadrada** (\(\sqrt{\sqrt{\Delta P/\Delta P_{\max}}} = (\Delta P/\Delta P_{\max})^{1/4}\)). A \(Q = 50\,\%\), \(\Delta P = 25\,\%\); el transmisor envía \(0{,}50\) (\(12\,\text{mA}\)), y el PLC vuelve a sacar raíz cuadrada: \(\sqrt{0{,}50} = 70{,}7\,\%\). La extracción de raíz debe hacerse en **un solo lugar** (preferiblemente en el transmisor para aprovechar su compensación de corte de flujo bajo).

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Presión hidrostática en tanque abierto)
Un transmisor manométrico montado a \(0{,}5\,\text{m}\) por encima del fondo de un tanque abierto mide aceite de densidad \(\rho = 850\,\text{kg/m}^3\). Si el nivel máximo del tanque es \(6{,}5\,\text{m}\) desde el fondo, ¿cuál es el rango (\(\text{LRV}\) y \(\text{URV}\)) en \(\text{kPa}\) para calibrar el transmisor?

<details>
<summary>Ver solución paso a paso</summary>

- **LRV (\(h = 0{,}5\,\text{m}\)):** El sensor está a \(0{,}5\,\text{m}\) del fondo, así que a nivel \(0{,}5\,\text{m}\) la columna sobre él es \(0\,\text{m} \Rightarrow \text{LRV} = 0\,\text{kPa}\).
- **Columna máxima sobre el transmisor:** \(h_{\text{eff}} = 6{,}5 - 0{,}5 = 6{,}0\,\text{m}\).
- **URV:**
  $$P_{\max} = 850 \times 9{,}81 \times 6{,}0 = 50\,031\,\text{Pa} \approx 50{,}03\,\text{kPa}$$

</details>

#### Ejercicio 2 (Nivel 2 · Placa orificio y corriente 4–20 mA)
Un lazo de flujo con placa orificio está diseñado para \(Q_{\max} = 120\,\text{m}^3/\text{h}\) a \(\Delta P_{\max} = 40\,\text{kPa}\). El transmisor DP envía señal lineal en \(\Delta P\) (\(4\text{–}20\,\text{mA}\)).
a) Si el caudal real es \(Q = 72\,\text{m}^3/\text{h}\), ¿qué \(\Delta P\) y qué corriente entrega el transmisor?
b) Si el transmisor marca \(15{,}52\,\text{mA}\), ¿cuál es el caudal real en \(\text{m}^3/\text{h}\)?

<details>
<summary>Ver solución paso a paso</summary>

- **a)** Fracción de caudal: \(\frac{72}{120} = 0{,}60\).
  $$\Delta P = 40 \times (0{,}60)^2 = 40 \times 0{,}36 = 14{,}4\,\text{kPa}$$
  $$I = 4 + 16 \times 0{,}36 = 4 + 5{,}76 = 9{,}76\,\text{mA}$$
- **b)** Fracción de \(\Delta P\): \(\frac{15{,}52 - 4}{16} = \frac{11{,}52}{16} = 0{,}72\).
  $$Q = 120 \times \sqrt{0{,}72} = 120 \times 0{,}8485 = 101{,}82\,\text{m}^3/\text{h}$$

</details>

#### Ejercicio 3 (Nivel 3 · Medición ultrasónica por tiempo de tránsito)
Un medidor ultrasónico de montaje externo (*clamp-on*) en una tubería de diámetro interno \(D = 0{,}20\,\text{m}\) tiene transductores inclinados a \(\theta = 45^\circ\) respecto al eje de flujo (trayectoria acústica \(L = D / \sin\theta\)). La velocidad del sonido en el agua es \(c = 1480\,\text{m/s}\). Se mide \(\Delta t = t_{\text{contra}} - t_{\text{a favor}} = 380\,\text{ns}\).
Calcula la velocidad media del fluido \(v\) y el caudal volumétrico \(Q\) en \(\text{m}^3/\text{h}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Longitud de trayectoria:** \(L = \frac{0{,}20}{\sin 45^\circ} = 0{,}2828\,\text{m}\).
- **Velocidad del fluido** (aproximación estándar \(v \ll c\)):
  $$v = \frac{c^2 \cdot \Delta t}{2 \cdot L \cdot \cos\theta} = \frac{1480^2 \times 380 \times 10^{-9}}{2 \times 0{,}2828 \times \cos 45^\circ}$$
  Como \(L \cdot \cos 45^\circ = D = 0{,}20\,\text{m}\):
  $$v = \frac{2\,190\,400 \times 3{,}8 \times 10^{-7}}{2 \times 0{,}20} = \frac{0{,}83235}{0{,}40} = 2{,}081\,\text{m/s}$$
- **Área y caudal:**
  $$A = \pi \left(\frac{0{,}20}{2}\right)^2 = 0{,}031416\,\text{m}^2$$
  $$Q = v \cdot A \cdot 3600 = 2{,}081 \times 0{,}031416 \times 3600 = 235{,}35\,\text{m}^3/\text{h}$$

</details>

---

### Resumen de fórmulas
| Variable | Fórmula | Unidades |
|---|---|---|
| Presión hidrostática | \(P = \rho g h\) | \(\text{Pa}\) |
| Tanque cerrado (*wet leg*) | \(\Delta P = \rho_{\text{proc}} g h - \rho_{\text{sello}} g H_{\text{wet}}\) | \(\text{Pa}\) |
| Caudal placa orificio | \(Q = Q_{\max} \sqrt{\frac{\Delta P}{\Delta P_{\max}}}\) | \(\text{m}^3/\text{h}\) |
| Ultrasónico tiempo de tránsito | \(v = \frac{c^2 \Delta t}{2 L \cos\theta}\) | \(\text{m/s}\) |

---

### Bibliografía
1. Creus Solé, A. (2011). *Instrumentación Industrial* (8.ª ed.). Marcombo. Cap. 3, 4 y 5.
2. Spitzer, D. W. (2001). *Flow Measurement: Practical Guides for Measurement and Control* (2nd ed.). ISA.

#### Puente al siguiente módulo
Ya sabes medir las variables de proceso; en el [Módulo 4](/curso/instrumentacion-industrial/4) estudiarás el elemento final que ejecuta la acción de control: **válvulas de control, actuadores neumáticos e I/P**.
