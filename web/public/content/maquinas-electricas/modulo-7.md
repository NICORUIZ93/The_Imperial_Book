# Módulo 7: Arranque, frenado y curvas par-velocidad de motores de inducción

**Objetivo:** Evaluar métodos de arranque a tensión reducida (estrella-triángulo y autotransformador), distinguir los modos de frenado (contracorriente, inyección DC y regenerativo), y seleccionar motores según las clases de diseño NEMA (A, B, C, D) y eficiencia IEC (IE2, IE3, IE4).

#### Problema de apertura
Una bomba centrífuga accionada por un motor de \(22\text{ kW}\), \(400\text{ V}\) dispara las protecciones de la subestación al arrancar en directo (DOL) porque absorbe \(6{,}5\,I_n = 273\text{ A}\). Si se instala un arrancador estrella-triángulo (\(Y/\Delta\)), ¿en cuánto se reducen la corriente de línea y el par de arranque, y cómo verificar si el par reducido alcanza para vencer la carga inicial?

---

### Marco teórico

#### 1. Métodos de arranque a tensión reducida
Al reducir la tensión aplicada por fase en un factor \(k \in (0, 1)\), la corriente del motor baja como \(k\) y el par electromagnético baja cuadráticamente (\(T \propto V^2\)):

| Método | Tensión por fase | Corriente de línea (\(I_{\text{línea}}\)) | Par de arranque (\(T_{\text{arr}}\)) |
|---|---|---|---|
| **Directo (DOL)** | \(V_n\) | \(I_{\text{DOL}}\) | \(T_{\text{DOL}}\) |
| **Estrella-Triángulo (\(Y/\Delta\))** | \(V_n / \sqrt{3}\) | \(\frac{1}{3} I_{\text{DOL}}\) | \(\frac{1}{3} T_{\text{DOL}}\) |
| **Autotransformador (tap \(k\))** | \(k V_n\) | \(k^2 I_{\text{DOL}}\) | \(k^2 T_{\text{DOL}}\) |

> **Requisito físico para \(Y/\Delta\):** El motor debe estar diseñado para operar en **triángulo (\(\Delta\))** a la tensión de línea nominal (por ejemplo, \(400\text{ V}\,\Delta / 690\text{ V}\,Y\)) y tener los \(6\) bornes accesibles.

#### 2. Modos de frenado en motores de inducción
1. **Frenado regenerativo (\(s < 0\), \(n > n_s\)):** Si una carga arrastra al rotor por encima de la velocidad síncrona, \(s\) se vuelve negativo, el par se invierte y el motor actúa como generador asíncrono devolviendo energía a la red.
2. **Frenado por contracorriente (*plugging*, \(s > 1\)):** Se permutan dos fases del estator en marcha; el campo gira en sentido opuesto (\(s = 2 - s_{\text{ant}} > 1\)). Produce un par frenante elevado pero disipa gran calor en el rotor (\(P_{\text{cu2}} > P_{\text{ag}}\)) y requiere desconectar al llegar a \(n = 0\).
3. **Frenado por inyección DC:** Se desconecta el estator de la red AC y se inyecta corriente continua en dos bornes. El campo estacionario induce corrientes en el rotor que disipan la energía cinética en calor hasta detener el eje sin riesgo de invertir el giro.

#### 3. Clases NEMA y eficiencia energética IEC
- **NEMA A / B:** Uso general (bombas, ventiladores, bandas); par de arranque normal (\(1{,}2\text{–}1{,}8\,T_n\)), deslizamiento nominal bajo (\(s < 5\%\)). La **Clase B** es el estándar industrial.
- **NEMA C:** Rotor de doble jaula; alto par de arranque (\(2{,}0\text{–}2{,}5\,T_n\)) con baja corriente de arranque (trituradoras, compresores cargados).
- **NEMA D:** Alta resistencia rotórica (\(R_2'\) grande); par de arranque muy alto (\(>2{,}75\,T_n\)) a costa de mayor deslizamiento nominal (\(5\text{–}13\%\)) y menor eficiencia (prensas, grúas).
- **Clases IEC 60034-30-1:** **IE2** (alta eficiencia), **IE3** (eficiencia *premium*, obligatoria en gran parte de la industria), **IE4** (súper *premium*). En operación continua (\(>4000\text{ h/año}\)), el ahorro energético supera rápidamente el sobreprecio inicial del motor.

---

### Ejemplo resuelto

Un motor de inducción de \(22\text{ kW}\), \(400\text{ V}\), \(50\text{ Hz}\) (\(400\text{ V}\,\Delta / 690\text{ V}\,Y\)) tiene corriente nominal \(I_n = 42\text{ A}\), corriente de arranque directo \(I_{\text{DOL}} = 6{,}5\,I_n\) y par de arranque directo \(T_{\text{DOL}} = 1{,}8\,T_n\). Se acopla a una carga cuyo par resistente inicial es \(T_{\text{carga}} = 0{,}45\,T_n\).
a) Calcula la corriente de arranque en línea si se arranca en estrella-triángulo (\(Y/\Delta\)).  
b) Verifica si el motor logra arrancar en estrella.

