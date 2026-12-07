# Módulo 1: Estándar 4–20 mA: por qué corriente y cero vivo

**Objetivo:** Comprender la inmunidad del lazo de corriente frente a caídas de tensión en cables largos, la detección de fallas mediante el cero vivo (\(< 4\,\text{mA}\)), la diferencia entre transmisores de 2, 3 y 4 hilos, y el cálculo de la resistencia máxima de carga del lazo.

---

![Lazo de corriente 4-20 mA](/content/figures/circuitos/instrumentacion-industrial-m1-4-20ma.svg)

#### Problema de apertura
Un transmisor de nivel de \(4\text{–}20\,\text{mA}\) (2 hilos, tensión mínima en bornes \(V_{\min} = 10{,}5\,\text{V}\)) se conecta a una entrada analógica de PLC con resistencia interna de \(250\,\Omega\) mediante un cable de \(600\,\text{m}\) (ida y vuelta \(1200\,\text{m}\)) con resistencia de \(22\,\Omega/\text{km}\). La fuente de alimentación entrega \(24\,\text{V}_{\text{DC}}\). ¿Funcionará el lazo cuando el tanque esté al \(100\,\%\) (\(20\,\text{mA}\)) o el transmisor se quedará sin tensión suficiente?

---

#### Marco teórico y modelo mental

En un circuito serie cerrado, **la corriente es idéntica en todos los puntos del lazo** (Ley de Corrientes de Kirchhoff). Por eso, aunque el cable tenga decenas de ohmios de resistencia o los bornes sufran cierta oxidación, el transmisor actúa como una **fuente de corriente controlada**: regula su impedancia interna para que circule exactamente la corriente proporcional a la variable de proceso (\(PV\)).

1. **Ventaja del "Cero Vivo" (\(4\,\text{mA}\) = \(0\,\%\)):**
   - Si el cero físico (\(0\,\%\) de rango) fuera \(0\,\text{mA}\), sería imposible distinguir entre "tanque vacío" y "cable cortado / fuente apagada".
   - Con \(4\,\text{mA}\) representando el \(0\,\%\) (*Lower Range Value*, \(\text{LRV}\)), cualquier corriente \(< 3{,}6\,\text{mA}\) (estándar NAMUR NE 43) indica **rotura de cable o falla de alimentación**, y \(> 20{,}5\,\text{mA}\) indica **cortocircuito o sobre-rango**.
   - Además, en transmisores de **2 hilos** (*loop-powered*), esos \(4\,\text{mA}\) mínimos alimentan la electrónica interna del propio transmisor.

2. **Topologías de conexión:**
   - **2 hilos (pasivo):** Fuente DC, transmisor y carga (PLC) en serie. El transmisor modula su consumo entre \(4\) y \(20\,\text{mA}\).
   - **3 hilos:** Alimentación DC común, tercer hilo exclusivo para la señal de corriente hacia la carga.
   - **4 hilos (activo):** Alimentación independiente (\(24\,\text{V}_{\text{DC}}\) o \(120/230\,\text{V}_{\text{AC}}\)) en dos bornes y salida aislada \(4\text{–}20\,\text{mA}\) en otros dos bornes.

```mermaid
flowchart LR
    PSU["Fuente 24 V DC (+)"] --> TX["Transmisor 2 hilos (Vmin = 10.5 V)"]
    TX -->|"Lazo 4-20 mA (Rcable)"| PLC["Entrada PLC (Rcarga = 250 Ohm)"]
    PLC --> GND["Fuente 24 V DC (-)"]
```

3. **Ecuación de escalado lineal:**
   $$I = 4 + 16 \cdot \frac{PV - \text{LRV}}{\text{URV} - \text{LRV}} \quad [\text{mA}]$$
   $$PV = \text{LRV} + (\text{URV} - \text{LRV}) \cdot \frac{I - 4}{16}$$

4. **Presupuesto de tensión y resistencia máxima de carga:**
   En el peor caso (\(I_{\max} = 20\,\text{mA}\), o \(22\,\text{mA}\) considerando alarma NAMUR):
   $$V_{\text{fuente}} \ge V_{\text{tx,min}} + I_{\max} \cdot (R_{\text{carga}} + R_{\text{cable}} + R_{\text{barrera}})$$
   $$R_{\text{max,lazo}} = \frac{V_{\text{fuente}} - V_{\text{tx,min}}}{I_{\max}}$$

---

#### Ejemplo resuelto paso a paso (Problema de apertura)

**Datos:** \(V_{\text{fuente}} = 24\,\text{V}\), \(V_{\text{tx,min}} = 10{,}5\,\text{V}\), \(R_{\text{PLC}} = 250\,\Omega\), longitud total ida + vuelta \(= 1{,}2\,\text{km}\), \(r = 22\,\Omega/\text{km}\), \(I_{\max} = 20\,\text{mA} = 0{,}020\,\text{A}\).

