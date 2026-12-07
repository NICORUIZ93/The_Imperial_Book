# Módulo 1: Circuitos magnéticos, histéresis y pérdidas en el núcleo

**Objetivo:** Modelar circuitos magnéticos lineales y con entrehierro mediante la ley de Hopkinson y la reluctancia, y cuantificar las pérdidas en el núcleo ferromagnético por histéresis (Steinmetz) y corrientes parásitas (Foucault).

#### Problema de apertura
Un inductor de potencia o el estator de un transformador necesita alcanzar una densidad de flujo \(B = 1{,}1\text{ T}\) sin saturar el acero al silicio ni sobrecalentar el núcleo. Si se introduce un entrehierro de apenas \(1\text{ mm}\) para evitar la saturación por componente DC, ¿por qué la corriente de magnetización se multiplica por más de seis veces respecto al núcleo cerrado?

---

### Marco teórico

#### 1. Ley de Ampère y ley de Hopkinson
Al circular una corriente \(I\) por una bobina de \(N\) espiras arrollada sobre un núcleo ferromagnético de longitud media \(l_c\) y sección transversal \(A_c\), se establece una **fuerza magnetomotriz (FMM)**:

$$\mathcal{F} = N I \quad [\text{A}\cdot\text{vuelta}]$$

Por la ley circuital de Ampère (\(\oint \mathbf{H}\cdot\mathrm{d}\mathbf{l} = NI\)), en un circuito magnético uniforme:

$$H_c l_c = N I$$

La relación constitutiva del material magnético vincula la densidad de flujo \(B\) (en teslas, \(\text{T}\)) con la intensidad de campo \(H\) (en \(\text{A/m}\)):

$$B = \mu H = \mu_0 \mu_r H, \qquad \mu_0 = 4\pi \times 10^{-7}\text{ H/m}$$

El flujo magnético total es \(\Phi = B A_c\) (en webers, \(\text{Wb}\)). Despejando \(\mathcal{F}\) en función de \(\Phi\) se obtiene la **ley de Hopkinson** (análoga a la ley de Ohm en circuitos eléctricos):

$$\mathcal{F} = \Phi \mathcal{R}, \qquad \mathcal{R} = \frac{l}{\mu_0 \mu_r A}$$

donde \(\mathcal{R}\) es la **reluctancia magnética** \([\text{A}\cdot\text{vuelta/Wb} = \text{H}^{-1}]\). Para un núcleo con entrehierro de longitud \(l_g\) y sección efectiva \(A_g\) (\(\mu_r = 1\) en el aire), las reluctancias están en serie:

$$\mathcal{R}_{\text{eq}} = \mathcal{R}_c + \mathcal{R}_g = \frac{l_c}{\mu_0 \mu_r A_c} + \frac{l_g}{\mu_0 A_g}$$

La inductancia de la bobina queda determinada por:

$$L = \frac{N \Phi}{I} = \frac{N^2}{\mathcal{R}_{\text{eq}}}$$

> **Efecto borde y factor de apilamiento:** En núcleos laminados, el área neta de hierro es \(A_c = k_s A_{\text{bruta}}\) (con factor de apilamiento típico \(k_s \approx 0{,}90\text{–}0{,}95\)). En el entrehierro, las líneas de flujo se abren lateralmente (efecto borde), lo que suele aproximarse sumando \(l_g\) a cada dimensión transversal de la sección: \(A_{g,\text{ef}} = (a + l_g)(b + l_g)\).

#### 2. Saturación magnética y curva \(B\text{–}H\)
A diferencia del aire, la permeabilidad relativa \(\mu_r\) del acero eléctrico no es constante: crece en la zona lineal, alcanza un máximo y cae drásticamente cuando los dominios magnéticos se alinean (**saturación**, típicamente por encima de \(1{,}4\text{–}1{,}7\text{ T}\) en acero al silicio). Operar en saturación exige un incremento desproporcionado de corriente magnetizante y genera armónicos de corriente.

#### 3. Pérdidas en el núcleo: histéresis y Foucault
Cuando el flujo varía sinusoidalmente a frecuencia \(f\) con amplitud máxima \(B_{\text{máx}}\), el núcleo disipa calor por dos mecanismos:

1. **Pérdidas por histéresis (\(P_h\)):** Energía disipada al reorientar los dominios magnéticos en cada ciclo, proporcional al área del lazo \(B\text{–}H\). Se modela empíricamente con la **ecuación de Steinmetz**:
   $$P_h = k_h \, f \, B_{\text{máx}}^n \quad [\text{W}]$$
   donde \(n \in [1{,}5,\ 2{,}5]\) es el exponente de Steinmetz (típico \(n \approx 1{,}6\) para acero al silicio laminado).
