# Módulo 7: Dimensionamiento, protecciones y puesta en marcha de un accionamiento

**Objetivo:** Seleccionar la potencia continua del motor mediante el cálculo de par y corriente térmica equivalente (\(T_{\text{rms}}, I_{\text{rms}}\)), dimensionar la resistencia de frenado dinámico (\(R_{\text{br}}\) y potencia media), y prevenir sobretensiones por ondas reflejadas (\(dv/dt\)) en cables largos durante la puesta en marcha.

#### Problema de apertura
Un eje robótico ejecuta ciclos repetitivos de \(10\text{ s}\): acelera \(2\text{ s}\) a \(35\text{ N}\cdot\text{m}\), avanza \(5\text{ s}\) a \(15\text{ N}\cdot\text{m}\), frena \(1\text{ s}\) a \(-25\text{ N}\cdot\text{m}\) y reposa \(2\text{ s}\). ¿Por qué un motor de \(22\text{ N}\cdot\text{m}\) nominales soporta ese pico de \(35\text{ N}\cdot\text{m}\) sin quemarse, qué resistencia de frenado evita que el bus DC supere \(750\text{ V}\), y cuándo exige el cableado un filtro \(dv/dt\)?

---

### Marco teórico

#### 1. Selección térmica por par RMS (\(T_{\text{rms}}\))
Las pérdidas en el cobre del motor escalan con el cuadrado de la corriente (\(P_{\text{cu}} \propto I^2 \propto T^2\)). Para un ciclo de trabajo periódico de duración \(T_{\text{ciclo}}\) compuesto por \(k\) intervalos de duración \(t_i\) y par constante \(T_i\):

$$T_{\text{rms}} = \sqrt{\frac{\sum_{i=1}^{k} T_i^2 \, t_i}{T_{\text{ciclo}}}}, \qquad I_{\text{rms}} = \frac{T_{\text{rms}}}{K_t}$$

El motor elegido debe cumplir **\(T_{\text{nom, continuo}} \ge T_{\text{rms}}\)** (para límite térmico) y **\(T_{\text{pico, máx}} \ge \operatorname{máx}|T_i|\)** (para evitar desmagnetización o saturación del inversor).

#### 2. Dimensionamiento de la resistencia de frenado (\(R_{\text{br}}\))
Durante el frenado regenerativo, la energía cinética devuelta carga los condensadores del bus DC. Cuando la tensión alcanza el umbral de encendido del *chopper* de frenado (\(V_{\text{on}}\), típico \(750\text{–}780\text{ V}\) en redes de \(400\text{ V}\)), un IGBT conmuta la resistencia externa \(R_{\text{br}}\):

$$R_{\text{br, máx}} = \frac{V_{\text{on}}^2}{P_{\text{pico, freno}}}, \qquad R_{\text{br, mín}} = \frac{V_{\text{on}}}{I_{\text{chopper, máx}}}$$

La resistencia elegida debe estar en \([R_{\text{br, mín}},\ R_{\text{br, máx}}]\) y su potencia nominal continua debe superar la potencia media disipada en el ciclo (\(P_{\text{med}} = E_{\text{freno}} / T_{\text{ciclo}}\)).

#### 3. Ondas reflejadas (\(dv/dt\)) y puesta en marcha
Los pulsos PWM con tiempos de subida muy rápidos (\(t_r \approx 50\text{–}200\text{ ns}\)) viajan por el cable apantallado a velocidad \(v_p \approx 150\text{ m}/\mu\text{s}\) (\(1{,}5 \times 10^8\text{ m/s}\)). Si la longitud del cable supera la **longitud crítica**:

$$l_{\text{crít}} = \frac{v_p \, t_r}{2}$$

se produce reflexión total en la impedancia alta del motor, duplicando la tensión de pico en bornes (\(\approx 2\, V_{\text{dc}}\)) y perforando el aislamiento del estator. En cables largos se instalan **filtros \(dv/dt\)** o inductancias de salida.

---

### Ejemplo resuelto

Un accionamiento ejecuta un ciclo periódico de \(T_{\text{ciclo}} = 10\text{ s}\):
1. Aceleración: \(t_1 = 2\text{ s}\) con \(T_1 = 35\text{ N}\cdot\text{m}\).
2. Marcha constante: \(t_2 = 5\text{ s}\) con \(T_2 = 15\text{ N}\cdot\text{m}\).
3. Frenado desde \(n = 1500\text{ rpm}\) (\(157{,}08\text{ rad/s}\)): \(t_3 = 1\text{ s}\) con \(T_3 = -25\text{ N}\cdot\text{m}\).
4. Pausa: \(t_4 = 2\text{ s}\) con \(T_4 = 0\text{ N}\cdot\text{m}\).

