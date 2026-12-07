# Módulo 2: Motores paso a paso (Stepper): micropasos y resonancia

**Objetivo:** Dimensionar accionamientos con motores paso a paso en lazo abierto (`DIR/STEP`), calcular la resolución y velocidad lineal con micropasos, analizar la constante de tiempo \(L/R\) frente a drivers *chopper* de corriente constante y cuantificar la frecuencia de resonancia y pérdida de pasos.

#### Problema de apertura
Un motor paso a paso NEMA 23 de \(1{,}8^\circ\)/paso (\(L = 3{,}2\text{ mH}\), \(R = 1{,}2\ \Omega\), \(I_{\text{nom}} = 2{,}5\text{ A}\)) se alimenta primero con una fuente fija de \(12\text{ V}\) y luego con un driver *chopper* de \(48\text{ V}\) en micropasos \(1/16\). ¿Por qué con \(12\text{ V}\) pierde pasos apenas supera las \(200\text{ rpm}\), mientras que con \(48\text{ V}\) alcanza \(600\text{ rpm}\) con facilidad?

---

### Marco teórico

#### 1. Ángulo de paso y micropasos (*microstepping*)
Un motor paso a paso híbrido estándar tiene \(N_r = 50\) dientes en el rotor y \(200\) pasos completos por revolución (\(\theta_{\text{paso}} = 360^\circ / 200 = 1{,}8^\circ\)). Al alimentar las dos fases \(A\) y \(B\) con corrientes sinusoidales en cuadratura (\(I_A = I_n\cos\theta_e\), \(I_B = I_n\sin\theta_e\)) divididas en \(M\) micropasos por paso completo:

$$\text{Pasos/rev} = 200 \cdot M, \qquad n_{\text{rpm}} = \frac{f_{\text{step}}}{200 \cdot M} \cdot 60$$

> **Advertencia sobre par en micropasos:** El micropaso suaviza el movimiento y reduce la vibración, pero **no multiplica el par incremental**. Cada micropaso genera solo una fracción del par de retención \(T_{\text{hold}}\):
> $$T_{\text{inc}} = T_{\text{hold}} \sin\left(\frac{\pi}{2 M}\right)$$
> Si el par resistente supera el umbral de un paso completo (\(90^\circ\) eléctricos), el motor salta \(4\) pasos completos de golpe (**pérdida de pasos**).

#### 2. Driver *chopper* y límite de velocidad (\(L/R\))
Cada fase del motor es un circuito \(RL\) con constante de tiempo \(\tau = L/R\). A alta velocidad, el tiempo por paso es muy corto y la inductancia \(L\) frena la subida de corriente. Un driver *chopper* aplica una tensión de bus elevada \(V_{\text{bus}} \gg I_n R\) y conmuta por PWM para regular \(I_n\). El tiempo de subida de \(0\) a \(I_n\) es aproximadamente:

$$t_{\text{subida}} \approx \frac{L \, I_n}{V_{\text{bus}}}$$

Cuanto mayor es \(V_{\text{bus}}\), más rápido alcanza la corriente su valor nominal y mayor par conserva el motor a altas rpm.

#### 3. Resonancia electromecánica
El conjunto rotor–carga se comporta como un sistema masa–resorte torsional con frecuencia natural \(f_n\):

$$f_n = \frac{1}{2\pi} \sqrt{\frac{N_r \, T_{\text{hold}}}{J_{\text{tot}}}}$$

Cuando la frecuencia de excitación eléctrica coincide con \(f_n\) (equivalente a una frecuencia de paso completo \(f_{\text{res, paso}} = 4 f_n\)), las oscilaciones se amplifican y pueden provocar pérdida de sincronismo (**resonancia de banda media**).

---

### Ejemplo resuelto

Un motor paso a paso de \(1{,}8^\circ\)/paso (\(200\text{ pasos/rev}\)), \(L = 3{,}2\text{ mH}\), \(R = 1{,}2\ \Omega\) e \(I_n = 2{,}5\text{ A}\) se controla mediante un driver *chopper* alimentado a \(V_{\text{bus}} = 48\text{ V}\) configurado en micropasos \(1/16\) (\(M = 16\)). Recibe pulsos a \(f_{\text{step}} = 32\text{ kHz}\). Calcula:
a) La velocidad de giro en rpm.  
b) La constante de tiempo natural \(\tau = L/R\) frente al tiempo de subida \(t_{\text{subida}}\) con el *chopper* de \(48\text{ V}\).