2. **Pérdidas por corrientes parásitas o de Foucault (\(P_e\)):** Corrientes inducidas dentro del propio hierro conductor por la variación de flujo. Para láminas de espesor \(d\) mucho menor que la profundidad de penetración:
   $$P_e = k_e \, f^2 \, B_{\text{máx}}^2 \quad [\text{W}]$$
   donde \(k_e \propto d^2 / \rho\). Por ello los núcleos AC se construyen con **chapas delgadas aisladas entre sí** (acero al silicio, alta resistividad \(\rho\)).

```mermaid
flowchart LR
    FMM["FMM: F = N * I"] --> R["Reluctancia total: R_eq = R_c + R_g"]
    R --> PHI["Flujo: Phi = F / R_eq"]
    PHI --> B["Densidad: B = Phi / A_c"]
    B -->|"Si f > 0"| LOSS["Pérdidas núcleo: P_fe = P_h + P_e"]
```

---

### Ejemplo resuelto

Un núcleo ferromagnético rectangular tiene una longitud media \(l_c = 0{,}40\text{ m}\), sección transversal uniforme \(A_c = 25\text{ cm}^2 = 2{,}5 \times 10^{-3}\text{ m}^2\) y permeabilidad relativa \(\mu_r = 2500\). Se practica un entrehierro de \(l_g = 1{,}0\text{ mm}\) (desprecia el efecto borde, \(A_g = A_c\)) y se arrolla una bobina de \(N = 400\) espiras. Calcula:
a) Las reluctancias del núcleo \(\mathcal{R}_c\) y del entrehierro \(\mathcal{R}_g\).  
b) La corriente \(I\) necesaria para establecer \(B = 1{,}1\text{ T}\).  
c) La inductancia \(L\) de la bobina.

**Solución paso a paso:**

1. **Reluctancia del núcleo (\(\mathcal{R}_c\)):**
   $$\mathcal{R}_c = \frac{l_c}{\mu_0 \mu_r A_c} = \frac{0{,}40}{(4\pi \times 10^{-7})(2500)(2{,}5 \times 10^{-3})} = 50\,930\text{ A}\cdot\text{vuelta/Wb}$$

2. **Reluctancia del entrehierro (\(\mathcal{R}_g\)):**
   $$\mathcal{R}_g = \frac{l_g}{\mu_0 A_g} = \frac{1{,}0 \times 10^{-3}}{(4\pi \times 10^{-7})(2{,}5 \times 10^{-3})} = 318\,310\text{ A}\cdot\text{vuelta/Wb}$$
   Observa que el entrehierro de apenas \(1\text{ mm}\) aporta el \(86{,}2\%\) de la reluctancia total:
   $$\mathcal{R}_{\text{eq}} = 50\,930 + 318\,310 = 369\,240\text{ A}\cdot\text{vuelta/Wb}$$

3. **Flujo y corriente requerida:**
   $$\Phi = B A_c = 1{,}1\text{ T} \cdot (2{,}5 \times 10^{-3}\text{ m}^2) = 2{,}75 \times 10^{-3}\text{ Wb}$$
   $$\mathcal{F} = \Phi \mathcal{R}_{\text{eq}} = (2{,}75 \times 10^{-3})(369\,240) = 1015{,}4\text{ A}\cdot\text{vuelta}$$
   $$I = \frac{\mathcal{F}}{N} = \frac{1015{,}4}{400} = 2{,}539\text{ A}$$

4. **Inductancia y comprobación:**
   $$L = \frac{N^2}{\mathcal{R}_{\text{eq}}} = \frac{400^2}{369\,240} = 0{,}4333\text{ H} = 433{,}3\text{ mH}$$
   **Comprobación:** \(\Phi = \frac{L I}{N} = \frac{0{,}4333 \cdot 2{,}539}{400} = 2{,}75 \times 10^{-3}\text{ Wb} \implies B = 1{,}1\text{ T}\).

---

### Práctica guiada (predice antes de desplegar)

Si duplicamos el espesor \(d\) de las chapas de un transformador manteniendo constantes \(f\), \(B_{\text{máx}}\) y el volumen total de hierro, ¿qué ocurre con las pérdidas por histéresis \(P_h\) y con las pérdidas por Foucault \(P_e\)?

<details>
<summary>Comprobar predicción</summary>

- **\(P_h\) permanece prácticamente constante**, porque depende del volumen de material magnético, \(f\) y \(B_{\text{máx}}^n\), no del espesor individual de cada chapa.
- **\(P_e\) se cuadruplica (\(4\times\))**, porque las pérdidas por corrientes parásitas son proporcionales a \(d^2\) (\(P_e \propto d^2 f^2 B_{\text{máx}}^2\)).

</details>

---

### Detecta el error