Calcula: a) el par térmico equivalente \(T_{\text{rms}}\), y b) la resistencia máxima de frenado \(R_{\text{br, máx}}\) si el *chopper* activa a \(V_{\text{on}} = 750\text{ V}\).

**Solución paso a paso:**

1. **Par térmico equivalente (\(T_{\text{rms}}\)):**
   $$T_{\text{rms}} = \sqrt{\frac{2 \cdot 35^2 + 5 \cdot 15^2 + 1 \cdot (-25)^2 + 2 \cdot 0^2}{10}} = \sqrt{\frac{2450 + 1125 + 625}{10}} = \sqrt{420} = 20{,}49\text{ N}\cdot\text{m}$$
   Un motor con \(T_{\text{nom}} = 22\text{ N}\cdot\text{m}\) cumple holgadamente el límite térmico (\(22 > 20{,}49\)), siempre que su par pico supere \(35\text{ N}\cdot\text{m}\).

2. **Resistencia máxima de frenado (\(R_{\text{br, máx}}\)):**
   La potencia mecánica pico al inicio del frenado es:
   $$P_{\text{pico, freno}} = |T_3| \omega_{\text{ini}} = 25 \cdot 157{,}08 = 3927\text{ W}$$
   $$R_{\text{br, máx}} = \frac{V_{\text{on}}^2}{P_{\text{pico, freno}}} = \frac{750^2}{3927} = 143{,}2\ \Omega$$

3. **Comprobación:** Eligiendo un valor comercial de \(R_{\text{br}} = 100\ \Omega\) (\(< 143{,}2\ \Omega\)), la capacidad de absorción instantánea es \(750^2 / 100 = 5625\text{ W} > 3927\text{ W}\), garantizando que el bus DC no siga subiendo.

---

### Práctica guiada (predice antes de desplegar)

Si durante la puesta en marcha de un servomotor verificas el giro correcto en vacío, pero al acoplar la carga pesada el lazo de velocidad vibra con un zumbido agudo de alta frecuencia, ¿qué ajuste de sintonización suele eliminar esa vibración?

<details>
<summary>Comprobar predicción</summary>

**Reducir la ganancia proporcional del lazo de velocidad (\(K_{p,\text{vel}}\))** o añadir un filtro pasa-bajos / *notch* a la salida del par de referencia. Una ganancia proporcional excesiva excita la frecuencia de resonancia mecánica del acoplamiento eje–carga.

</details>

---

### Detecta el error

Para disipar más rápido la energía de frenado en un VFD cuyo *chopper* interno soporta máximo \(20\text{ A}\) a \(V_{\text{on}} = 750\text{ V}\), un técnico instala una resistencia de \(R_{\text{br}} = 15\ \Omega\) (muy por debajo de \(R_{\text{br, máx}}\)). ¿Qué ocurre al frenar?

- **Diagnóstico del error:** Al encenderse el *chopper*, la corriente instantánea será \(I = 750 / 15 = 50\text{ A} > 20\text{ A}\), **destruyendo el IGBT de frenado** del variador. Toda resistencia debe respetar también el límite inferior \(R_{\text{br, mín}} = V_{\text{on}} / I_{\text{chopper, máx}} = 750 / 20 = 37{,}5\ \Omega\).

---

### Ejercicios propuestos

#### Ejercicio 1 (Nivel 1 · Corriente RMS del motor)
El ciclo del ejemplo resuelto (\(T_{\text{rms}} = 20{,}49\text{ N}\cdot\text{m}\)) se ejecuta con un servomotor de constante de par \(K_t = 1{,}25\text{ N}\cdot\text{m/A}\). Calcula la corriente térmica equivalente \(I_{\text{rms}}\) y la corriente pico requerida en aceleración (\(I_{\text{pico}}\)).

<details>
<summary>Ver solución y comprobación</summary>

- **Corriente RMS:** \(I_{\text{rms}} = \frac{T_{\text{rms}}}{K_t} = \frac{20{,}49}{1{,}25} = 16{,}40\text{ A}\).
- **Corriente pico (\(T_1 = 35\text{ N}\cdot\text{m}\)):** \(I_{\text{pico}} = \frac{35}{1{,}25} = 28{,}0\text{ A}\).
- **Comprobación:** \(I_{\text{rms}} < I_{\text{pico}}\) y el variador debe dimensionarse para \(I_{\text{nom, VFD}} \ge 16{,}40\text{ A}\) e \(I_{\text{pico, VFD}} \ge 28{,}0\text{ A}\).

