# Módulo 6: Sensores de posición (Encoders, Resolvers) y control Sensorless

**Objetivo:** Calcular la resolución angular y la frecuencia de conteo en encoders en cuadratura A/B/Z (decodificación \(\times 4\)), comparar los métodos M y T de estimación de velocidad, decodificar señales de un Resolver y determinar la velocidad mínima de operación de un observador Sensorless basado en fuerza contra-FEM.

#### Problema de apertura
Un servomotor con encoder incremental de \(2500\text{ PPR}\) funciona con suavidad a \(1800\text{ rpm}\) usando un contador simple de pulsos cada \(1\text{ ms}\) (método M). Sin embargo, al bajar a \(30\text{ rpm}\), el lazo de velocidad empieza a vibrar con saltos del \(\pm 20\%\) en la lectura. ¿Por qué colapsa el método M a bajas velocidades y cómo lo resuelve el método T o un Resolver?

---

### Marco teórico

#### 1. Encoders incrementales en cuadratura (A/B/Z)
Un encoder incremental genera dos trenes de onda cuadrada \(A\) y \(B\) desfasados \(90^\circ\) eléctricos (permitiendo detectar sentido de giro) y un pulso índice \(Z\) por revolución. Al detectar los flancos de subida y bajada de ambos canales (**decodificación en cuadratura \(\times 4\)**):

$$\text{CPR} = 4 \cdot \text{PPR}, \qquad \Delta\theta = \frac{360^\circ}{\text{CPR}}, \qquad f_{\text{cuentas}} = \frac{n_{\text{rpm}}}{60} \cdot \text{CPR}$$

#### 2. Estimación de velocidad: Método M vs. Método T
- **Método M (conteo de pulsos en ventana fija \(T_s\)):** Se cuentan \(N\) flancos durante \(T_s\):
  $$\omega_m = \frac{2\pi N}{\text{CPR} \cdot T_s}, \qquad \text{Error relativo máx.} = \pm \frac{1}{N} \times 100\%$$
  Excelente a **alta velocidad** (\(N\) grande), pero pésimo a baja velocidad (\(N\) pequeño).
- **Método T (medición de período entre flancos con reloj \(f_{\text{clk}}\)):** Se cuentan \(N_{\text{clk}}\) ciclos de un reloj rápido (ej. \(10\text{ MHz}\)) entre dos flancos consecutivos del encoder:
  $$N_{\text{clk}} = \frac{f_{\text{clk}}}{f_{\text{cuentas}}}, \qquad \text{Error relativo máx.} = \pm \frac{1}{N_{\text{clk}}} \times 100\%$$
  Excelente a **baja velocidad** (\(N_{\text{clk}}\) muy grande). Los drives modernos combinan ambos (**método M/T**).

#### 3. Resolvers y control Sensorless por FCEM
- **Resolver:** Transformador rotativo robusto a vibraciones y altas temperaturas (\(>125^\circ\text{C}\)). Excitado con una portadora de alta frecuencia (\(5\text{–}10\text{ kHz}\)), sus dos devanados secundarios entregan envolventes proporcionales a \(\sin\theta_m\) y \(\cos\theta_m\):
  $$\theta_m = \operatorname{atan2}(V_{\text{sin}}, V_{\text{cos}})$$
- **Sensorless por observador de FCEM:** A partir del modelo \(v_{\alpha\beta} = R_s i_{\alpha\beta} + L_s \frac{\mathrm{d}i_{\alpha\beta}}{\mathrm{d}t} + e_{\alpha\beta}\), se estima la FCEM \(e_{\alpha\beta}\) y se extrae \(\hat{\theta}_e\) con un PLL. Su límite físico ocurre a **baja velocidad**, donde la FCEM (\(E = \omega_e \psi_f\)) cae por debajo del ruido de medición y del error de tiempo muerto del inversor:
  $$\omega_{e,\text{mín}} = \frac{E_{\text{mín}}}{\psi_f}$$

---

### Ejemplo resuelto

Un encoder incremental de \(2500\text{ PPR}\) con decodificación en cuadratura \(\times 4\) está montado en un eje que gira a \(n = 1800\text{ rpm}\). El controlador muestrea la velocidad por **método M** cada \(T_s = 1{,}0\text{ ms}\). Calcula:
a) Las cuentas por revolución (\(\text{CPR}\)) y la resolución angular \(\Delta\theta\).  
b) La frecuencia de cuentas \(f_{\text{cuentas}}\) y el error porcentual máximo de cuantización a \(1800\text{ rpm}\).

