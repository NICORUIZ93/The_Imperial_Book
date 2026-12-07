# Módulo 3: Variadores de frecuencia (VFD): control escalar V/f constante

**Objetivo:** Parametrizar la curva escalar \(V/f\) de un variador de frecuencia para mantener el flujo constante hasta la frecuencia base, calcular el *boost* de tensión a baja frecuencia, aplicar compensación de deslizamiento y analizar la zona de debilitamiento de campo por encima de \(f_{\text{nom}}\).

#### Problema de apertura
Un motor de inducción de \(400\text{ V}\), \(50\text{ Hz}\) debe arrancar una cinta transportadora cargada a \(5\text{ Hz}\). Si el variador aplica exactamente \(V/f = 8\text{ V/Hz}\) (\(40\text{ V}\) a \(5\text{ Hz}\)), el motor apenas produce par porque gran parte de esos \(40\text{ V}\) se pierden en la resistencia estatórica \(R_s\). ¿Cómo se calcula el *boost* de tensión para recuperar el flujo nominal sin saturar el hierro?

---

### Marco teórico

#### 1. Principio de flujo constante (\(V/f = \text{cte}\))
En un motor de inducción, la FEM inducida en el estator es proporcional al producto de la frecuencia por el flujo en el entrehierro (\(E_1 \approx 4{,}44 f N_1 \phi\)). Despreciando la caída \(I_1 R_s\) a frecuencias medias/altas:

$$\phi \propto \frac{V_1}{f}$$

Para mantener el par máximo constante en todo el rango \([0, f_{\text{base}}]\), el VFD varía simultáneamente la tensión y la frecuencia manteniendo la pendiente \(k = V_{\text{nom}} / f_{\text{nom}}\) (por ejemplo, \(400\text{ V} / 50\text{ Hz} = 8{,}0\text{ V/Hz}\)).

#### 2. *Boost* de par a baja frecuencia y compensación de deslizamiento
- ***Boost* de tensión (\(V_{\text{boost}}\)):** A bajas frecuencias (\(< 10\text{ Hz}\)), la reactancia inductiva \(X_1 = 2\pi f L_1\) es pequeña y la caída resistiva \(I_1 R_s\) domina, reduciendo el flujo real. Se suma una tensión de arranque \(V_{\text{boost}} \approx \sqrt{3}\, I_{\text{nom}} R_s\) (en línea):
  $$V(f) = V_{\text{boost}} + \left(\frac{V_{\text{nom}} - V_{\text{boost}}}{f_{\text{nom}}}\right) f$$
- **Compensación de deslizamiento:** En lazo abierto, al aplicar par de carga el rotor frena respecto a \(n_s\) en \(\Delta n_{\text{slip}} = n_s - n_{\text{nom}}\). El VFD estima el par/corriente y suma \(\Delta f_{\text{slip}}\) a la frecuencia de salida para sostener la velocidad mecánica deseada.

#### 3. Región de debilitamiento de campo (\(f > f_{\text{nom}}\))
Por encima de la frecuencia base \(f_{\text{nom}}\), el inversor ya entrega la máxima tensión de red (\(V = V_{\text{nom}}\) fija). Al seguir subiendo \(f\):
- El flujo cae como \(\phi \propto f_{\text{nom}}/f\).
- El par disponible a potencia constante cae como \(T \propto f_{\text{nom}}/f\).
- El par máximo de vuelco cae cuadráticamente: \(T_{\text{máx}} \propto (f_{\text{nom}}/f)^2\).

---

### Ejemplo resuelto

Un motor de inducción de \(400\text{ V}\) (línea, \(Y\)), \(50\text{ Hz}\), \(4\) polos tiene \(I_{\text{nom}} = 11{,}0\text{ A}\) y \(R_s = 0{,}80\ \Omega\)/fase. Se parametriza un VFD en modo escalar \(V/f\) con *boost* lineal para compensar la caída \(I_{\text{nom}} R_s\) a \(0\text{ Hz}\). Calcula:
a) La relación \(V/f\) nominal sin *boost* y la tensión ideal a \(25\text{ Hz}\).  
b) El valor de \(V_{\text{boost}}\) (tensión de línea equivalente) y la tensión de salida a \(5\text{ Hz}\) con *boost* activado.

**Solución paso a paso:**

1. **Curva \(V/f\) ideal sin *boost*:**
   $$k = \frac{400\text{ V}}{50\text{ Hz}} = 8{,}0\text{ V/Hz} \implies V_{\text{ideal}}(25\text{ Hz}) = 8{,}0 \cdot 25 = 200{,}0\text{ V}$$

