# Módulo 4: Principios de conversión electromecánica (par y fuerza contra-FEM)

**Objetivo:** Deducir las ecuaciones fundamentales de la conversión electromecánica de energía (\(E_a = K\phi\omega\) y \(T = K\phi I_a\)), formular el par en máquinas de reluctancia mediante coenergía magnética y aplicar el balance energético entre potencia eléctrica, convertida y mecánica.

#### Problema de apertura
Cuando una máquina eléctrica recibe tensión \(V_a\) en su armadura y empieza a acelerar, ¿qué impide que la corriente crezca hasta quemar el devanado como ocurriría en un cortocircuito DC, y cómo se relaciona exactamente la potencia eléctrica absorbida con el par desarrollado en el eje?

---

### Marco teórico

#### 1. Ley de Faraday y fuerza contra-FEM (\(E_a\))
Al girar un rotor con conductores activos dentro de un campo magnético de flujo por polo \(\phi\) a velocidad angular mecánica \(\omega_m\) (\(\text{rad/s}\)), el movimiento induce en el devanado de armadura una **fuerza contraelectromotriz (FCEM)** proporcional al flujo y a la velocidad:

$$E_a = K \phi \omega_m \quad [\text{V}]$$

donde \(K\) es la constante constructiva de la máquina (depende del número de polos, conductores activos y ramas en paralelo). En el circuito de armadura de resistencia \(R_a\):

$$V_a = E_a + I_a R_a \quad (\text{modo motor})$$

#### 2. Fuerza de Lorentz y par electromagnético (\(T_{\text{ind}}\))
La misma corriente \(I_a\) interactúa con el flujo \(\phi\) produciendo una fuerza de Lorentz (\(F = BIl\)) que genera un **par electromagnético inducido**:

$$T_{\text{ind}} = K \phi I_a \quad [\text{N}\cdot\text{m}]$$

Observa que la constante \(K\) en unidades del SI (\(\text{V}\cdot\text{s/rad} \equiv \text{N}\cdot\text{m/A}\)) es **numéricamente idéntica** en ambas ecuaciones. Multiplicando \(E_a\) por \(I_a\):

$$P_{\text{conv}} = E_a I_a = (K\phi\omega_m) I_a = (K\phi I_a)\omega_m = T_{\text{ind}} \omega_m \quad [\text{W}]$$

Esta identidad expresa la conservación instantánea de la energía en el entrehierro (despreciando pérdidas en el hierro y mecánicas).

#### 3. Coenergía y par de reluctancia
En máquinas sin imanes ni corriente rotórica (motores de reluctancia variable), la inductancia \(L(\theta)\) varía con la posición angular \(\theta\) del rotor. Para un sistema magnéticamente lineal (\(W_m = W_m' = \frac{1}{2} L(\theta) I^2\)), el par electromagnético es la derivada parcial de la coenergía respecto al ángulo:

$$T_{\text{rel}} = \left.\frac{\partial W_m'(\theta, I)}{\partial \theta}\right|_{I=\text{cte}} = \frac{1}{2} I^2 \frac{\mathrm{d}L(\theta)}{\mathrm{d}\theta}$$

El par tiende siempre a alinear el rotor hacia la posición de **máxima inductancia** (mínima reluctancia).

#### 4. Balance de potencia en modo motor
La potencia eléctrica de entrada \(P_{\text{ent}} = V_a I_a\) se reparte en pérdidas en el cobre \(P_{\text{cu}} = I_a^2 R_a\) y potencia convertida \(P_{\text{conv}} = E_a I_a\). Al restar las pérdidas rotacionales \(P_{\text{rot}}\) (fricción, ventilación y núcleo) se obtiene la potencia útil en el eje:

$$P_{\text{sal}} = P_{\text{conv}} - P_{\text{rot}} = T_{\text{sal}} \omega_m, \qquad \eta = \frac{P_{\text{sal}}}{P_{\text{ent}}} \times 100\%$$

---

### Ejemplo resuelto

Una máquina elemental con constante \(K\phi = 1{,}25\text{ V}\cdot\text{s/rad}\) (\(\text{N}\cdot\text{m/A}\)) y resistencia de armadura \(R_a = 0{,}40\ \Omega\) se alimenta con \(V_a = 240\text{ V}\) y gira a \(n = 1500\text{ rpm}\). Calcula:
a) La velocidad angular \(\omega_m\) y la fuerza contra-FEM \(E_a\).  
b) La corriente de armadura \(I_a\) y el par inducido \(T_{\text{ind}}\).  
c) La potencia convertida \(P_{\text{conv}}\) verificando la igualdad \(E_a I_a = T_{\text{ind}}\omega_m\).

**Solución paso a paso:**

