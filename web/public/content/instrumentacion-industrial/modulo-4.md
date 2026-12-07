# Módulo 4: Válvulas de control, actuadores neumáticos e I/P (4–20 mA a 3–15 psi)

**Objetivo:** Dimensionar válvulas de control mediante el coeficiente de flujo \(C_v\), convertir señales \(4\text{–}20\,\text{mA}\) a presión neumática \(3\text{–}15\,\text{psi}\), seleccionar características inherentes (lineal vs. isoporcentual) y definir la posición segura de falla (*fail-open / fail-close*).

---

#### Problema de apertura
Una válvula de control regula agua (\(G = 1{,}0\)) a un caudal de \(Q = 60\,\text{GPM}\) con una caída de presión disponible de \(\Delta P = 16\,\text{psi}\). Además, la válvula es **aire para abrir (ATO / Fail-Close)** y recibe señal de un convertidor I/P (\(4\text{–}20\,\text{mA} \to 3\text{–}15\,\text{psi}\)). ¿Qué \(C_v\) mínimo requiere la válvula y qué presión neumática corresponde a una apertura del \(25\,\%\) (siendo lineal)?

---

#### Marco teórico y modelo mental

1. **Convertidor I/P (\(4\text{–}20\,\text{mA} \to 3\text{–}15\,\text{psi}\)):**
   El estándar neumático también usa "cero vivo" (\(3\,\text{psi}\) en lugar de \(0\,\text{psi}\) para detectar pérdida de aire o respuesta lenta):
   $$P_{\text{psi}} = 3 + 12 \cdot \frac{I - 4}{16}$$
   En unidades SI: \(3\text{–}15\,\text{psi} \approx 20{,}68\text{–}103{,}42\,\text{kPa}\) (o \(0{,}2\text{–}1{,}0\,\text{bar}\) en estándar métrico).

2. **Coeficiente de flujo \(C_v\) (líquidos incompresibles sin cavitación):**
   Por definición, \(C_v\) es el caudal en galones estadounidenses por minuto (\(\text{GPM}\)) de agua a \(60\,^\circ\text{F}\) (\(G = 1\)) que atraviesa la válvula completamente abierta con \(\Delta P = 1\,\text{psi}\):
   $$C_v = Q_{\text{GPM}} \sqrt{\frac{G}{\Delta P_{\text{psi}}}}$$
   *(En SI, el factor equivalente es \(K_v\) en \(\text{m}^3/\text{h}\) con \(\Delta P\) en \(\text{bar}\): \(C_v = 1{,}156\,K_v\).)*

3. **Características inherentes de flujo:**
   - **Lineal:** El caudal es proporcional a la carrera \(x \in [0, 1]\): \(f(x) = x\). Útil cuando la caída de presión \(\Delta P\) en la válvula permanece casi constante (p. ej. control de nivel).
   - **Isoporcentual (*Equal Percentage*):** Cada incremento porcentual de carrera produce el mismo incremento porcentual respecto al caudal actual:
     $$f(x) = R^{x - 1}$$
     donde \(R\) es la rangeabilidad (típicamente \(R = 50\)). Compensa la pérdida de \(\Delta P\) en tuberías largas cuando aumenta el caudal.
   - **Apertura rápida:** Para servicio *on-off* o alivio.

4. **Posición de falla (*Fail-Safe*) y Posicionadores:**
   - **ATO (*Air-to-Open* / Fail-Close, FC):** Al perder aire o corriente (\(< 4\,\text{mA}\)), el resorte cierra la válvula. Se usa en alimentación de combustible a un horno o reactivo exotérmico.
   - **ATC (*Air-to-Close* / Fail-Open, FO):** Al perder aire, el resorte abre la válvula. Se usa en agua de enfriamiento a un reactor o válvula de alivio.
   - **Posicionador:** Lazo de control local en el vástago que compara la consigna (\(4\text{–}20\,\text{mA}\) o \(3\text{–}15\,\text{psi}\)) con la posición física real del vástago, eliminando fricción de empaquetadura, histéresis y desbalance por presión del fluido.

