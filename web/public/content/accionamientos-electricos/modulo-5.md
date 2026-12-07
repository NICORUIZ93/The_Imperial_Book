# Módulo 5: Control Vectorial Orientado al Campo (FOC) en PMSM e inducción

**Objetivo:** Diseñar la arquitectura en cascada del control vectorial FOC (lazo interno de corriente \(I_d/I_q\), lazo medio de velocidad \(\omega\) y lazo externo de posición \(\theta\)), sintonizar los reguladores PI con desacoplamiento por *feedforward*, calcular el deslizamiento de orientación en inducción (IFOC) y respetar el límite de tensión SVPWM.

![Arquitectura FOC en cascada](/content/figures/circuitos/accionamientos-electricos-m5-foc.svg)

#### Problema de apertura
Un servoaccionamiento PMSM alimentado por un bus DC de \(310\text{ V}\) debe responder a escalones de par en menos de \(1\text{ ms}\) (ancho de banda de corriente de \(500\text{ Hz}\)). ¿Cómo se calculan las ganancias \(K_p\) y \(K_i\) de los lazos de corriente \(I_d/I_q\) a partir de \(R_s\) y \(L_s\), y a qué velocidad máxima chocará el controlador contra el techo de tensión del inversor?

---

### Marco teórico

#### 1. Arquitectura en cascada del FOC
El FOC separa las escalas temporales en tres lazos anidados (de más lento/externo a más rápido/interno):

```mermaid
flowchart LR
    POS["Lazo Posición (P/PI)"] -->|"omega_ref"| VEL["Lazo Velocidad (PI)"]
    VEL -->|"Iq_ref"| CUR["Lazo Corriente Id/Iq (PI + Desacoplo)"]
    CUR -->|"Vd, Vq -> Park inv"| SVPWM["SVPWM + Inversor"]
    SVPWM -->|"V_abc"| MOT["Motor PMSM / Inducción"]
    MOT -->|"Ia, Ib, theta_e"| CLARKE["Clarke + Park"]
    CLARKE -->|"Id, Iq"| CUR
```

#### 2. Modelo eléctrico \(dq\) en PMSM y sintonización PI (IMC)
Para un PMSM superficial (\(L_d = L_q = L_s\)):

$$v_d = R_s i_d + L_s \frac{\mathrm{d}i_d}{\mathrm{d}t} - \omega_e L_s i_q, \qquad v_q = R_s i_q + L_s \frac{\mathrm{d}i_q}{\mathrm{d}t} + \omega_e L_s i_d + \omega_e \psi_f$$

Cancelando los términos cruzados de velocidad mediante **desacoplamiento *feedforward*** (\(v_{d,\text{ff}} = -\omega_e L_s i_q\), \(v_{q,\text{ff}} = \omega_e L_s i_d + \omega_e \psi_f\)), cada eje queda como una planta de primer orden \(G(s) = \frac{1}{L_s s + R_s}\). Usando sintonización por **Control de Modelo Interno (IMC)** para un ancho de banda \(\omega_{\text{bw}} = 2\pi f_{\text{bw}}\):

$$K_p = L_s \omega_{\text{bw}} \quad [\text{V/A}], \qquad K_i = R_s \omega_{\text{bw}} \quad [\text{V/(A}\cdot\text{s)}]$$

Para el lazo de velocidad con inercia \(J\) y constante de par \(K_t\) (\(T_e = K_t I_q\)), con ancho de banda \(\omega_v \ll \omega_{\text{bw}}\):

$$K_{p,\text{vel}} \approx \frac{J \, \omega_v}{K_t} \quad [\text{A/(rad/s)}]$$

#### 3. Límite de tensión SVPWM y FOC indirecto en inducción (IFOC)
- **Límite de tensión SVPWM:** La amplitud máxima de tensión de fase sinusoidal sin sobremodulación es:
  $$V_{\text{máx}} = \frac{V_{\text{dc}}}{\sqrt{3}} \implies \sqrt{v_d^2 + v_q^2} \le \frac{V_{\text{dc}}}{\sqrt{3}}$$
