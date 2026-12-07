# Módulo 2: Transformador monofásico ideal y real (circuito equivalente)

**Objetivo:** Deducir y parametrizar el circuito equivalente del transformador monofásico a partir de los ensayos de vacío y cortocircuito, y calcular su regulación de tensión y eficiencia bajo cualquier factor de potencia.

![Circuito equivalente del transformador](/content/figures/circuitos/maquinas-electricas-m2-trafo.svg)

#### Problema de apertura
Al conectar un transformador de \(25\text{ kVA}\), \(2400/240\text{ V}\) a una carga nominal inductiva con \(\text{fp} = 0{,}85\), la tensión en el secundario cae por debajo de \(240\text{ V}\) si el primario se mantiene fijo en \(2400\text{ V}\). ¿Cuánta tensión adicional debe haber en el primario para sostener \(240\text{ V}\) en bornes de la carga y qué ensayo de laboratorio permite predecir esa caída sin conectar carga real?

---

### Marco teórico

#### 1. Transformador ideal y relación de transformación
Un transformador ideal tiene permeabilidad infinita (\(\mathcal{R}=0\)), resistencia de devanados nula y flujo de dispersión nulo. Si el primario tiene \(N_1\) espiras y el secundario \(N_2\):

$$a = \frac{N_1}{N_2} = \frac{V_1}{V_2} = \frac{I_2}{I_1}$$

Cualquier impedancia \(Z_2\) conectada al secundario se refleja al primario multiplicada por \(a^2\):

$$Z_2' = a^2 Z_2$$

#### 2. Circuito equivalente real referido al primario
Un transformador real incluye:
- Resistencias de los devanados (\(R_1, R_2\)) y reactancias de flujo de dispersión (\(X_1, X_2\)).
- Rama de magnetización en paralelo: resistencia de pérdidas en el núcleo \(R_c\) y reactancia de magnetización \(X_m\).

Refiriendo el secundario al primario (\(R_2' = a^2 R_2\), \(X_2' = a^2 X_2\), \(I_2' = I_2/a\), \(V_2' = a V_2\)) y agrupando las impedancias serie (\(R_{\text{eq}} = R_1 + R_2'\), \(X_{\text{eq}} = X_1 + X_2'\)), se obtiene el **circuito equivalente aproximado** (rama de excitación en bornes de entrada):

```mermaid
flowchart LR
    V1(("V1")) --> NODE["Rama excitación: Rc // jXm"]
    NODE --> REQ["R_eq + j X_eq"]
    REQ --> V2P(("V2' = a*V2"))
```

#### 3. Ensayos de vacío y cortocircuito
- **Ensayo de vacío (circuito abierto):** Se aplica tensión nominal en un lado (habitualmente BT por seguridad) con el otro abierto. La corriente es pequeña (\(I_0 \approx 1\text{–}5\%\, I_n\)), por lo que la caída en \(R_1 + jX_1\) es despreciable y la potencia medida \(P_0\) corresponde a las pérdidas en el núcleo \(P_{\text{fe}}\):
  $$R_c = \frac{V_0^2}{P_0}, \qquad I_c = \frac{P_0}{V_0}, \qquad I_m = \sqrt{I_0^2 - I_c^2}, \qquad X_m = \frac{V_0}{I_m}$$
  Si se midió en el lado de baja tensión (BT), se multiplica por \(a^2\) para referir a alta tensión (AT).
- **Ensayo de cortocircuito:** Se cortocircuita un devanado (habitualmente BT) y se aplica una tensión reducida \(V_{\text{cc}}\) en AT hasta alcanzar la corriente nominal \(I_{\text{cc}} = I_{n1}\). Como \(V_{\text{cc}} \ll V_n\), la corriente por la rama de excitación es despreciable y \(P_{\text{cc}}\) mide las pérdidas en el cobre a corriente nominal (\(P_{\text{cu},n}\)):
  $$Z_{\text{eq}} = \frac{V_{\text{cc}}}{I_{\text{cc}}}, \qquad R_{\text{eq}} = \frac{P_{\text{cc}}}{I_{\text{cc}}^2}, \qquad X_{\text{eq}} = \sqrt{Z_{\text{eq}}^2 - R_{\text{eq}}^2}$$

#### 4. Regulación de tensión y eficiencia
Con \(V_2'\) como fasor de referencia (\(V_2'\angle 0^\circ\)) e \(I_2' = I_2'\angle \mp\theta\) (\(-\) inductiva, \(+\) capacitiva):