Un estudiante calcula la corriente de un núcleo con entrehierro usando \(\mathcal{R}_g = \frac{l_g}{\mu_0 \mu_r A_g}\) con \(\mu_r = 2500\) tanto para el hierro como para el aire, y obtiene \(I = 0{,}35\text{ A}\) en lugar de \(2{,}54\text{ A}\). ¿Dónde está el fallo?

- **Diagnóstico del error:** En el entrehierro el medio es aire (\(\mu_r = 1\)), nunca la permeabilidad del acero. Usar \(\mu_r = 2500\) en \(\mathcal{R}_g\) subestima la reluctancia del entrehierro por un factor de \(2500\) y hace desaparecer la caída de FMM dominante del circuito.

---

### Ejercicios propuestos

#### Ejercicio 1 (Nivel 1 · Fundamentos)
Un toroide de ferrita sin entrehierro tiene longitud media \(l_c = 0{,}50\text{ m}\), sección transversal \(A_c = 12\text{ cm}^2\) y permeabilidad relativa \(\mu_r = 1800\). Se arrollan \(N = 250\) espiras por las que circula \(I = 1{,}5\text{ A}\). Calcula la reluctancia \(\mathcal{R}\), el flujo magnético \(\Phi\) y la densidad de flujo \(B\).

<details>
<summary>Ver solución y comprobación</summary>

- **Datos:** \(l_c = 0{,}50\text{ m}\), \(A_c = 1{,}2 \times 10^{-3}\text{ m}^2\), \(\mu_r = 1800\), \(N = 250\), \(I = 1{,}5\text{ A}\).
- **Reluctancia:**
  $$\mathcal{R} = \frac{0{,}50}{(4\pi \times 10^{-7})(1800)(1{,}2 \times 10^{-3})} = 184\,207\text{ A}\cdot\text{vuelta/Wb}$$
- **Flujo y densidad de flujo:**
  $$\mathcal{F} = N I = 250 \cdot 1{,}5 = 375\text{ A}\cdot\text{vuelta}$$
  $$\Phi = \frac{\mathcal{F}}{\mathcal{R}} = \frac{375}{184\,207} = 2{,}036 \times 10^{-3}\text{ Wb} = 2{,}036\text{ mWb}$$
  $$B = \frac{\Phi}{A_c} = \frac{2{,}036 \times 10^{-3}}{1{,}2 \times 10^{-3}} = 1{,}696\text{ T}$$
- **Comprobación:** \(H = \frac{NI}{l_c} = \frac{375}{0{,}50} = 750\text{ A/m} \implies B = \mu_0 \mu_r H = (4\pi\times 10^{-7})(1800)(750) = 1{,}696\text{ T}\).

</details>

#### Ejercicio 2 (Nivel 2 · Aplicación con apilamiento y efecto borde)
Un núcleo laminado de sección cuadrada bruta \(4\text{ cm} \times 4\text{ cm}\) (\(A_{\text{bruta}} = 16\text{ cm}^2\)) tiene factor de apilamiento \(k_s = 0{,}92\), longitud media \(l_c = 0{,}45\text{ m}\) y \(\mu_r = 2000\). Posee un entrehierro de \(l_g = 1{,}5\text{ mm}\) (incluye efecto borde: \(A_{g,\text{ef}} = (0{,}04 + l_g)^2\)). Con \(N = 300\) espiras, calcula la corriente \(I\) necesaria para obtener \(B_c = 1{,}0\text{ T}\) en el acero.

<details>
<summary>Ver solución y comprobación</summary>

- **Áreas efectivas:**
  $$A_c = k_s A_{\text{bruta}} = 0{,}92 \cdot 1{,}6 \times 10^{-3} = 1{,}472 \times 10^{-3}\text{ m}^2$$
  $$A_{g,\text{ef}} = (0{,}04 + 0{,}0015)^2 = 1{,}72225 \times 10^{-3}\text{ m}^2$$
- **Reluctancias:**
  $$\mathcal{R}_c = \frac{0{,}45}{(4\pi\times 10^{-7})(2000)(1{,}472\times 10^{-3})} = 121\,640\text{ H}^{-1}$$
  $$\mathcal{R}_g = \frac{1{,}5\times 10^{-3}}{(4\pi\times 10^{-7})(1{,}72225\times 10^{-3})} = 693\,074\text{ H}^{-1}$$
  $$\mathcal{R}_{\text{eq}} = 121\,640 + 693\,074 = 814\,714\text{ H}^{-1}$$
- **Flujo y corriente:**
  $$\Phi = B_c A_c = 1{,}0 \cdot 1{,}472\times 10^{-3} = 1{,}472\times 10^{-3}\text{ Wb}$$
  $$I = \frac{\Phi \mathcal{R}_{\text{eq}}}{N} = \frac{1{,}472\times 10^{-3} \cdot 814\,714}{300} = 3{,}998\text{ A} \approx 4{,}00\text{ A}$$