- **Paso 1 — Calcula la resistencia del cable:**
  $$R_{\text{cable}} = 1{,}2\,\text{km} \times 22\,\Omega/\text{km} = 26{,}4\,\Omega$$
- **Paso 2 — Calcula la resistencia total real del lazo:**
  $$R_{\text{total}} = R_{\text{PLC}} + R_{\text{cable}} = 250 + 26{,}4 = 276{,}4\,\Omega$$
- **Paso 3 — Calcula la resistencia máxima admisible y verifica el margen:**
  $$R_{\text{max,lazo}} = \frac{24 - 10{,}5}{0{,}020} = \frac{13{,}5}{0{,}020} = 675\,\Omega$$
  Como \(276{,}4\,\Omega \le 675\,\Omega\), la tensión disponible en bornes del transmisor a \(20\,\text{mA}\) será:
  $$V_{\text{tx}} = 24 - 0{,}020 \times 276{,}4 = 24 - 5{,}528 = 18{,}472\,\text{V} > 10{,}5\,\text{V}$$
  **Conclusión:** El lazo opera con un margen de \(7{,}97\,\text{V}\) (incluso a \(22\,\text{mA}\) NAMUR la caída es \(6{,}08\,\text{V}\), quedando \(17{,}92\,\text{V} > 10{,}5\,\text{V}\)).

---

#### Práctica guiada (predice antes de desplegar)
Un técnico mide con un multímetro en paralelo sobre la resistencia de \(250\,\Omega\) del PLC y lee \(0{,}75\,\text{V}\). ¿El proceso está en \(0\,\%\), en operación normal o en condición de falla?

<details>
<summary>Comprobar predicción</summary>

La corriente del lazo es \(I = \frac{0{,}75\,\text{V}}{250\,\Omega} = 3{,}0\,\text{mA}\). Como \(3{,}0\,\text{mA} < 3{,}6\,\text{mA}\) (umbral NAMUR NE 43), el transmisor está reportando una **falla interna o de sensor** (por debajo del cero vivo de \(4\,\text{mA}\)), no un \(0\,\%\) de proceso.

</details>

---

#### Detecta el error
Un estudiante conecta dos entradas analógicas de PLC (cada una con \(R_{\text{in}} = 250\,\Omega\)) **en paralelo** a la salida de un transmisor de \(4\text{–}20\,\text{mA}\) para leer la misma variable en dos controladores distintos. ¿Por qué es incorrecto y cómo debe conectarse?

> **Diagnóstico:** En paralelo, la corriente se divide entre ambos PLCs (\(10\,\text{mA}\) a cada uno si las resistencias son iguales), destruyendo la medición. Para leer un lazo \(4\text{–}20\,\text{mA}\) en dos equipos sin usar un multiplicador/aislador de señal, ambos deben conectarse **en serie** (verificando que \(R_{\text{total}} = 500\,\Omega + R_{\text{cable}} \le R_{\text{max,lazo}}\) y que al menos una entrada sea flotante/aislada para no crear lazos de tierra).

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Conversión de ingeniería)
Un transmisor de presión está calibrado de \(\text{LRV} = 0\,\text{bar}\) a \(\text{URV} = 16\,\text{bar}\) en salida \(4\text{–}20\,\text{mA}\).
a) ¿Qué corriente entregará a \(10\,\text{bar}\)?
b) Si el PLC mide \(14{,}8\,\text{mA}\), ¿qué presión hay en la tubería?

<details>
<summary>Ver solución paso a paso</summary>

- **a)** \(I = 4 + 16 \cdot \frac{10 - 0}{16 - 0} = 4 + 16 \cdot 0{,}625 = 4 + 10 = 14{,}0\,\text{mA}\).
- **b)** \(P = 0 + (16 - 0) \cdot \frac{14{,}8 - 4}{16} = 16 \cdot \frac{10{,}8}{16} = 10{,}8\,\text{bar}\).

</details>

#### Ejercicio 2 (Nivel 2 · Dimensionamiento con barrera intrínseca y rango con cero elevado)
Un transmisor de temperatura de rango \(-50\,^\circ\text{C}\) a \(+150\,^\circ\text{C}\) (\(V_{\text{tx,min}} = 12\,\text{V}\)) se conecta a través de una barrera Zener de seguridad intrínseca (\(R_{\text{barrera}} = 300\,\Omega\)) hacia una tarjeta de PLC (\(R_{\text{PLC}} = 250\,\Omega\)) con cable total de \(20\,\Omega\) y fuente de \(24\,\text{V}_{\text{DC}}\).
a) ¿Qué temperatura corresponde a \(7{,}2\,\text{mA}\)?
b) ¿Alcanza la fuente de \(24\,\text{V}\) para llegar a \(20\,\text{mA}\)? Si no alcanza, ¿qué tensión mínima de fuente se requiere?