**Solución paso a paso:**

1. **Corriente de arranque directo (DOL) y en estrella (\(Y\)):**
   $$I_{\text{DOL}} = 6{,}5 \cdot 42\text{ A} = 273{,}0\text{ A}$$
   $$I_{Y} = \frac{I_{\text{DOL}}}{3} = \frac{273{,}0}{3} = 91{,}0\text{ A}$$

2. **Par de arranque en estrella y verificación:**
   $$T_{Y} = \frac{T_{\text{DOL}}}{3} = \frac{1{,}8\,T_n}{3} = 0{,}60\,T_n$$
   Como \(T_Y = 0{,}60\,T_n > T_{\text{carga}} = 0{,}45\,T_n\), existe un par acelerante neto positivo (\(0{,}15\,T_n\)) y **el motor sí logra arrancar** en estrella antes de conmutar a triángulo.

3. **Comprobación:** En estrella cada devanado recibe \(400/\sqrt{3} = 230{,}9\text{ V}\), reduciendo la corriente de fase en \(\sqrt{3}\); además en \(Y\), \(I_{\text{línea}} = I_{\text{fase}}\) (en \(\Delta\) era \(\sqrt{3}I_{\text{fase}}\)), por lo que el factor total de reducción de corriente de línea y par es \((\sqrt{3})^2 = 3\).

---

### Práctica guiada (predice antes de desplegar)

Si el par resistente de la carga del ejemplo anterior subiera a \(0{,}70\,T_n\) (por ejemplo, un molino cargado), ¿qué ocurriría al intentar arrancar en estrella-triángulo?

<details>
<summary>Comprobar predicción</summary>

El motor **no arrancaría** (\(T_Y = 0{,}60\,T_n < 0{,}70\,T_n\)). Quedaría bloqueado a velocidad cero consumiendo \(91\text{ A}\) en estrella hasta disparar el relé térmico o recibir un golpe de corriente severo al conmutar a triángulo. En ese caso se requiere un autotransformador (tap \(70\%\text{–}80\%\)), arrancador suave o variador de frecuencia.

</details>

---

### Detecta el error

Un técnico tiene un motor de placa \(230\text{ V}\,\Delta / 400\text{ V}\,Y\) y lo conecta a un arrancador estrella-triángulo en una red de \(400\text{ V}\) entre fases. ¿Qué sucede en el instante en que el temporizador conmuta de estrella a triángulo?

- **Diagnóstico del error:** A \(400\text{ V}\) de línea, el motor debe trabajar permanentemente en **estrella** (\(400\text{ V}/Y \implies 230\text{ V}\) por devanado). Al conmutar a triángulo sobre una red de \(400\text{ V}\), cada devanado diseñado para \(230\text{ V}\) recibe \(400\text{ V}\) (\(+73\%\) de sobretensión), saturando el núcleo y quemando los bobinados.

---

### Ejercicios propuestos

#### Ejercicio 1 (Nivel 1 · Arranque por autotransformador)
Un motor tiene corriente de arranque directo \(I_{\text{DOL}} = 280\text{ A}\) y par de arranque \(T_{\text{DOL}} = 210\text{ N}\cdot\text{m}\). Se arranca mediante un autotransformador ajustado en la toma del \(70\%\) (\(k = 0{,}70\)). Calcula la corriente absorbida de la línea \(I_{\text{línea}}\), la corriente en bornes del motor \(I_{\text{motor}}\) y el par de arranque \(T_{\text{arr}}\).

<details>
<summary>Ver solución y comprobación</summary>

- **Corriente en el motor:** \(I_{\text{motor}} = k\, I_{\text{DOL}} = 0{,}70 \cdot 280 = 196{,}0\text{ A}\).
- **Corriente en la línea (lado red):** \(I_{\text{línea}} = k^2 I_{\text{DOL}} = (0{,}70)^2 \cdot 280 = 137{,}2\text{ A}\).
- **Par de arranque:** \(T_{\text{arr}} = k^2 T_{\text{DOL}} = (0{,}70)^2 \cdot 210 = 102{,}9\text{ N}\cdot\text{m}\).
- **Comprobación:** Balance de potencia aparente ideal en el autotransformador: \(V_{\text{red}} I_{\text{línea}} = V_{\text{red}} (k^2 I_{\text{DOL}}) = (k V_{\text{red}})(k I_{\text{DOL}}) = V_{\text{motor}} I_{\text{motor}}\).

</details>