</details>

#### Ejercicio 2 (Nivel 2 · Potencia media en resistencia de frenado)
En un variador con bus DC nominal de \(680\text{ V}\), el *chopper* se activa a \(V_{\text{on}} = 760\text{ V}\) conectado a una resistencia \(R_{\text{br}} = 47\ \Omega\). Si el ciclo de trabajo efectivo del *chopper* durante la operación continua es del \(15\%\) (\(D = 0{,}15\)), calcula la corriente pico del *chopper* \(I_{\text{chop}}\) y la potencia media térmica \(P_{\text{med}}\) que debe soportar la resistencia.

<details>
<summary>Ver solución y comprobación</summary>

- **Corriente y potencia instantánea del *chopper*:**
  $$I_{\text{chop}} = \frac{760}{47} = 16{,}17\text{ A}$$
  $$P_{\text{inst}} = \frac{760^2}{47} = 12\,289\text{ W}$$
- **Potencia media continua:**
  $$P_{\text{med}} = D \cdot P_{\text{inst}} = 0{,}15 \cdot 12\,289 = 1843{,}4\text{ W} \approx 1{,}84\text{ kW}$$
- **Comprobación:** \(I_{\text{chop}}^2 R_{\text{br}} \cdot D = (16{,}17)^2 \cdot 47 \cdot 0{,}15 = 1843{,}4\text{ W}\).

</details>

#### Ejercicio 3 (Nivel 3 · Longitud crítica de cable y filtro \(dv/dt\))
Un inversor con bus DC de \(V_{\text{dc}} = 540\text{ V}\) conmuta con un tiempo de subida \(t_r = 150\text{ ns}\) alimentando un motor a través de un cable apantallado con velocidad de propagación \(v_p = 150\text{ m}/\mu\text{s}\) (\(1{,}5 \times 10^8\text{ m/s}\)). Calcula la tasa de cambio \(dv/dt\) (en \(\text{kV}/\mu\text{s}\)) y la longitud crítica \(l_{\text{crít}}\) a partir de la cual aparecen sobretensiones por onda reflejada de hasta \(2\,V_{\text{dc}}\).

<details>
<summary>Ver solución y comprobación</summary>

- **Tasa \(dv/dt\):**
  $$\frac{\mathrm{d}v}{\mathrm{d}t} = \frac{540\text{ V}}{150 \times 10^{-9}\text{ s}} = 3{,}6 \times 10^9\text{ V/s} = 3{,}6\text{ kV/}\mu\text{s}$$
- **Longitud crítica de cable:**
  $$l_{\text{crít}} = \frac{v_p \, t_r}{2} = \frac{(1{,}5 \times 10^8\text{ m/s})(150 \times 10^{-9}\text{ s})}{2} = 11{,}25\text{ m}$$
- **Comprobación:** Si el motor está a \(35\text{ m}\) (\(> 11{,}25\text{ m}\)), el pulso tarda \(233\text{ ns}\) en ir y volver \(467\text{ ns} > t_r\), alcanzando picos cercanos a \(2 \cdot 540 = 1080\text{ V}\) en bornes del motor; se requiere instalar un filtro \(dv/dt\) a la salida del VFD.

</details>

---

### Resumen de fórmulas

| Concepto | Ecuación | Notas |
|---|---|---|
| Par térmico equivalente | \(T_{\text{rms}} = \sqrt{\dfrac{\sum T_i^2 t_i}{T_{\text{ciclo}}}}\) | Comparar con \(T_{\text{nom}}\) del motor |
| Límites de \(R_{\text{br}}\) | \(\dfrac{V_{\text{on}}}{I_{\text{chop, máx}}} \le R_{\text{br}} \le \dfrac{V_{\text{on}}^2}{P_{\text{pico, freno}}}\) | Potencia continua \(\ge P_{\text{med}}\) |
| Longitud crítica \(dv/dt\) | \(l_{\text{crít}} = \dfrac{v_p t_r}{2}\) | Típico \(10\text{–}25\text{ m}\) en PWM rápido |

### Bibliografía
- Mohan, N. *Electric Machines and Drives: A First Course*, Cap. 11.
- Leonhard, W. *Control of Electrical Drives* (3.ª ed.), Cap. 15.
- IEC 60034-18-41: *Partial discharge free electrical insulation systems (Type I) used in rotating electrical machines fed from voltage converters*.

#### Cierre del curso
Has completado el recorrido completo de **Accionamientos Eléctricos**, desde la mecánica de cargas y motores paso a paso hasta el control vectorial FOC, realimentación por encoder/sensorless y dimensionamiento industrial.