**Solución paso a paso:**

1. **Cuentas por revolución y resolución:**
   $$\text{CPR} = 4 \cdot 2500 = 10\,000\text{ cuentas/rev}$$
   $$\Delta\theta = \frac{360^\circ}{10\,000} = 0{,}036^\circ/\text{cuenta}$$

2. **Frecuencia de cuentas y error del método M:**
   $$f_{\text{cuentas}} = \frac{1800}{60} \cdot 10\,000 = 30 \cdot 10\,000 = 300\,000\text{ Hz} = 300\text{ kHz}$$
   $$N = f_{\text{cuentas}} \cdot T_s = 300\,000 \cdot 1{,}0 \times 10^{-3} = 300\text{ cuentas}$$
   $$\text{Error máx.} = \pm \frac{1}{300} \times 100\% = \pm 0{,}33\% \quad (\pm 6{,}0\text{ rpm})$$

3. **Comprobación:** \(300\text{ cuentas}\) en \(1\text{ ms}\) equivalen a \(300/10\,000 = 0{,}03\text{ rev/ms} = 30\text{ rev/s} = 1800\text{ rpm}\).

---

### Práctica guiada (predice antes de desplegar)

Si queremos realizar posicionamiento de precisión a velocidad cero (\(0\text{ rpm}\)) sosteniendo una carga suspendida, ¿podemos usar un observador **Sensorless basado únicamente en FCEM**?

<details>
<summary>Comprobar predicción</summary>

**No.** A velocidad cero (\(\omega_e = 0\)), la fuerza contra-FEM inducida por los imanes es exactamente **cero** (\(e = \omega_e \psi_f = 0\)), por lo que el observador pierde la observabilidad del ángulo \(\theta_e\). Para velocidad cero en modo sensorless se requiere inyección de señales de alta frecuencia aprovechando la saliencia magnética (\(L_d \ne L_q\)), o bien un sensor físico (encoder/resolver).

</details>

---

### Detecta el error

En un sistema con encoder de \(2500\text{ PPR}\) en cuadratura \(\times 4\), un programador configura el temporizador del microcontrolador con \(\text{CPR} = 2500\) en lugar de \(10\,000\) para calcular \(\omega_m\). ¿Qué velocidad reportará el software cuando el motor gire realmente a \(1000\text{ rpm}\)?

- **Diagnóstico del error:** Al dividir las \(10\,000\) cuentas reales por vuelta entre \(2500\), el software calculará **cuatro veces** la velocidad real (\(4000\text{ rpm}\)). Además, si usa ese ángulo erróneo para la transformada de Park en un PMSM, el eje \(dq\) girará \(4\) veces más rápido que el rotor y el motor vibrará sin producir par útil.

---

### Ejercicios propuestos

#### Ejercicio 1 (Nivel 1 · Método M vs. Método T a baja velocidad)
El mismo encoder de \(10\,000\text{ CPR}\) gira ahora a baja velocidad: \(n = 30\text{ rpm}\). Calcula el error porcentual máximo si se mide con:
a) **Método M** (\(T_s = 1{,}0\text{ ms}\)).  
b) **Método T** con un reloj de temporizador de \(f_{\text{clk}} = 10\text{ MHz}\).

<details>
<summary>Ver solución y comprobación</summary>

- **Frecuencia de cuentas:** \(f_{\text{cuentas}} = \frac{30}{60} \cdot 10\,000 = 5000\text{ Hz}\).
- **a) Método M (\(T_s = 1\text{ ms}\)):**
  $$N = 5000 \cdot 10^{-3} = 5\text{ cuentas} \implies \text{Error}_{\text{M}} = \pm\frac{1}{5}\times 100\% = \pm 20{,}0\%$$
- **b) Método T (\(f_{\text{clk}} = 10\text{ MHz}\)):**
  $$N_{\text{clk}} = \frac{10 \times 10^6}{5000} = 2000\text{ ciclos} \implies \text{Error}_{\text{T}} = \pm\frac{1}{2000}\times 100\% = \pm 0{,}05\%$$
- **Comprobación:** El método T mejora la resolución en un factor de \(2000 / 5 = 400\times\) a \(30\text{ rpm}\).

</details>