- **FOC indirecto en motor de inducción (IFOC):** Como el rotor jaula de ardilla no tiene imanes, la posición del flujo rotórico \(\theta_e\) se calcula sumando al ángulo del rotor \(p\theta_m\) la integral de la **frecuencia angular de deslizamiento** \(\omega_{\text{slip}}\):
  $$\omega_{\text{slip}} = \frac{I_q^*}{\tau_r I_d^*}, \qquad \tau_r = \frac{L_r}{R_r}$$

---

### Ejemplo resuelto

Un servomotor PMSM tiene \(R_s = 0{,}30\ \Omega\), \(L_s = 2{,}0\text{ mH}\), \(p = 4\) pares de polos y \(\psi_f = 0{,}10\text{ Wb}\). Se desea un ancho de banda del lazo de corriente de \(f_{\text{bw}} = 500\text{ Hz}\).
a) Calcula las ganancias \(K_p\) y \(K_i\) del regulador PI de corriente.  
b) Calcula las tensiones de desacoplamiento *feedforward* \(v_{d,\text{ff}}\) y \(v_{q,\text{ff}}\) cuando gira a \(n = 3000\text{ rpm}\) con \(I_d = 0\) e \(I_q = 12\text{ A}\).

**Solución paso a paso:**

1. **Sintonización IMC del lazo de corriente:**
   $$\omega_{\text{bw}} = 2\pi \cdot 500 = 3141{,}6\text{ rad/s}$$
   $$K_p = L_s \omega_{\text{bw}} = (2{,}0 \times 10^{-3}) \cdot 3141{,}6 = 6{,}283\text{ V/A}$$
   $$K_i = R_s \omega_{\text{bw}} = 0{,}30 \cdot 3141{,}6 = 942{,}5\text{ V/(A}\cdot\text{s)}$$

2. **Términos de desacoplamiento a \(3000\text{ rpm}\) (\(I_d = 0\), \(I_q = 12\text{ A}\)):**
   $$\omega_m = \frac{2\pi \cdot 3000}{60} = 314{,}16\text{ rad/s}, \qquad \omega_e = p\omega_m = 4 \cdot 314{,}16 = 1256{,}64\text{ rad/s}$$
   $$v_{d,\text{ff}} = -\omega_e L_s I_q = -1256{,}64 \cdot (2{,}0 \times 10^{-3}) \cdot 12 = -30{,}16\text{ V}$$
   $$v_{q,\text{ff}} = \omega_e \psi_f = 1256{,}64 \cdot 0{,}10 = +125{,}66\text{ V}$$

3. **Comprobación:** El cero del controlador PI está en \(K_i / K_p = R_s / L_s = 0{,}30 / 0{,}002 = 150\text{ rad/s}\), cancelando exactamente el polo eléctrico del estator y dejando una respuesta de primer orden pura \(\frac{I(s)}{I^*(s)} = \frac{\omega_{\text{bw}}}{s + \omega_{\text{bw}}}\) sin sobreimpulso.

---

### Práctica guiada (predice antes de desplegar)

En el diseño de los tres lazos en cascada, ¿qué ocurre si ajustamos el ancho de banda del lazo de velocidad (\(\omega_v\)) igual o mayor que el del lazo de corriente (\(\omega_{\text{bw}}\))?

<details>
<summary>Comprobar predicción</summary>

El sistema **se vuelve inestable u oscila severamente**. Para que el lazo externo de velocidad pueda tratar al lazo interno de corriente como una ganancia unitaria instantánea, el lazo interno debe ser al menos **\(5\) a \(10\) veces más rápido** que el lazo de velocidad (\(\omega_{\text{bw}} \ge 10\,\omega_v\)).

</details>

---

### Detecta el error