---

#### Ejemplo resuelto paso a paso (Problema de apertura)

- **Paso 1 — Cálculo de \(C_v\) requerido:**
  $$C_v = 60 \sqrt{\frac{1{,}0}{16}} = 60 \times \frac{1}{4} = 15{,}0$$
  Se selecciona comercialmente una válvula cuyo \(C_{v,\text{max}}\) sea superior (típicamente operando entre \(60\,\%\) y \(80\,\%\) de apertura nominal, p. ej. \(C_{v,\text{nom}} \approx 20\text{–}25\)).
- **Paso 2 — Presión neumática al \(25\,\%\) de apertura (ATO lineal):**
  - Corriente al \(25\,\%\): \(I = 4 + 16(0{,}25) = 8{,}0\,\text{mA}\).
  - Presión I/P: \(P = 3 + 12(0{,}25) = 3 + 3 = 6{,}0\,\text{psi}\).

---

#### Práctica guiada (predice antes de desplegar)
En un reactor químico altamente exotérmico tienes dos válvulas: (A) entrada de reactivo principal y (B) entrada de agua helada a la camisa de enfriamiento. Si ocurre un apagón total de aire comprimido en planta, ¿cuál debe ser *Fail-Close* y cuál *Fail-Open*?

<details>
<summary>Comprobar predicción</summary>

- **Válvula A (reactivo):** Debe ser **Fail-Close (ATO)** para cortar inmediatamente la alimentación de energía química al reactor.
- **Válvula B (agua de enfriamiento):** Debe ser **Fail-Open (ATC)** para garantizar el máximo flujo de refrigeración por gravedad/presión residual ante la falla.

</details>

---

#### Detecta el error
Un técnico selecciona una válvula de control con \(C_{v,\text{max}} = 120\) para un proceso que requiere \(C_v = 18\) en operación normal. ¿Qué problema de control aparecerá en el lazo?

> **Diagnóstico:** La válvula está **severamente sobredimensionada** (\(18/120 = 15\,\%\) de su capacidad). Trabajará casi cerrada todo el tiempo (cerca del asiento), donde la resolución mecánica es pobre, la ganancia del proceso se vuelve altísima (oscilaciones o *hunting*) y el fluido a alta velocidad erosionará el obturador (*flashing*/cavitación).

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Conversión I/P y acción inversa ATC)
Una válvula **ATC (Aire para Cerrar / Fail-Open)** recibe señal de un convertidor I/P calibrado de \(4\text{–}20\,\text{mA}\) a \(3\text{–}15\,\text{psi}\). Si el controlador envía \(14\,\text{mA}\), calcula:
a) La presión neumática de salida del I/P.
b) El porcentaje de apertura física de la válvula (asumiendo actuador lineal sin histéresis).

<details>
<summary>Ver solución paso a paso</summary>

- **a)** \(P = 3 + 12 \cdot \frac{14 - 4}{16} = 3 + 12 \cdot 0{,}625 = 10{,}5\,\text{psi}\).
- **b)** Como es **ATC**, \(3\,\text{psi}\) (\(0\,\%\) de señal) corresponde a \(100\,\%\) abierta y \(15\,\text{psi}\) (\(100\,\%\) de señal) a \(0\,\%\) abierta (cerrada).
  $$\text{Apertura} = 100\,\% - 62{,}5\,\% = 37{,}5\,\%$$

</details>

#### Ejercicio 2 (Nivel 2 · Selección de \(C_v\) para hidrocarburo)
Se requiere controlar un caudal de queroseno (\(G = 0{,}82\)) de \(Q = 95\,\text{GPM}\) en condiciones normales, con una caída de presión disponible en la válvula de \(\Delta P = 12\,\text{psi}\).
a) Calcula el \(C_v\) requerido.
b) Si el catálogo del fabricante ofrece válvulas con \(C_{v,\text{nom}}\) de \(15\), \(25\) y \(40\), ¿cuál elegirías para mantener una apertura de trabajo razonable?