2. ***Boost* de tensión y salida a \(5\text{ Hz}\):**
   $$V_{\text{boost}} = \sqrt{3}\, I_{\text{nom}} R_s = \sqrt{3} \cdot 11{,}0 \cdot 0{,}80 = 15{,}24\text{ V}$$
   $$V(5\text{ Hz}) = 15{,}24 + \left(\frac{400 - 15{,}24}{50}\right) \cdot 5 = 15{,}24 + 38{,}48 = 53{,}72\text{ V}$$

3. **Comprobación:** Sin *boost* la salida a \(5\text{ Hz}\) sería \(40{,}0\text{ V}\), de los cuales \(15{,}24\text{ V}\) (\(38\%\)) se perderían en \(R_s\). Con el *boost*, se compensa la caída resistiva manteniendo la FEM de entrehierro en \(\approx 38{,}5\text{ V}\) (próxima al flujo nominal) y llegando exactamente a \(400\text{ V}\) en \(50\text{ Hz}\).

---

### Práctica guiada (predice antes de desplegar)

Si ajustamos un \(V_{\text{boost}}\) excesivamente alto (por ejemplo, \(50\text{ V}\)) en un motor que trabaja en vacío a \(2\text{ Hz}\) durante mucho tiempo, ¿qué dos problemas ocurren?

<details>
<summary>Comprobar predicción</summary>

1. **Saturación magnética y sobrecorriente:** A \(2\text{ Hz}\) sin carga, la corriente es baja pero \(50\text{ V}\) exceden por mucho la caída \(I_0 R_s\), saturando el núcleo y disparando la corriente magnetizante.
2. **Sobrecalentamiento:** A \(2\text{ Hz}\) el ventilador acoplado al eje apenas mueve aire, por lo que el exceso de corriente quema el bobinado rápidamente si no hay ventilación forzada.

</details>

---

### Detecta el error

Un operador configura la rampa de desaceleración de un VFD en \(0{,}2\text{ s}\) para detener un ventilador de gran inercia desde \(50\text{ Hz}\) hasta \(0\text{ Hz}\), y el variador se dispara con falla de **sobretensión en el bus DC (`OV` / `F0002`)**. ¿Por qué ocurre?

- **Diagnóstico del error:** Al bajar la frecuencia del estator más rápido de lo que la inercia del ventilador permite frenar al rotor, \(n > n_s\) (\(s < 0\)). El motor entra en **frenado regenerativo** y bombea la energía cinética hacia el bus DC del variador, elevando la tensión de los condensadores por encima del umbral de disparo (\(\approx 780\text{–}820\text{ V}\)). Se soluciona alargando la rampa o instalando una resistencia de frenado ([Módulo 7](/curso/accionamientos-electricos/7)).

---

### Ejercicios propuestos

#### Ejercicio 1 (Nivel 1 · Compensación de deslizamiento)
Un motor de \(4\) polos, \(50\text{ Hz}\) tiene velocidad nominal \(n_{\text{nom}} = 1440\text{ rpm}\) a par nominal. Si se desea que el eje gire exactamente a \(n_{\text{ref}} = 900\text{ rpm}\) bajo par nominal en un VFD escalar con compensación de deslizamiento, ¿qué frecuencia eléctrica \(f_{\text{VFD}}\) debe generar el variador?

<details>
<summary>Ver solución y comprobación</summary>

- **Frecuencia síncrona deseada:** \(f_{\text{sínc}} = \frac{900 \cdot 4}{120} = 30{,}0\text{ Hz}\).
- **Frecuencia de deslizamiento nominal:**
  $$n_s = 1500\text{ rpm} \implies \Delta n_{\text{slip}} = 1500 - 1440 = 60\text{ rpm} \implies \Delta f_{\text{slip}} = \frac{60 \cdot 4}{120} = 2{,}0\text{ Hz}$$
- **Frecuencia comandada al VFD:** \(f_{\text{VFD}} = 30{,}0 + 2{,}0 = 32{,}0\text{ Hz}\).
- **Comprobación:** A \(32{,}0\text{ Hz}\), \(n_s = 960\text{ rpm}\); restando el deslizamiento nominal (\(60\text{ rpm}\)), el eje gira a \(960 - 60 = 900\text{ rpm}\).

</details>

#### Ejercicio 2 (Nivel 2 · Debilitamiento de campo por encima de \(50\text{ Hz}\))
Un motor de \(15\text{ kW}\), \(400\text{ V}\), \(50\text{ Hz}\) (\(n_{\text{nom}} = 1455\text{ rpm}\)) se acelera con un VFD hasta \(75\text{ Hz}\) (tensión fija en \(400\text{ V}\)). Calcula: a) su par nominal \(T_{\text{nom}}\) a \(50\text{ Hz}\), b) el par máximo continuo disponible \(T_{75}\) a \(75\text{ Hz}\) (potencia constante), y c) en qué porcentaje cae su par máximo de vuelco \(T_{\text{máx}}\).