**Solución paso a paso:**

1. **Velocidad de giro:**
   $$\text{Micropasos/rev} = 200 \cdot 16 = 3200\text{ micropasos/rev}$$
   $$n = \frac{32\,000\text{ pulsos/s}}{3200\text{ pulsos/rev}} \cdot 60\text{ s/min} = 600\text{ rpm}$$

2. **Constante de tiempo vs. tiempo de subida con *chopper*:**
   $$\tau = \frac{L}{R} = \frac{3{,}2 \times 10^{-3}}{1{,}2} = 2{,}67\text{ ms}$$
   $$t_{\text{subida}} \approx \frac{L I_n}{V_{\text{bus}}} = \frac{3{,}2 \times 10^{-3} \cdot 2{,}5}{48} = 0{,}1667\text{ ms} = 166{,}7\ \mu\text{s}$$

3. **Comprobación:** A \(32\text{ kHz}\) en \(1/16\), la frecuencia de paso completo equivalente es \(32\,000/16 = 2000\text{ pasos/s}\) (\(t_{\text{paso}} = 0{,}50\text{ ms}\)). Como \(t_{\text{subida}} = 0{,}167\text{ ms} < 0{,}50\text{ ms}\), la corriente alcanza plenamente los \(2{,}5\text{ A}\) en cada paso; sin *chopper* (\(\tau = 2{,}67\text{ ms}\)), apenas subiría una fracción de su valor nominal.

---

### Práctica guiada (predice antes de desplegar)

Si cambiamos el driver de micropaso \(1/8\) a \(1/32\) en un husillo CNC sin modificar la mecánica ni el motor, ¿mejora en un factor de \(4\) la **precisión absoluta** bajo carga pesada?

<details>
<summary>Comprobar predicción</summary>

**No.** Aumenta la resolución de comando (\(4\times\) más micropasos), lo que suaviza el movimiento, pero el par incremental por micropaso cae aproximadamente a la cuarta parte. Si la fricción estática supera \(T_{\text{inc}}\), el eje no se moverá en los primeros micropasos hasta acumular suficiente ángulo eléctrico, limitando la precisión real bajo carga.

</details>

---

### Detecta el error

Un diseñador selecciona un motor paso a paso de \(2{,}0\text{ N}\cdot\text{m}\) y configura el driver a \(1/16\) de micropaso esperando que el motor tenga \(2{,}0\text{ N}\cdot\text{m}\) de par para vencer la fricción estática dentro de **un solo** micropaso. ¿Por qué se equivoca?

- **Diagnóstico del error:** \(2{,}0\text{ N}\cdot\text{m}\) es el par máximo de retención a \(90^\circ\) eléctricos de deflexión (\(1\) paso completo). En un solo micropaso de \(1/16\) (\(5{,}625^\circ\) eléctricos), el par restaurador es solo \(2{,}0 \cdot \sin(5{,}625^\circ) = 0{,}196\text{ N}\cdot\text{m}\) (\(9{,}8\%\) del par nominal).

---

### Ejercicios propuestos

#### Ejercicio 1 (Nivel 1 · Cinemática lineal con husillo)
Un motor de \(1{,}8^\circ\)/paso en micropaso \(1/8\) acciona un husillo de bolas de paso \(p = 5{,}0\text{ mm/rev}\). Si el controlador envía pulsos a \(f_{\text{step}} = 8000\text{ Hz}\), calcula la resolución lineal por micropaso (en \(\mu\text{m}\)) y la velocidad lineal del carro (en \(\text{mm/s}\)).

<details>
<summary>Ver solución y comprobación</summary>

- **Resolución lineal:**
  $$\text{Micropasos/rev} = 200 \cdot 8 = 1600$$
  $$\Delta x = \frac{5{,}0\text{ mm}}{1600} = 0{,}003125\text{ mm} = 3{,}125\ \mu\text{m/micropaso}$$
- **Velocidad lineal:**
  $$v = \frac{8000\text{ pulsos/s}}{1600\text{ pulsos/rev}} \cdot 5{,}0\text{ mm/rev} = 5{,}0\text{ rev/s} \cdot 5{,}0\text{ mm/rev} = 25{,}0\text{ mm/s}$$
- **Comprobación:** \(8000 \cdot 3{,}125\ \mu\text{m/s} = 25\,000\ \mu\text{m/s} = 25{,}0\text{ mm/s}\).

</details>

