# Módulo 1: Dinámica de cargas mecánicas: par constante, cuadrático y potencia constante

**Objetivo:** Modelar la dinámica rotacional del conjunto motor–reductor–carga mediante la inercia reflejada \(J_{\text{eq}}\), clasificar las cargas industriales según su perfil par-velocidad y analizar la operación en los cuatro cuadrantes incluyendo el frenado regenerativo.

#### Problema de apertura
Un servomotor con inercia \(J_m = 0{,}015\text{ kg}\cdot\text{m}^2\) acciona a través de un reductor \(N = 5\) (rendimiento \(\eta_g = 0{,}92\)) un tambor de inercia \(J_L = 1{,}25\text{ kg}\cdot\text{m}^2\) y par resistente constante \(T_L = 80\text{ N}\cdot\text{m}\). Si el motor debe acelerar de \(0\) a \(1500\text{ rpm}\) en \(1{,}5\text{ s}\), ¿qué par pico debe entregar el motor y en qué cuadrante operaría si la carga descendiera por gravedad?

---

### Marco teórico

#### 1. Ecuación de movimiento e inercia reflejada
La segunda ley de Newton en rotación referida al eje del motor establece:

$$T_m - T_{L,\text{ref}} - B_{\text{eq}} \omega_m = J_{\text{eq}} \frac{\mathrm{d}\omega_m}{\mathrm{d}t}$$

Cuando existe un reductor de relación \(N = \omega_m / \omega_L > 1\) y eficiencia mecánica \(\eta_g\):
- **Inercia reflejada al eje motor** (conservando la energía cinética \(\frac{1}{2}J_L\omega_L^2 = \frac{1}{2}J_{L,\text{ref}}\omega_m^2\)):
  $$J_{\text{eq}} = J_m + \frac{J_L}{N^2}$$
- **Par resistente reflejado** (en modo motor, la pérdida del reductor penaliza el par requerido):
  $$T_{L,\text{ref}} = \frac{T_L}{N \eta_g}$$
  *(Nota: cuando la carga arrastra al motor en regeneración, la fricción del reductor ayuda a frenar: \(T_{L,\text{ref}} = \frac{T_L \eta_g}{N}\)).*

Para obtener la máxima aceleración con una relación de transmisión óptima (*inertia matching*), se busca \(J_L / N^2 = J_m \implies N_{\text{ópt}} = \sqrt{J_L / J_m}\).

#### 2. Perfiles típicos de carga mecánica
1. **Par constante (\(T_L = \text{cte}\), \(P \propto \omega\)):** Cintas transportadoras, elevadores, extrusoras y compresores de pistón.
2. **Par cuadrático (\(T_L \propto \omega^2\), \(P \propto \omega^3\)):** Ventiladores centrífugos y bombas centrífugas (leyes de afinidad).
3. **Potencia constante (\(T_L \propto 1/\omega\), \(P = \text{cte}\)):** Bobinadoras a tensión lineal constante y husillos de máquinas-herramienta en desbaste/acabado.

#### 3. Los cuatro cuadrantes de operación
El plano \((\omega_m, T_m)\) define el flujo de potencia \(P_m = T_m \omega_m\):

```mermaid
flowchart TD
    P["Plano Par-Velocidad (T_m vs omega_m)"] --> Q1["Cuadrante I (omega > 0, T > 0): Motor adelante (P > 0)"]
    P --> Q2["Cuadrante II (omega > 0, T < 0): Frenado regenerativo adelante (P < 0)"]
    P --> Q3["Cuadrante III (omega < 0, T < 0): Motor en reversa (P > 0)"]
    P --> Q4["Cuadrante IV (omega < 0, T > 0): Frenado regenerativo reversa (P < 0)"]
```

En los cuadrantes **I y III** el motor entrega energía a la carga (\(P_m > 0\)); en **II y IV** la carga arrastra al motor y este actúa como generador frenante (\(P_m < 0\)).

---

### Ejemplo resuelto

Un motor (\(J_m = 0{,}015\text{ kg}\cdot\text{m}^2\), rozamiento viscoso \(B_{\text{eq}} = 0{,}02\text{ N}\cdot\text{m}\cdot\text{s/rad}\)) acciona una carga (\(J_L = 1{,}25\text{ kg}\cdot\text{m}^2\), \(T_L = 80\text{ N}\cdot\text{m}\) constante) mediante un reductor \(N = 5\) con \(\eta_g = 0{,}92\). Calcula el par máximo \(T_{m,\text{máx}}\) necesario para acelerar linealmente de \(0\) a \(1500\text{ rpm}\) en \(t_a = 1{,}5\text{ s}\).