1. **Velocidad angular y fuerza contra-FEM:**
   $$\omega_m = \frac{2\pi n}{60} = \frac{2\pi \cdot 1500}{60} = 157{,}08\text{ rad/s}$$
   $$E_a = K\phi \omega_m = 1{,}25 \cdot 157{,}08 = 196{,}35\text{ V}$$

2. **Corriente de armadura y par inducido:**
   $$I_a = \frac{V_a - E_a}{R_a} = \frac{240 - 196{,}35}{0{,}40} = 109{,}13\text{ A}$$
   $$T_{\text{ind}} = K\phi I_a = 1{,}25 \cdot 109{,}13 = 136{,}41\text{ N}\cdot\text{m}$$

3. **Potencia convertida y comprobación:**
   $$P_{\text{conv}} = E_a I_a = 196{,}35 \cdot 109{,}13 = 21\,427\text{ W} \approx 21{,}43\text{ kW}$$
   **Comprobación:** \(T_{\text{ind}} \omega_m = 136{,}41 \cdot 157{,}08 = 21\,427\text{ W}\), coincidencia exacta.

---

### Práctica guiada (predice antes de desplegar)

Si el rotor de la máquina del ejemplo anterior se bloquea mecánicamente (\(\omega_m = 0\)) mientras sigue conectado a \(V_a = 240\text{ V}\), ¿qué le ocurre a la corriente de armadura \(I_a\)?

<details>
<summary>Comprobar predicción</summary>

Al ser \(\omega_m = 0\), la fuerza contra-FEM cae a \(E_a = 0\text{ V}\). Toda la tensión de alimentación cae sobre la pequeña resistencia \(R_a\): \(I_{\text{arr}} = V_a / R_a = 240 / 0{,}40 = 600\text{ A}\), más de \(5{,}5\) veces la corriente anterior, lo que dispararía protecciones o dañaría el devanado en segundos.

</details>

---

### Detecta el error

En un ejercicio de conversión electromecánica, un estudiante calcula la potencia mecánica convertida multiplicando \(T_{\text{ind}} = 136{,}41\text{ N}\cdot\text{m}\) por \(n = 1500\text{ rpm}\) directamente y reporta \(P_{\text{conv}} = 204\,615\text{ W}\). ¿Cuál es el error?

- **Diagnóstico del error:** Multiplicó el par por revoluciones por minuto en lugar de radianes por segundo (\(\omega_m = 2\pi n / 60\)). La ecuación \(P = T\omega_m\) exige estrictamente \(\omega_m\) en \(\text{rad/s}\) para obtener vatios (\(\text{N}\cdot\text{m/s} = \text{W}\)).

---

### Ejercicios propuestos

#### Ejercicio 1 (Nivel 1 · Máquina lineal elemental)
Una barra conductora de longitud \(l = 0{,}50\text{ m}\) desliza sin fricción sobre rieles paralelos conectados a una batería de \(V = 24\text{ V}\) con resistencia total del lazo \(R = 0{,}30\ \Omega\), inmersa en un campo perpendicular \(B = 0{,}90\text{ T}\). Cuando la barra avanza a \(v = 20\text{ m/s}\), calcula: a) la FEM inducida \(E\), b) la corriente \(I\), c) la fuerza electromagnética \(F\), y d) la velocidad límite en vacío (\(I = 0\)).

<details>
<summary>Ver solución y comprobación</summary>

- **a) FEM inducida:** \(E = B l v = 0{,}90 \cdot 0{,}50 \cdot 20 = 9{,}0\text{ V}\).
- **b) Corriente:** \(I = \frac{V - E}{R} = \frac{24 - 9{,}0}{0{,}30} = 50{,}0\text{ A}\).
- **c) Fuerza sobre la barra:** \(F = B I l = 0{,}90 \cdot 50{,}0 \cdot 0{,}50 = 22{,}5\text{ N}\).
- **d) Velocidad en vacío (\(E = V\)):** \(v_0 = \frac{V}{B l} = \frac{24}{0{,}90 \cdot 0{,}50} = 53{,}33\text{ m/s}\).
- **Comprobación:** \(P_{\text{conv}} = E I = 9{,}0 \cdot 50{,}0 = 450\text{ W}\); \(F v = 22{,}5 \cdot 20 = 450\text{ W}\).

</details>

#### Ejercicio 2 (Nivel 2 · Par de reluctancia variable)
Un actuador rotativo de reluctancia variable tiene una inductancia que varía con el ángulo mecánico \(\theta\) según \(L(\theta) = 0{,}12 + 0{,}06\cos(2\theta)\text{ H}\). Si circula una corriente constante \(I = 5{,}0\text{ A}\) cuando el rotor se halla en \(\theta = 30^\circ\) (\(\pi/6\text{ rad}\)), calcula el par instantáneo \(T_{\text{rel}}\) e interpreta su signo.