$$\mathbf{V}_1 = V_2' + \mathbf{I}_2' (R_{\text{eq}} + jX_{\text{eq}})$$

La **regulación de tensión (\(\text{VR}\))** mide la variación porcentual de tensión entre vacío y plena carga:

$$\text{VR}(\%) = \frac{|\mathbf{V}_1| - V_{2}'}{V_{2}'} \times 100\%$$

La **eficiencia (\(\eta\))** a un índice de carga \(c = S / S_n\) con factor de potencia \(\cos\theta\) es:

$$\eta = \frac{c S_n \cos\theta}{c S_n \cos\theta + P_0 + c^2 P_{\text{cc},n}} \times 100\%$$

La eficiencia máxima ocurre cuando las pérdidas fijas igualan a las variables (\(P_0 = c_{\text{ópt}}^2 P_{\text{cc},n}\)), es decir, \(c_{\text{ópt}} = \sqrt{P_0 / P_{\text{cc},n}}\).

---

### Ejemplo resuelto

Un transformador monofásico de \(25\text{ kVA}\), \(2400/240\text{ V}\), \(60\text{ Hz}\) arroja los siguientes datos de ensayo:
- **Vacío (medido en BT a \(240\text{ V}\)):** \(V_0 = 240\text{ V}\), \(I_0 = 2{,}1\text{ A}\), \(P_0 = 180\text{ W}\).
- **Cortocircuito (medido en AT):** \(V_{\text{cc}} = 96\text{ V}\), \(I_{\text{cc}} = 10{,}417\text{ A}\) (\(I_{n1}\)), \(P_{\text{cc}} = 360\text{ W}\).

Calcula: a) el circuito equivalente referido al primario (AT), b) la regulación de tensión a plena carga con \(\text{fp} = 0{,}85\) en atraso, y c) la eficiencia en ese punto.

**Solución paso a paso:**

1. **Relación de transformación e impedancias serie en AT:**
   $$a = \frac{2400}{240} = 10, \qquad I_{n1} = \frac{25\,000}{2400} = 10{,}417\text{ A}$$
   $$Z_{\text{eq}} = \frac{96}{10{,}417} = 9{,}216\ \Omega, \qquad R_{\text{eq}} = \frac{360}{10{,}417^2} = 3{,}318\ \Omega$$
   $$X_{\text{eq}} = \sqrt{9{,}216^2 - 3{,}318^2} = 8{,}598\ \Omega$$

2. **Rama de excitación (de BT a AT multiplicando por \(a^2 = 100\)):**
   $$R_{c,\text{BT}} = \frac{240^2}{180} = 320\ \Omega \implies R_c = 320 \cdot 100 = 32\,000\ \Omega = 32\text{ k}\Omega$$
   $$I_c = \frac{180}{240} = 0{,}75\text{ A}, \qquad I_m = \sqrt{2{,}1^2 - 0{,}75^2} = 1{,}961\text{ A}$$
   $$X_{m,\text{BT}} = \frac{240}{1{,}961} = 122{,}36\ \Omega \implies X_m = 122{,}36 \cdot 100 = 12\,236\ \Omega \approx 12{,}24\text{ k}\Omega$$

3. **Regulación de tensión (\(\text{fp} = 0{,}85\) atraso \(\implies \theta = 31{,}79^\circ\)):**
   Con \(V_2' = 2400\angle 0^\circ\text{ V}\) e \(\mathbf{I}_2' = 10{,}417\angle -31{,}79^\circ = 8{,}854 - j5{,}487\text{ A}\):
   $$\mathbf{V}_1 = 2400 + (8{,}854 - j5{,}487)(3{,}318 + j8{,}598) = 2476{,}55 + j57{,}92\text{ V}$$
   $$|\mathbf{V}_1| = \sqrt{2476{,}55^2 + 57{,}92^2} = 2477{,}2\text{ V}$$
   $$\text{VR} = \frac{2477{,}2 - 2400}{2400} \times 100\% = 3{,}22\%$$

4. **Eficiencia y comprobación:**
   $$P_{\text{sal}} = 25\,000 \cdot 0{,}85 = 21\,250\text{ W}$$
   $$\eta = \frac{21\,250}{21\,250 + 180 + 360} \times 100\% = \frac{21\,250}{21\,790} \times 100\% = 97{,}52\%$$
   **Comprobación:** Pérdidas totales \(= 540\text{ W} \approx 2{,}48\%\) de \(P_{\text{ent}}\), coherente con \(\eta = 97{,}52\%\).