Un ingeniero implementa FOC con \(I_d = 0\) en un PMSM sin incluir el término *feedforward* de fuerza contra-FEM (\(\omega_e \psi_f\)) en el eje \(q\). A baja velocidad el motor funciona bien, pero al acelerar rápidamente a \(3000\text{ rpm}\) el par se queda rezagado. ¿Por qué?

- **Diagnóstico del error:** Sin *feedforward* \(\omega_e \psi_f\), el integrador del PI de corriente \(I_q\) debe cargar por sí solo los \(125{,}7\text{ V}\) de FCEM mientras acelera. Eso introduce un retardo dinámico enorme y un error de seguimiento transitorio en \(I_q\), degradando la respuesta de par.

---

### Ejercicios propuestos

#### Ejercicio 1 (Nivel 1 · Límite de tensión SVPWM)
Un PMSM (\(R_s = 0{,}25\ \Omega\), \(L_s = 1{,}8\text{ mH}\), \(\psi_f = 0{,}09\text{ Wb}\), \(p = 4\) pares de polos) se alimenta desde un inversor SVPWM con bus DC \(V_{\text{dc}} = 310\text{ V}\). Si opera con \(I_d = 0\) e \(I_q = 15\text{ A}\), calcula la tensión pico máxima por fase \(V_{\text{máx}}\) y la velocidad mecánica máxima \(n_{\text{máx}}\) (en rpm) antes de saturar el modulador.

<details>
<summary>Ver solución y comprobación</summary>

- **Tensión máxima SVPWM:**
  $$V_{\text{máx}} = \frac{310}{\sqrt{3}} = 178{,}98\text{ V}$$
- **Ecuación cuadrática en \(\omega_e\) (\(v_d^2 + v_q^2 = V_{\text{máx}}^2\)):**
  $$(-\omega_e L_s I_q)^2 + (R_s I_q + \omega_e \psi_f)^2 = V_{\text{máx}}^2$$
  Con \(L_s I_q = 0{,}027\text{ Wb}\), \(R_s I_q = 3{,}75\text{ V}\) y \(\psi_f = 0{,}09\text{ Wb}\):
  $$(0{,}027^2 + 0{,}09^2)\omega_e^2 + 2(3{,}75)(0{,}09)\omega_e + (3{,}75^2 - 178{,}98^2) = 0$$
  $$0{,}008829\,\omega_e^2 + 0{,}675\,\omega_e - 32\,019{,}8 = 0 \implies \omega_e = 1866{,}5\text{ rad/s}$$
- **Velocidad mecánica máxima:**
  $$n_{\text{máx}} = \frac{\omega_e / p}{2\pi} \cdot 60 = \frac{1866{,}5 / 4}{2\pi} \cdot 60 = 4456{,}0\text{ rpm}$$
- **Comprobación:** \(v_d = -1866{,}5 \cdot 0{,}027 = -50{,}40\text{ V}\), \(v_q = 3{,}75 + 1866{,}5 \cdot 0{,}09 = 171{,}74\text{ V}\); \(\sqrt{(-50{,}40)^2 + 171{,}74^2} = 178{,}98\text{ V} = V_{\text{máx}}\).

</details>

#### Ejercicio 2 (Nivel 2 · Deslizamiento en FOC indirecto de inducción)
Un motor de inducción trifásico controlado por IFOC tiene inductancia rotórica \(L_r = 0{,}12\text{ H}\) y resistencia rotórica \(R_r = 0{,}40\ \Omega\). Si las consignas de corriente son \(I_d^* = 8{,}0\text{ A}\) e \(I_q^* = 18{,}0\text{ A}\), calcula la constante de tiempo rotórica \(\tau_r\), la frecuencia angular de deslizamiento \(\omega_{\text{slip}}\) y la frecuencia de deslizamiento \(f_{\text{slip}}\) en Hz.

<details>
<summary>Ver solución y comprobación</summary>