**Solución paso a paso:**

1. **Inercia y par de carga reflejados al eje motor:**
   $$J_{\text{eq}} = 0{,}015 + \frac{1{,}25}{5^2} = 0{,}015 + 0{,}050 = 0{,}065\text{ kg}\cdot\text{m}^2$$
   $$T_{L,\text{ref}} = \frac{80}{5 \cdot 0{,}92} = 17{,}39\text{ N}\cdot\text{m}$$

2. **Aceleración angular y par dinámico:**
   $$\omega_m = \frac{2\pi \cdot 1500}{60} = 157{,}08\text{ rad/s}, \qquad \alpha_m = \frac{157{,}08}{1{,}5} = 104{,}72\text{ rad/s}^2$$
   $$T_{\text{din}} = J_{\text{eq}} \alpha_m = 0{,}065 \cdot 104{,}72 = 6{,}81\text{ N}\cdot\text{m}$$

3. **Par máximo al final de la rampa (donde \(B_{\text{eq}}\omega_m\) es máximo) y comprobación:**
   $$T_{m,\text{máx}} = T_{\text{din}} + T_{L,\text{ref}} + B_{\text{eq}}\omega_m = 6{,}81 + 17{,}39 + 0{,}02 \cdot 157{,}08 = 27{,}34\text{ N}\cdot\text{m}$$
   **Comprobación:** El par de la carga reflejada domina (\(63{,}6\%\)), el par dinámico aporta el \(24{,}9\%\) y la fricción viscosa el \(11{,}5\%\).

---

### Práctica guiada (predice antes de desplegar)

En un ventilador centrífugo (carga cuadrática \(T \propto n^2\)), si duplicamos la velocidad de giro mediante un variador, ¿en qué factor aumenta la potencia mecánica requerida en el eje?

<details>
<summary>Comprobar predicción</summary>

Aumenta en un factor de **\(8\) (\(2^3\))**. Como \(T \propto \omega^2\) y \(P = T\omega\), la potencia escala con el **cubo** de la velocidad (\(P \propto \omega^3\)). Por ello, bajar la velocidad de un ventilador apenas un \(20\%\) reduce su consumo eléctrico casi a la mitad (\(0{,}8^3 = 0{,}512\)).

</details>

---

### Detecta el error

Para calcular la inercia equivalente de un sistema con reductor \(N = 10\), un estudiante suma \(J_{\text{eq}} = J_m + J_L / N\) en lugar de dividir por \(N^2\). ¿Qué consecuencia tiene en el dimensionamiento?

- **Diagnóstico del error:** Al dividir por \(N\) en vez de \(N^2\), sobrestima la inercia reflejada por un factor de \(10\), lo que lleva a seleccionar un servomotor y un variador mucho más grandes y costosos de lo necesario.

---

### Ejercicios propuestos

#### Ejercicio 1 (Nivel 1 · Carga cuadrática en ventilador)
Un ventilador centrífugo demanda \(T_1 = 45\text{ N}\cdot\text{m}\) girando a \(n_1 = 1000\text{ rpm}\). Si se aumenta la velocidad a \(n_2 = 1400\text{ rpm}\), calcula el nuevo par \(T_2\) y la nueva potencia mecánica \(P_2\) en kW.

<details>
<summary>Ver solución y comprobación</summary>

- **Nuevo par (\(T \propto n^2\)):**
  $$T_2 = 45 \cdot \left(\frac{1400}{1000}\right)^2 = 45 \cdot 1{,}96 = 88{,}20\text{ N}\cdot\text{m}$$
- **Nueva potencia:**
  $$\omega_2 = \frac{2\pi \cdot 1400}{60} = 146{,}61\text{ rad/s} \implies P_2 = 88{,}20 \cdot 146{,}61 = 12\,931\text{ W} \approx 12{,}93\text{ kW}$$
- **Comprobación:** \(P_1 = 45 \cdot \frac{2\pi\cdot 1000}{60} = 4{,}712\text{ kW}\); \(P_1 \cdot (1{,}4)^3 = 4{,}712 \cdot 2{,}744 = 12{,}93\text{ kW}\).

</details>

#### Ejercicio 2 (Nivel 2 · Adaptación de inercia *inertia matching*)
Un servomotor tiene inercia de rotor \(J_m = 0{,}008\text{ kg}\cdot\text{m}^2\) y debe mover una mesa rotativa de \(J_L = 0{,}72\text{ kg}\cdot\text{m}^2\). Calcula la relación de reducción óptima \(N_{\text{ópt}}\) para máxima aceleración y la inercia equivalente \(J_{\text{eq}}\) resultante.