<details>
<summary>Ver solución paso a paso</summary>

- **a)** \(C_v = 95 \sqrt{\frac{0{,}82}{12}} = 95 \sqrt{0{,}06833} = 95 \times 0{,}2614 = 24{,}83\).
- **b)** La válvula de \(C_{v,\text{nom}} = 15\) no alcanza el caudal máximo (se queda corta). La de \(25\) estaría al \(99{,}3\,\%\) de su capacidad sin margen de control ante picos. La opción correcta es **\(C_{v,\text{nom}} = 40\)** (trabaja al \(24{,}83/40 \approx 62\,\%\) de su \(C_v\) nominal, zona óptima de control).

</details>

#### Ejercicio 3 (Nivel 3 · Curva inherente isoporcentual vs. lineal)
Una válvula isoporcentual tiene rangeabilidad \(R = 50\) y \(C_{v,\max} = 40\).
a) Calcula el \(C_v\) efectivo a \(x = 0{,}25\) (\(25\,\%\)), \(x = 0{,}50\) (\(50\,\%\)) y \(x = 0{,}75\) (\(75\,\%\)) de carrera.
b) Compara el resultado a \(x = 0{,}50\) con una válvula lineal del mismo \(C_{v,\max}\).

<details>
<summary>Ver solución paso a paso</summary>

- **a)** Fórmula: \(C_v(x) = C_{v,\max} \cdot R^{x - 1} = 40 \cdot 50^{x - 1}\).
  - Para \(x = 0{,}25\): \(C_v(0{,}25) = 40 \cdot 50^{-0{,}75} = 40 \times 0{,}05318 = 2{,}13\).
  - Para \(x = 0{,}50\): \(C_v(0{,}50) = 40 \cdot 50^{-0{,}50} = \frac{40}{\sqrt{50}} = \frac{40}{7{,}0711} = 5{,}66\).
  - Para \(x = 0{,}75\): \(C_v(0{,}75) = 40 \cdot 50^{-0{,}25} = 40 \times 0{,}37606 = 15{,}04\).
- **b)** A \(50\,\%\) de carrera, la válvula lineal entrega \(0{,}50 \times 40 = 20{,}0\) de \(C_v\), mientras que la isoporcentual entrega \(5{,}66\) (\(14{,}1\,\%\) del máximo), ofreciendo control muy fino a bajos caudales.

</details>

---

### Resumen de fórmulas
| Concepto | Fórmula | Unidades |
|---|---|---|
| Conversión I/P | \(P = 3 + 12 \cdot \frac{I - 4}{16}\) | \(\text{psi}\) |
| Coeficiente de flujo (líquidos) | \(C_v = Q \sqrt{\frac{G}{\Delta P}}\) | \(\text{GPM}, \text{psi}\) |
| Característica lineal | \(C_v(x) = C_{v,\max} \cdot x\) | \(x \in [0, 1]\) |
| Característica isoporcentual | \(C_v(x) = C_{v,\max} \cdot R^{x - 1}\) | \(R \approx 50\) |

---

### Bibliografía
1. Creus Solé, A. (2011). *Instrumentación Industrial* (8.ª ed.). Marcombo. Cap. 7 (Elementos finales de control).
2. Emerson / Fisher (2019). *Control Valve Handbook* (5th ed.). Cap. 5 (Sizing).
3. ANSI/ISA-75.01.01: *Flow Equations for Sizing Control Valves*.

#### Puente al siguiente módulo
Ahora que conoces sensores y válvulas, en el [Módulo 5](/curso/instrumentacion-industrial/5) aprenderás a leerlos en planos industriales (**P&ID ISA-5.1**) y a comunicarte digitalmente con ellos mediante el **protocolo HART**.