#### Ejercicio 2 (Nivel 2 · Frecuencia de resonancia)
Un motor paso a paso de \(N_r = 50\) dientes (\(200\text{ pasos/rev}\)) tiene par de retención \(T_{\text{hold}} = 1{,}8\text{ N}\cdot\text{m}\) y mueve una inercia total \(J_{\text{tot}} = 4{,}5 \times 10^{-5}\text{ kg}\cdot\text{m}^2\). Calcula la frecuencia natural torsional \(f_n\) (en Hz) y la velocidad crítica en rpm donde ocurre la resonancia fundamental (\(f_{\text{paso}} = 4 f_n\)).

<details>
<summary>Ver solución y comprobación</summary>

- **Frecuencia natural:**
  $$f_n = \frac{1}{2\pi}\sqrt{\frac{50 \cdot 1{,}8}{4{,}5 \times 10^{-5}}} = \frac{1}{2\pi}\sqrt{2 \times 10^6} = 225{,}1\text{ Hz}$$
- **Velocidad crítica de resonancia:**
  $$f_{\text{res, paso}} = 4 \cdot 225{,}1 = 900{,}3\text{ pasos/s}$$
  $$n_{\text{res}} = \frac{900{,}3}{200} \cdot 60 = 270{,}1\text{ rpm}$$
- **Comprobación:** Un ciclo eléctrico completo equivale a \(4\) pasos completos (\(1{,}8^\circ \times 4 = 7{,}2^\circ = 360^\circ / 50\)). A \(270{,}1\text{ rpm} = 4{,}50\text{ rev/s}\), se excitan \(4{,}50 \cdot 50 = 225{,}1\text{ ciclos/s} = f_n\).

</details>

#### Ejercicio 3 (Nivel 3 · Par incremental en micropasos)
Un motor con \(T_{\text{hold}} = 2{,}0\text{ N}\cdot\text{m}\) opera en micropaso \(M = 16\). Calcula el par incremental \(T_{\text{inc}}\) generado por un desplazamiento de \(1\) micropaso y el porcentaje respecto al par de retención nominal.

<details>
<summary>Ver solución y comprobación</summary>

- **Ángulo eléctrico de 1 micropaso:** \(\Delta\theta_e = \frac{90^\circ}{16} = 5{,}625^\circ\) (\(\frac{\pi}{32}\text{ rad}\)).
- **Par incremental:**
  $$T_{\text{inc}} = 2{,}0 \sin\left(\frac{\pi}{32}\right) = 2{,}0 \cdot 0{,}09802 = 0{,}1960\text{ N}\cdot\text{m}$$
- **Porcentaje respecto a \(T_{\text{hold}}\):** \(\frac{0{,}1960}{2{,}0} \times 100\% = 9{,}80\%\).
- **Comprobación:** Para ángulos pequeños, \(\sin(\pi/32) \approx \pi/32 = 0{,}09817\), que coincide con \(9{,}8\%\).

</details>

---

### Resumen de fórmulas

| Magnitud | Ecuación | Notas |
|---|---|---|
| Velocidad angular | \(n = \dfrac{f_{\text{step}}}{N_{\text{pasos}} \cdot M} \cdot 60\) | \(M\) = factor de micropaso |
| Tiempo de subida *chopper* | \(t_{\text{subida}} \approx \dfrac{L I_n}{V_{\text{bus}}}\) | \(V_{\text{bus}} \gg I_n R\) |
| Frecuencia de resonancia | \(f_n = \dfrac{1}{2\pi}\sqrt{\dfrac{N_r T_{\text{hold}}}{J_{\text{tot}}}}\) | Resonancia en \(f_{\text{paso}} = 4 f_n\) |
| Par incremental micropaso | \(T_{\text{inc}} = T_{\text{hold}} \sin\left(\dfrac{\pi}{2M}\right)\) | Limita precisión bajo carga |

### Bibliografía
- Kenjo, T. & Sugawara, A. *Stepping Motors and Their Microprocessor Controls* (2.ª ed.).
- Acarnley, P. *Stepping Motors: A Guide to Theory and Practice* (4.ª ed.).

#### Puente al siguiente módulo
Los motores paso a paso operan en lazo abierto y son ideales para bajas potencias de posicionamiento. Para potencias medias y altas con motores de inducción trifásicos, el [Módulo 3: Variadores de frecuencia (VFD): control escalar V/f constante](/curso/accionamientos-electricos/3) introduce el control de velocidad manteniendo el flujo magnético constante.