#### Ejercicio 2 (Nivel 2 · Frenado regenerativo en motor de inducción)
Un motor de inducción de \(4\) polos, \(50\text{ Hz}\) tiene un par nominal \(T_n = 95\text{ N}\cdot\text{m}\) a un deslizamiento \(s_n = 0{,}03\). Al descender una cinta transportadora inclinada, la carga arrastra al motor hasta \(n = 1545\text{ rpm}\). Calcula el deslizamiento \(s\) y estima la potencia mecánica frenante entregada por la cinta al eje (asumiendo simetría lineal par-deslizamiento cerca de \(n_s\)).

<details>
<summary>Ver solución y comprobación</summary>

- **Velocidad síncrona y deslizamiento:**
  $$n_s = \frac{120 \cdot 50}{4} = 1500\text{ rpm} \implies s = \frac{1500 - 1545}{1500} = -0{,}030$$
- **Par y potencia mecánica:**
  Como \(|s| = s_n = 0{,}030\), el par frenante es aproximadamente \(|T| \approx 95\text{ N}\cdot\text{m}\) (opuesto al giro).
  $$\omega_m = \frac{2\pi \cdot 1545}{60} = 161{,}79\text{ rad/s}$$
  $$P_{\text{mec}} = |T| \omega_m = 95 \cdot 161{,}79 = 15\,370\text{ W} \approx 15{,}37\text{ kW}$$
- **Comprobación:** El signo negativo de \(s\) confirma que el rotor gira más rápido que el campo estatórico (\(1545 > 1500\text{ rpm}\)), invirtiendo la potencia en el entrehierro hacia la red.

</details>

#### Ejercicio 3 (Nivel 3 · Retorno económico IE2 vs. IE3)
Una planta evalúa reemplazar un motor de \(30\text{ kW}\) clase IE2 (\(\eta_2 = 92{,}3\%\)) por un motor clase IE3 (\(\eta_3 = 93{,}6\%\)) operando a plena carga durante \(4000\text{ h/año}\) con una tarifa eléctrica de \(0{,}14\text{ USD/kWh}\). Calcula la reducción de potencia demandada \(\Delta P\) (en kW), la energía ahorrada anual \(\Delta E\) (en kWh/año) y el ahorro económico anual en USD.

<details>
<summary>Ver solución y comprobación</summary>

- **Potencia eléctrica de entrada en cada caso (\(P_{\text{ent}} = P_{\text{sal}} / \eta\)):**
  $$P_{\text{ent, IE2}} = \frac{30}{0{,}923} = 32{,}503\text{ kW}, \qquad P_{\text{ent, IE3}} = \frac{30}{0{,}936} = 32{,}051\text{ kW}$$
- **Reducción de potencia y ahorro anual:**
  $$\Delta P = 32{,}503 - 32{,}051 = 0{,}4514\text{ kW}$$
  $$\Delta E = 0{,}4514\text{ kW} \cdot 4000\text{ h/año} = 1805{,}7\text{ kWh/año}$$
  $$\text{Ahorro anual} = 1805{,}7 \cdot 0{,}14 = 252{,}80\text{ USD/año}$$
- **Comprobación:** Las pérdidas bajan de \(2{,}503\text{ kW}\) (IE2) a \(2{,}051\text{ kW}\) (IE3), reduciendo las pérdidas totales en un \(18{,}0\%\) con la misma potencia mecánica en el eje (\(30\text{ kW}\)).

</details>

---

### Resumen de fórmulas

| Concepto | Ecuación | Notas |
|---|---|---|
| Arranque \(Y/\Delta\) | \(I_Y = I_{\text{DOL}}/3,\quad T_Y = T_{\text{DOL}}/3\) | Requiere motor \(\Delta\) a \(V_{\text{línea}}\) |
| Arranque autotransformador | \(I_{\text{línea}} = k^2 I_{\text{DOL}},\quad T_{\text{arr}} = k^2 T_{\text{DOL}}\) | \(I_{\text{motor}} = k I_{\text{DOL}}\) |
| Deslizamiento en frenado | \(s < 0\) (regenerativo); \(s > 1\) (contracorriente) | Inyección DC detiene hasta \(n=0\) |
| Potencia eléctrica demandada | \(P_{\text{ent}} = P_{\text{sal}} / \eta\) | Base para análisis IE2/IE3/IE4 |

### Bibliografía
- Chapman, S. J. *Máquinas Eléctricas* (5.ª ed.), Cap. 6 (secciones 6.7–6.10).
- Fitzgerald, A. E., Kingsley, C., & Umans, S. D. *Electric Machinery* (7.ª ed.), Cap. 6.
- IEC 60034-30-1: *Efficiency classes of line operated AC motors (IE code)*.

#### Puente al siguiente módulo
Los motores de inducción giran siempre con deslizamiento (\(n < n_s\)). En el [Módulo 8: Máquina síncrona (generadores y motores de imán permanente PMSM)](/curso/maquinas-electricas/8) cerramos el curso estudiando las máquinas que giran exactamente a la velocidad síncrona, tanto en generación eléctrica como en servomotores de alto rendimiento.