<details>
<summary>Ver solución y comprobación</summary>

- **Derivada de la inductancia:**
  $$\frac{\mathrm{d}L}{\mathrm{d}\theta} = -0{,}12\sin(2\theta)\text{ H/rad}$$
- **Par de reluctancia en \(\theta = 30^\circ\) (\(2\theta = 60^\circ\)):**
  $$T_{\text{rel}} = \frac{1}{2} I^2 \frac{\mathrm{d}L}{\mathrm{d}\theta} = \frac{1}{2}(5{,}0)^2 [-0{,}12\sin(60^\circ)] = 12{,}5 \cdot (-0{,}10392) = -1{,}299\text{ N}\cdot\text{m}$$
- **Interpretación y comprobación:** El signo negativo indica que el par tiende a disminuir \(\theta\) hacia \(\theta = 0^\circ\), donde \(L(0^\circ) = 0{,}18\text{ H}\) es máxima (reluctancia mínima).

</details>

#### Ejercicio 3 (Nivel 3 · Balance de potencia completo)
Un motor rotativo DC se alimenta con \(V_a = 400\text{ V}\) absorbiendo \(I_a = 30\text{ A}\) a \(n = 1200\text{ rpm}\). Su resistencia de armadura es \(R_a = 0{,}35\ \Omega\) y las pérdidas rotacionales valen \(P_{\text{rot}} = 450\text{ W}\). Calcula: a) \(P_{\text{ent}}\), b) \(P_{\text{cu}}\), c) \(P_{\text{conv}}\), d) el par útil en el eje \(T_{\text{sal}}\), y e) la eficiencia \(\eta\).

<details>
<summary>Ver solución y comprobación</summary>

- **a) Potencia de entrada:** \(P_{\text{ent}} = 400 \cdot 30 = 12\,000\text{ W}\).
- **b) Pérdidas en el cobre:** \(P_{\text{cu}} = 30^2 \cdot 0{,}35 = 315\text{ W}\).
- **c) Potencia convertida:** \(E_a = 400 - 30 \cdot 0{,}35 = 389{,}5\text{ V} \implies P_{\text{conv}} = 389{,}5 \cdot 30 = 11\,685\text{ W}\).
- **d) Potencia y par útil:**
  $$P_{\text{sal}} = 11\,685 - 450 = 11\,235\text{ W}$$
  $$\omega_m = \frac{2\pi \cdot 1200}{60} = 125{,}66\text{ rad/s} \implies T_{\text{sal}} = \frac{11\,235}{125{,}66} = 89{,}41\text{ N}\cdot\text{m}$$
- **e) Eficiencia:** \(\eta = \frac{11\,235}{12\,000} \times 100\% = 93{,}62\%\).
- **Comprobación:** \(P_{\text{sal}} + P_{\text{cu}} + P_{\text{rot}} = 11\,235 + 315 + 450 = 12\,000\text{ W} = P_{\text{ent}}\).

</details>

---

### Resumen de fórmulas

| Magnitud | Ecuación | Unidades SI |
|---|---|---|
| Fuerza contra-FEM | \(E_a = K \phi \omega_m\) | \(\text{V}\) |
| Par electromagnético | \(T_{\text{ind}} = K \phi I_a\) | \(\text{N}\cdot\text{m}\) |
| Potencia convertida | \(P_{\text{conv}} = E_a I_a = T_{\text{ind}}\omega_m\) | \(\text{W}\) |
| Par de reluctancia | \(T_{\text{rel}} = \frac{1}{2} I^2 \dfrac{\mathrm{d}L(\theta)}{\mathrm{d}\theta}\) | \(\text{N}\cdot\text{m}\) |

### Bibliografía
- Chapman, S. J. *Máquinas Eléctricas* (5.ª ed.), Cap. 3: Introducción a la maquinaria de CA y principios de conversión.
- Fitzgerald, A. E., Kingsley, C., & Umans, S. D. *Electric Machinery* (7.ª ed.), Cap. 3: Electromechanical Energy Conversion.
- Krause, P. C., Wasynczuk, O., & Sudhoff, S. D. *Analysis of Electric Machinery and Drive Systems* (3.ª ed.), Cap. 2.

#### Puente al siguiente módulo
Con las ecuaciones \(E_a = K\phi\omega_m\) y \(T = K\phi I_a\) establecidas, el [Módulo 5: Máquinas de corriente continua (DC): derivación, serie e imán permanente](/curso/maquinas-electricas/5) analiza cómo las distintas formas de excitar el flujo \(\phi\) moldean la curva par-velocidad.