<details>
<summary>Ver solución y comprobación</summary>

- **a) Par nominal a \(50\text{ Hz}\):**
  $$\omega_{\text{nom}} = \frac{2\pi \cdot 1455}{60} = 152{,}37\text{ rad/s} \implies T_{\text{nom}} = \frac{15\,000}{152{,}37} = 98{,}45\text{ N}\cdot\text{m}$$
- **b) Par continuo disponible a \(75\text{ Hz}\) (\(P = 15\text{ kW}\) constante):**
  $$T_{75} = T_{\text{nom}} \cdot \frac{50}{75} = 98{,}45 \cdot 0{,}6667 = 65{,}63\text{ N}\cdot\text{m}$$
- **c) Caída del par máximo de vuelco (\(T_{\text{máx}} \propto (V/f)^2\)):**
  $$\frac{T_{\text{máx}, 75}}{T_{\text{máx}, 50}} = \left(\frac{50}{75}\right)^2 = 0{,}4444 \quad (\text{cae un } 55{,}6\%)$$
- **Comprobación:** A \(75\text{ Hz}\), \(n \approx 1455 \cdot 1{,}5 = 2182{,}5\text{ rpm}\) (\(\omega \approx 228{,}55\text{ rad/s}\)); \(P = T_{75}\omega = 65{,}63 \cdot 228{,}55 = 15\,000\text{ W}\).

</details>

#### Ejercicio 3 (Nivel 3 · Tiempo mínimo de rampa de aceleración)
Un accionamiento VFD tiene una inercia total reflejada \(J_{\text{tot}} = 0{,}12\text{ kg}\cdot\text{m}^2\) y mueve una carga de par constante \(T_L = 25\text{ N}\cdot\text{m}\). Si el variador limita el par motor máximo a \(T_{\text{lím}} = 70\text{ N}\cdot\text{m}\) (por límite de corriente al \(150\%\)), calcula el tiempo mínimo \(t_{\text{mín}}\) para acelerar de \(0\) a \(1500\text{ rpm}\) sin entrar en limitación de corriente.

<details>
<summary>Ver solución y comprobación</summary>

- **Par acelerante máximo disponible:**
  $$T_{\text{acel}} = T_{\text{lím}} - T_L = 70 - 25 = 45\text{ N}\cdot\text{m}$$
- **Aceleración angular máxima y tiempo mínimo:**
  $$\alpha_{\text{máx}} = \frac{T_{\text{acel}}}{J_{\text{tot}}} = \frac{45}{0{,}12} = 375{,}0\text{ rad/s}^2$$
  $$\omega_{\text{fin}} = \frac{2\pi \cdot 1500}{60} = 157{,}08\text{ rad/s} \implies t_{\text{mín}} = \frac{157{,}08}{375{,}0} = 0{,}419\text{ s}$$
- **Comprobación:** Si el usuario programa una rampa de \(0{,}3\text{ s}\) (\(< 0{,}419\text{ s}\)), el motor necesitaría \(T = 0{,}12(157{,}08/0{,}3) + 25 = 87{,}8\text{ N}\cdot\text{m} > 70\text{ N}\cdot\text{m}\) y dispararía sobrecorriente.

</details>

---

### Resumen de fórmulas

| Concepto | Ecuación | Notas |
|---|---|---|
| Curva \(V/f\) con *boost* | \(V(f) = V_{\text{boost}} + \dfrac{V_n - V_{\text{boost}}}{f_n} f\) | \(V_{\text{boost}} \approx \sqrt{3} I_n R_s\) |
| Zona de debilitamiento (\(f > f_n\)) | \(T \propto f_n/f,\quad T_{\text{máx}} \propto (f_n/f)^2\) | \(V = V_n\) constante |
| Rampa mínima | \(t_{\text{mín}} = \dfrac{J_{\text{tot}} \Delta\omega}{T_{\text{lím}} - T_L}\) | Evita disparo por sobrecorriente |

### Bibliografía
- Bose, B. K. *Modern Power Electronics and AC Drives*, Cap. 6: Scalar Control of Induction Motor.
- Mohan, N. *Electric Machines and Drives: A First Course*, Cap. 9.

#### Puente al siguiente módulo
El control escalar \(V/f\) regula bien en estado estacionario, pero no controla el par instantáneo durante transitorios rápidos. Para lograr respuesta dinámica equivalente a un motor DC, en el [Módulo 4: Transformadas de Clarke (αβ) y Park (dq0) para motores AC](/curso/accionamientos-electricos/4) transformaremos las corrientes trifásicas en dos componentes continuas ortogonales.