---

### Práctica guiada (predice antes de desplegar)

Si el mismo transformador alimenta una carga **capacitiva** (\(\text{fp}\) en adelanto), ¿puede la regulación de tensión \(\text{VR}\) volverse negativa (es decir, tensión en bornes del secundario mayor que en vacío)?

<details>
<summary>Comprobar predicción</summary>

**Sí.** Cuando \(\mathbf{I}_2'\) adelanta a \(V_2'\), la componente reactiva \(+j I_2'\sin\theta\) multiplicada por \(+j X_{\text{eq}}\) produce una caída negativa (\(-I_2' X_{\text{eq}}\sin\theta\)). Si supera a \(I_2' R_{\text{eq}}\cos\theta\), entonces \(|\mathbf{V}_1| < V_2'\) y \(\text{VR} < 0\).

</details>

---

### Detecta el error

En el ensayo de vacío del ejemplo anterior, un técnico mide \(P_0 = 180\text{ W}\) en el lado de \(240\text{ V}\), calcula \(R_c = 240^2 / 180 = 320\ \Omega\), y lo coloca directamente en el circuito equivalente referido al primario (\(2400\text{ V}\)) sin multiplicar por \(a^2\). ¿Qué consecuencia numérica provoca?

- **Diagnóstico del error:** Al poner \(320\ \Omega\) en el lado de \(2400\text{ V}\), las pérdidas en el núcleo calculadas por el modelo serían \(2400^2 / 320 = 18\,000\text{ W}\) (\(100\) veces más de lo real). Toda impedancia medida en BT debe multiplicarse por \(a^2 = (N_1/N_2)^2\) al referirse a AT.

---

### Ejercicios propuestos

#### Ejercicio 1 (Nivel 1 · Transformador ideal)
Un transformador ideal de \(10\text{ kVA}\), \(480/120\text{ V}\) alimenta en el secundario una carga \(Z_2 = 2{,}4\angle 30^\circ\ \Omega\). Calcula la corriente secundaria \(I_2\), la corriente primaria \(I_1\) y la magnitud de la impedancia reflejada al primario \(|Z_2'|\).

<details>
<summary>Ver solución y comprobación</summary>

- **Relación de transformación:** \(a = 480 / 120 = 4\).
- **Corrientes:**
  $$I_2 = \frac{V_2}{|Z_2|} = \frac{120}{2{,}4} = 50{,}0\text{ A}$$
  $$I_1 = \frac{I_2}{a} = \frac{50{,}0}{4} = 12{,}50\text{ A}$$
- **Impedancia reflejada:**
  $$|Z_2'| = a^2 |Z_2| = 4^2 \cdot 2{,}4 = 38{,}4\ \Omega$$
- **Comprobación:** \(V_1 / |Z_2'| = 480 / 38{,}4 = 12{,}50\text{ A} = I_1\).

</details>

#### Ejercicio 2 (Nivel 2 · Eficiencia y carga óptima)
Un transformador de \(50\text{ kVA}\), \(4800/480\text{ V}\) tiene pérdidas en el núcleo \(P_0 = 320\text{ W}\) y pérdidas en el cobre a plena carga \(P_{\text{cc},n} = 800\text{ W}\). Calcula:
a) La eficiencia cuando opera al \(75\%\) de su potencia nominal (\(c = 0{,}75\)) con \(\text{fp} = 0{,}90\).  
b) El índice de carga \(c_{\text{ópt}}\) al cual alcanza su eficiencia máxima.

<details>
<summary>Ver solución y comprobación</summary>

- **a) Eficiencia al 75%:**
  $$P_{\text{sal}} = 0{,}75 \cdot 50\,000 \cdot 0{,}90 = 33\,750\text{ W}$$
  $$P_{\text{cu}} = c^2 P_{\text{cc},n} = (0{,}75)^2 \cdot 800 = 450\text{ W}$$
  $$\eta = \frac{33\,750}{33\,750 + 320 + 450} \times 100\% = \frac{33\,750}{34\,520} \times 100\% = 97{,}77\%$$