<details>
<summary>Ver solución y comprobación</summary>

- **Relación óptima (\(J_L/N^2 = J_m\)):**
  $$N_{\text{ópt}} = \sqrt{\frac{J_L}{J_m}} = \sqrt{\frac{0{,}72}{0{,}008}} = \sqrt{90} = 9{,}49 \quad (\text{en práctica, } N = 10)$$
- **Inercia equivalente óptima:**
  $$J_{\text{eq}} = J_m + \frac{J_L}{N_{\text{ópt}}^2} = 0{,}008 + 0{,}008 = 0{,}016\text{ kg}\cdot\text{m}^2$$
- **Comprobación:** La relación de inercias reflejada es \(J_{L,\text{ref}}/J_m = 1{,}0\), condición de máxima transferencia de aceleración angular.

</details>

#### Ejercicio 3 (Nivel 3 · Grúa en 4 cuadrantes)
Una grúa eleva una masa \(m = 1200\text{ kg}\) (\(g = 9{,}81\text{ m/s}^2\)) mediante un tambor de radio \(r = 0{,}25\text{ m}\) y reductor \(N = 12\) (\(\eta_g = 0{,}90\)) a velocidad lineal constante \(v = 1{,}2\text{ m/s}\). Calcula:
a) El par motor \(T_{m,\text{sube}}\) en ascenso (Cuadrante I).  
b) El par frenante \(T_{m,\text{baja}}\) en descenso controlado y la potencia mecánica regenerada en el eje del motor (Cuadrante II, \(\omega_m < 0\), \(T_m > 0\)).

<details>
<summary>Ver solución y comprobación</summary>

- **Par y velocidad en el tambor:**
  $$T_L = m g r = 1200 \cdot 9{,}81 \cdot 0{,}25 = 2943{,}0\text{ N}\cdot\text{m}$$
  $$\omega_L = \frac{v}{r} = \frac{1{,}2}{0{,}25} = 4{,}80\text{ rad/s} \implies \omega_m = 12 \cdot 4{,}80 = 57{,}60\text{ rad/s}$$
- **a) Ascenso (Cuadrante I):**
  $$T_{m,\text{sube}} = \frac{T_L}{N \eta_g} = \frac{2943{,}0}{12 \cdot 0{,}90} = 272{,}5\text{ N}\cdot\text{m}$$
- **b) Descenso controlado (Cuadrante II, la fricción del reductor ayuda a sostener):**
  $$T_{m,\text{baja}} = \frac{T_L \eta_g}{N} = \frac{2943{,}0 \cdot 0{,}90}{12} = 220{,}7\text{ N}\cdot\text{m}$$
  $$P_{\text{reg, eje}} = T_{m,\text{baja}} \cdot \omega_m = 220{,}7 \cdot 57{,}60 = 12\,714\text{ W} \approx 12{,}71\text{ kW}$$
- **Comprobación:** Potencia potencial gravitatoria \(= m g v = 1200 \cdot 9{,}81 \cdot 1{,}2 = 14\,126{,}4\text{ W}\); multiplicando por \(\eta_g = 0{,}90\) resulta \(12\,713{,}8\text{ W}\) llegando al eje motor.

</details>

---

### Resumen de fórmulas

| Concepto | Ecuación | Notas |
|---|---|---|
| Inercia reflejada | \(J_{\text{eq}} = J_m + J_L/N^2\) | \(N = \omega_m/\omega_L\) |
| Par carga reflejado (motor) | \(T_{L,\text{ref}} = T_L / (N\eta_g)\) | En regeneración: \(T_L \eta_g / N\) |
| Carga cuadrática | \(T \propto \omega^2,\quad P \propto \omega^3\) | Bombas y ventiladores |
| Potencia en 4 cuadrantes | \(P_m = T_m \omega_m\) | \(>0\) motor; \(<0\) regeneración |

### Bibliografía
- Mohan, N. *Electric Machines and Drives: A First Course*, Cap. 2 y 3.
- Leonhard, W. *Control of Electrical Drives* (3.ª ed.), Cap. 2: Mechanical System.
- Bose, B. K. *Modern Power Electronics and AC Drives*, Cap. 1.

#### Puente al siguiente módulo
Con la dinámica de cargas establecida, el [Módulo 2: Motores paso a paso (Stepper): micropasos y resonancia](/curso/accionamientos-electricos/2) estudia el primer tipo de accionamiento: el control de posición en lazo abierto por pulsos `DIR/STEP`.