- **Comprobación:** Caída en hierro \(\mathcal{F}_c = \Phi\mathcal{R}_c = 179{,}1\text{ A}\cdot\text{v}\), caída en entrehierro \(\mathcal{F}_g = \Phi\mathcal{R}_g = 1020{,}2\text{ A}\cdot\text{v}\); suma \(= 1199{,}3\text{ A}\cdot\text{v} \implies I = 1199{,}3/300 = 3{,}998\text{ A}\).

</details>

#### Ejercicio 3 (Nivel 3 · Separación de pérdidas en el núcleo)
Un núcleo de transformador operado a \(f_1 = 50\text{ Hz}\) y \(B_1 = 1{,}2\text{ T}\) presenta pérdidas totales en el hierro de \(200\text{ W}\), desglosadas en \(P_{h1} = 140\text{ W}\) (histéresis) y \(P_{e1} = 60\text{ W}\) (Foucault). Si se opera a \(f_2 = 60\text{ Hz}\) reduciendo la densidad de flujo a \(B_2 = 1{,}0\text{ T}\) (exponente de Steinmetz \(n = 1{,}6\)), calcula las nuevas pérdidas \(P_{h2}\), \(P_{e2}\) y las pérdidas totales \(P_{\text{fe},2}\).

<details>
<summary>Ver solución y comprobación</summary>

- **Histéresis (\(P_h \propto f B^n\)):**
  $$P_{h2} = P_{h1}\left(\frac{f_2}{f_1}\right)\left(\frac{B_2}{B_1}\right)^{1{,}6} = 140 \cdot \left(\frac{60}{50}\right)\left(\frac{1{,}0}{1{,}2}\right)^{1{,}6} = 140 \cdot 1{,}2 \cdot 0{,}7470 = 125{,}49\text{ W}$$
- **Foucault (\(P_e \propto f^2 B^2\)):**
  $$P_{e2} = P_{e1}\left(\frac{f_2}{f_1}\right)^2\left(\frac{B_2}{B_1}\right)^2 = 60 \cdot \left(\frac{60}{50}\right)^2\left(\frac{1{,}0}{1{,}2}\right)^2 = 60 \cdot 1{,}44 \cdot 0{,}6944 = 60{,}00\text{ W}$$
  *(Nota física: como \(f_2 B_2 = 60\cdot 1{,}0 = 60\) y \(f_1 B_1 = 50\cdot 1{,}2 = 60\), la FEM inducida por espira y por tanto \(P_e \propto (f B)^2\) permanecen idénticas).*
- **Total:**
  $$P_{\text{fe},2} = 125{,}49 + 60{,}00 = 185{,}49\text{ W}$$
- **Comprobación:** \(P_{\text{fe},2} < P_{\text{fe},1}\) porque al mantener constante el producto \(f B\) (\(60 = 60\)), \(P_e\) no cambia y \(P_h \propto (f B) B^{0{,}6}\) disminuye al bajar \(B\).

</details>

---

### Resumen de fórmulas

| Magnitud | Ecuación | Unidades SI |
|---|---|---|
| Fuerza magnetomotriz | \(\mathcal{F} = N I = \Phi \mathcal{R}_{\text{eq}}\) | \(\text{A}\cdot\text{vuelta}\) |
| Reluctancia | \(\mathcal{R} = \dfrac{l}{\mu_0 \mu_r A}\) | \(\text{A}\cdot\text{vuelta/Wb}\) (\(\text{H}^{-1}\)) |
| Inductancia | \(L = \dfrac{N^2}{\mathcal{R}_{\text{eq}}}\) | \(\text{H}\) |
| Pérdidas por histéresis | \(P_h = k_h f B_{\text{máx}}^n\) | \(\text{W}\) |
| Pérdidas por Foucault | \(P_e = k_e f^2 B_{\text{máx}}^2\) | \(\text{W}\) |

### Bibliografía
- Chapman, S. J. *Máquinas Eléctricas* (5.ª ed.), Cap. 1: Introducción a los principios de las máquinas.
- Fitzgerald, A. E., Kingsley, C., & Umans, S. D. *Electric Machinery* (7.ª ed.), Cap. 1: Magnetic Circuits and Magnetic Materials.
- Krause, P. C., Wasynczuk, O., & Sudhoff, S. D. *Analysis of Electric Machinery and Drive Systems* (3.ª ed.), Cap. 1.

#### Puente al siguiente módulo
Con las leyes de reluctancia y pérdidas en el núcleo dominadas, en el [Módulo 2: Transformador monofásico ideal y real (circuito equivalente)](/curso/maquinas-electricas/2) acoplaremos dos devanados sobre un núcleo común para obtener su modelo eléctrico completo.