- **b) Carga de eficiencia máxima:**
  $$c_{\text{ópt}} = \sqrt{\frac{P_0}{P_{\text{cc},n}}} = \sqrt{\frac{320}{800}} = \sqrt{0{,}40} = 0{,}6325 \quad (63{,}25\%\text{ de } S_n)$$
- **Comprobación:** En \(c_{\text{ópt}} = 0{,}6325\), \(P_{\text{cu}} = 0{,}40 \cdot 800 = 320\text{ W} = P_0\), cumpliendo la condición de eficiencia máxima.

</details>

#### Ejercicio 3 (Nivel 3 · Regulación con carga capacitiva)
Para el transformador de \(25\text{ kVA}\) del ejemplo resuelto (\(R_{\text{eq}} = 3{,}318\ \Omega\), \(X_{\text{eq}} = 8{,}598\ \Omega\), \(V_2' = 2400\text{ V}\), \(I_2' = 10{,}417\text{ A}\)), calcula la regulación de tensión a plena carga con \(\text{fp} = 0{,}80\) en **adelanto** (capacitivo).

<details>
<summary>Ver solución y comprobación</summary>

- **Fasor de corriente:** \(\theta = \arccos(0{,}80) = 36{,}87^\circ\) en adelanto \(\implies \mathbf{I}_2' = 10{,}417\angle +36{,}87^\circ = 8{,}334 + j6{,}250\text{ A}\).
- **Tensión primaria requerida:**
  $$\mathbf{V}_1 = 2400 + (8{,}334 + j6{,}250)(3{,}318 + j8{,}598) = 2373{,}92 + j92{,}40\text{ V}$$
  $$|\mathbf{V}_1| = \sqrt{2373{,}92^2 + 92{,}40^2} = 2375{,}7\text{ V}$$
- **Regulación de tensión:**
  $$\text{VR} = \frac{2375{,}7 - 2400}{2400} \times 100\% = -1{,}01\%$$
- **Comprobación:** Fórmula aproximada \(\text{VR} \approx \frac{I_2'(R_{\text{eq}}\cos\theta - X_{\text{eq}}\sin\theta)}{V_2'} = \frac{10{,}417(3{,}318\cdot 0{,}8 - 8{,}598\cdot 0{,}6)}{2400} = -1{,}09\%\), muy próxima al valor fasorial exacto (\(-1{,}01\%\)).

</details>

---

### Resumen de fórmulas

| Concepto | Ecuación | Notas |
|---|---|---|
| Relación de transformación | \(a = N_1/N_2 = V_1/V_2 = I_2/I_1\) | \(Z_2' = a^2 Z_2\) |
| Ensayo de vacío (rama excitación) | \(R_c = V_0^2/P_0,\quad X_m = V_0/\sqrt{I_0^2 - (P_0/V_0)^2}\) | Referir por \(a^2\) si se midió en BT |
| Ensayo de cortocircuito | \(R_{\text{eq}} = P_{\text{cc}}/I_{\text{cc}}^2,\quad X_{\text{eq}} = \sqrt{(V_{\text{cc}}/I_{\text{cc}})^2 - R_{\text{eq}}^2}\) | Medido a \(I_{\text{cc}} \approx I_n\) |
| Regulación de tensión | \(\text{VR} = \dfrac{|\mathbf{V}_1| - V_2'}{V_2'} \times 100\%\) | \(\mathbf{V}_1 = V_2' + \mathbf{I}_2'(R_{\text{eq}}+jX_{\text{eq}})\) |
| Eficiencia | \(\eta = \dfrac{c S_n \cos\theta}{c S_n \cos\theta + P_0 + c^2 P_{\text{cc},n}} \times 100\%\) | Máxima en \(c_{\text{ópt}} = \sqrt{P_0/P_{\text{cc},n}}\) |

### Bibliografía
- Chapman, S. J. *Máquinas Eléctricas* (5.ª ed.), Cap. 2: Transformadores.
- Fitzgerald, A. E., Kingsley, C., & Umans, S. D. *Electric Machinery* (7.ª ed.), Cap. 2: Transformers.
- Krause, P. C., Wasynczuk, O., & Sudhoff, S. D. *Analysis of Electric Machinery and Drive Systems* (3.ª ed.), Cap. 1.

#### Puente al siguiente módulo
Una vez modelado el transformador monofásico, el [Módulo 3: Transformadores trifásicos, grupos de conexión y autotransformadores](/curso/maquinas-electricas/3) extiende el análisis a redes trifásicas, desfases horarios y conexión en autotransformador.