#### Ejercicio 2 (Nivel 2 · Demodulación de un Resolver)
Tras demodular la portadora de un Resolver, las tensiones instantáneas de envolvente medidas en los secundarios son \(V_{\text{sin}} = +3{,}50\text{ V}\) y \(V_{\text{cos}} = -2{,}02\text{ V}\). Calcula el ángulo mecánico \(\theta_m\) en grados y verifica el cuadrante.

<details>
<summary>Ver solución y comprobación</summary>

- **Cálculo con \(\operatorname{atan2}(V_{\text{sin}}, V_{\text{cos}})\):**
  Como \(V_{\text{sin}} > 0\) y \(V_{\text{cos}} < 0\), el ángulo pertenece al **segundo cuadrante** (\(90^\circ\text{–}180^\circ\)):
  $$\theta_m = \operatorname{atan2}(3{,}50,\ -2{,}02) = 120{,}0^\circ$$
- **Comprobación:** \(\sin(120^\circ) = 0{,}8660\), \(\cos(120^\circ) = -0{,}5000\); la amplitud de la envolvente es \(V_{\text{env}} = \sqrt{3{,}50^2 + (-2{,}02)^2} = 4{,}04\text{ V}\), y \(4{,}04 \cdot \sin(120^\circ) = 3{,}50\text{ V}\), \(4{,}04 \cdot \cos(120^\circ) = -2{,}02\text{ V}\).

</details>

#### Ejercicio 3 (Nivel 3 · Velocidad mínima en control Sensorless)
Un motor PMSM con \(p = 4\) pares de polos y flujo \(\psi_f = 0{,}11\text{ Wb}\) opera en modo *sensorless* mediante un observador de fuerza contra-FEM. Si el observador requiere al menos \(E_{\text{mín}} = 2{,}0\text{ V}\) pico por fase para estimar \(\theta_e\) con fiabilidad por encima del ruido, calcula la velocidad mecánica mínima \(n_{\text{mín}}\) en rpm.

<details>
<summary>Ver solución y comprobación</summary>

- **Frecuencia eléctrica mínima:**
  $$\omega_{e,\text{mín}} = \frac{E_{\text{mín}}}{\psi_f} = \frac{2{,}0}{0{,}11} = 18{,}18\text{ rad/s}$$
- **Velocidad mecánica mínima:**
  $$\omega_{m,\text{mín}} = \frac{\omega_{e,\text{mín}}}{p} = \frac{18{,}18}{4} = 4{,}545\text{ rad/s}$$
  $$n_{\text{mín}} = \frac{4{,}545 \cdot 60}{2\pi} = 43{,}4\text{ rpm}$$
- **Comprobación:** A \(43{,}4\text{ rpm}\), \(f_e = \frac{43{,}4 \cdot 4}{60} = 2{,}89\text{ Hz}\) (\(\omega_e = 18{,}18\text{ rad/s}\)), generando \(E = 18{,}18 \cdot 0{,}11 = 2{,}00\text{ V}\).

</details>

---

### Resumen de fórmulas

| Concepto | Ecuación | Notas |
|---|---|---|
| Cuadratura \(\times 4\) | \(\text{CPR} = 4 \cdot \text{PPR},\quad \Delta\theta = 360^\circ/\text{CPR}\) | \(f_{\text{cuentas}} = (n/60)\cdot \text{CPR}\) |
| Error método M / T | \(\epsilon_M = \pm 1/N,\quad \epsilon_T = \pm 1/N_{\text{clk}}\) | M para alta vel.; T para baja |
| Resolver | \(\theta_m = \operatorname{atan2}(V_{\text{sin}}, V_{\text{cos}})\) | Inmune a polvo y vibración |
| Límite sensorless FCEM | \(\omega_{e,\text{mín}} = E_{\text{mín}}/\psi_f\) | No opera a velocidad cero |

### Bibliografía
- Leonhard, W. *Control of Electrical Drives* (3.ª ed.), Cap. 14.
- Bose, B. K. *Modern Power Electronics and AC Drives*, Cap. 8 (Sensorless Control).

#### Puente al siguiente módulo
Con los lazos de control y la realimentación resueltos, cerramos el curso en el [Módulo 7: Dimensionamiento, protecciones y puesta en marcha de un accionamiento](/curso/accionamientos-electricos/7), integrando la selección térmica RMS, el frenado resistivo y la protección contra sobretensiones \(dv/dt\).