- **Constante de tiempo rotórica:**
  $$\tau_r = \frac{L_r}{R_r} = \frac{0{,}12}{0{,}40} = 0{,}30\text{ s}$$
- **Frecuencia de deslizamiento:**
  $$\omega_{\text{slip}} = \frac{I_q^*}{\tau_r I_d^*} = \frac{18{,}0}{0{,}30 \cdot 8{,}0} = 7{,}50\text{ rad/s}$$
  $$f_{\text{slip}} = \frac{7{,}50}{2\pi} = 1{,}194\text{ Hz}$$
- **Comprobación:** Si \(R_r\) aumenta por calentamiento (\(+30\%\)), \(\tau_r\) disminuye y el estimador de \(\omega_{\text{slip}}\) necesita compensación térmica para no perder la orientación al campo.

</details>

#### Ejercicio 3 (Nivel 3 · Sintonización del lazo de velocidad)
Un accionamiento con \(J = 0{,}010\text{ kg}\cdot\text{m}^2\) y constante de par \(K_t = 0{,}80\text{ N}\cdot\text{m/A}\) tiene un lazo interno de corriente sintonizado a \(500\text{ Hz}\). Se desea un ancho de banda para el lazo externo de velocidad de \(f_v = 50\text{ Hz}\) (\(10\times\) menor). Calcula la ganancia proporcional \(K_{p,\text{vel}}\) requerida.

<details>
<summary>Ver solución y comprobación</summary>

- **Ancho de banda en \(\text{rad/s}\):** \(\omega_v = 2\pi \cdot 50 = 314{,}16\text{ rad/s}\).
- **Ganancia proporcional:**
  $$K_{p,\text{vel}} = \frac{J \omega_v}{K_t} = \frac{0{,}010 \cdot 314{,}16}{0{,}80} = 3{,}927\text{ A/(rad/s)}$$
- **Comprobación:** Ante un error instantáneo de velocidad de \(1\text{ rad/s}\), el lazo comanda \(I_q^* = 3{,}927\text{ A}\), produciendo un par \(T_e = 0{,}80 \cdot 3{,}927 = 3{,}14\text{ N}\cdot\text{m}\) y una aceleración \(\alpha = 3{,}14/0{,}010 = 314{,}16\text{ rad/s}^2 = \omega_v \cdot (1\text{ rad/s})\).

</details>

---

### Resumen de fórmulas

| Concepto | Ecuación | Unidades SI |
|---|---|---|
| Ganancias PI corriente (IMC) | \(K_p = L_s \omega_{\text{bw}},\quad K_i = R_s \omega_{\text{bw}}\) | \(\text{V/A},\ \text{V/(A}\cdot\text{s)}\) |
| Límite tensión SVPWM | \(V_{\text{máx}} = V_{\text{dc}} / \sqrt{3}\) | \(\text{V}_{\text{pico, fase}}\) |
| Deslizamiento IFOC | \(\omega_{\text{slip}} = \dfrac{I_q^*}{\tau_r I_d^*},\quad \tau_r = L_r/R_r\) | \(\text{rad/s},\ \text{s}\) |
| Ganancia P velocidad | \(K_{p,\text{vel}} = \dfrac{J \omega_v}{K_t}\) | \(\text{A/(rad/s)}\) |

### Bibliografía
- Krause, P. C., Wasynczuk, O., & Sudhoff, S. D. *Analysis of Electric Machinery and Drive Systems* (3.ª ed.), Cap. 12.
- Bose, B. K. *Modern Power Electronics and AC Drives*, Cap. 8: Vector Control of Induction Motor Drives.

#### Puente al siguiente módulo
Todo el control FOC depende de conocer con precisión el ángulo \(\theta_e\) del rotor. En el [Módulo 6: Sensores de posición (Encoders, Resolvers) y control Sensorless](/curso/accionamientos-electricos/6) estudiaremos cómo medir \(\theta_e\) y \(\omega_m\) con sensores físicos o estimarlos sin ellos.