<details>
<summary>Ver solución paso a paso</summary>

- **a)** \(\text{Span} = 150 - (-50) = 200\,^\circ\text{C}\).
  $$T = -50 + 200 \cdot \frac{7{,}2 - 4}{16} = -50 + 200 \cdot 0{,}20 = -50 + 40 = -10\,^\circ\text{C}$$
- **b)** Resistencia total del lazo:
  $$R_{\text{total}} = 300 + 250 + 20 = 570\,\Omega$$
  Resistencia máxima con fuente de \(24\,\text{V}\):
  $$R_{\max} = \frac{24 - 12}{0{,}020} = 600\,\Omega$$
  Como \(570\,\Omega \le 600\,\Omega\), **sí alcanza** (caída de \(0{,}020 \times 570 = 11{,}4\,\text{V}\); quedan \(12{,}6\,\text{V} > 12\,\text{V}\)).
  *(Nota: Si se exige margen NAMUR hasta \(22\,\text{mA}\), la caída sería \(0{,}022 \times 570 = 12{,}54\,\text{V}\), requiriendo \(V_{\text{fuente}} \ge 12 + 12{,}54 = 24{,}54\,\text{V}\).)*

</details>

#### Ejercicio 3 (Nivel 3 · Medición indirecta con multímetro y caída de tensión)
En campo no puedes abrir el lazo para intercalar el amperímetro. El transmisor está en serie con una resistencia de precisión de \(249\,\Omega \pm 0{,}1\,\%\) en el tablero y un cable de \(35\,\Omega\). Mides \(2{,}988\,\text{V}\) en bornes de la resistencia de \(249\,\Omega\) y \(24{,}0\,\text{V}\) en la fuente.
a) Calcula la corriente real del lazo y el porcentaje de variable de proceso (\(0\text{–}100\,\%\)).
b) Calcula la tensión exacta disponible en bornes del transmisor en ese instante.

<details>
<summary>Ver solución paso a paso</summary>

- **a)** Corriente del lazo:
  $$I = \frac{2{,}988\,\text{V}}{249\,\Omega} = 0{,}012\,\text{A} = 12{,}0\,\text{mA}$$
  Porcentaje del rango:
  $$\%PV = \frac{12{,}0 - 4}{16} \times 100\,\% = 50{,}0\,\%$$
- **b)** Caída en el cable:
  $$V_{\text{cable}} = 0{,}012\,\text{A} \times 35\,\Omega = 0{,}420\,\text{V}$$
  Tensión en bornes del transmisor:
  $$V_{\text{tx}} = 24{,}0 - 2{,}988 - 0{,}420 = 20{,}592\,\text{V}$$

</details>

---

### Resumen de fórmulas
| Magnitud | Fórmula | Unidades |
|---|---|---|
| Corriente de salida | \(I = 4 + 16 \cdot \frac{PV - \text{LRV}}{\text{URV} - \text{LRV}}\) | \(\text{mA}\) |
| Variable de proceso | \(PV = \text{LRV} + (\text{URV} - \text{LRV}) \cdot \frac{I - 4}{16}\) | Unid. ing. |
| Carga máxima del lazo | \(R_{\max} = \frac{V_{\text{fuente}} - V_{\text{tx,min}}}{I_{\max}}\) | \(\Omega\) |
| Umbrales NAMUR NE 43 | Normal: \(3{,}8\text{–}20{,}5\,\text{mA}\); Falla: \(\le 3{,}6\,\text{mA}\) o \(\ge 21{,}0\,\text{mA}\) | \(\text{mA}\) |

---

### Bibliografía
1. Creus Solé, A. (2011). *Instrumentación Industrial* (8.ª ed.). Marcombo. Cap. 1 y 2.
2. Bolton, W. (2015). *Instrumentation and Control Systems* (2nd ed.). Newnes.
3. NAMUR Recommendation NE 43: *Standardization of the Signal Level for the Failure Information of Digital Transmitters*.
4. ANSI/ISA-50.00.01: *Compatibility of Analog Signals for Electronic Industrial Process Instruments*.

#### Puente al siguiente módulo
Ahora que sabes transportar la señal sin pérdidas desde campo hasta el tablero, en el [Módulo 2](/curso/instrumentacion-industrial/2) estudiarás cómo generan esa señal los sensores de temperatura industriales: **RTD Pt100 y termopares**.
