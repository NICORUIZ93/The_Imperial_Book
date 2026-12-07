# Módulo 3: Transformadores trifásicos, grupos de conexión y autotransformadores

**Objetivo:** Analizar bancos y unidades trifásicas en conexiones \(Y\text{-}Y\), \(\Delta\text{-}Y\), \(Y\text{-}\Delta\) y \(\Delta\text{-}\Delta\), interpretar los grupos de conexión por índice horario (\(Dyn11\), \(Yd1\)) con su desfase de \(30^\circ\), y calcular la capacidad de potencia y corrientes en autotransformadores.

#### Problema de apertura
Una subestación industrial recibe \(13{,}8\text{ kV}\) en media tensión y alimenta una nave a \(480\text{ V}\) trifásicos con neutro a tierra. ¿Por qué se especifica un grupo \(Dyn11\) en lugar de \(Yyn0\), qué relación de espiras por fase tiene cada columna y qué ocurre si se intenta poner en paralelo con un transformador \(Yd1\)?

---

### Marco teórico

#### 1. Conexiones trifásicas y relación de transformación
En un transformador trifásico, la relación de transformación de **línea** (\(V_{L1}/V_{L2}\)) depende tanto de la relación de espiras por **fase** (\(a_{\text{fase}} = N_1/N_2\)) como de la topología de conexión:

| Conexión | \(V_{\text{fase},1}\) | \(V_{\text{fase},2}\) | Relación \(V_{L1}/V_{L2}\) | Desfase típico |
|---|---|---|---|---|
| \(Y\text{-}Y\) (\(Yy0\)) | \(V_{L1}/\sqrt{3}\) | \(V_{L2}/\sqrt{3}\) | \(a_{\text{fase}}\) | \(0^\circ\) |
| \(\Delta\text{-}\Delta\) (\(Dd0\)) | \(V_{L1}\) | \(V_{L2}\) | \(a_{\text{fase}}\) | \(0^\circ\) |
| \(Y\text{-}\Delta\) (\(Yd1 / Yd11\)) | \(V_{L1}/\sqrt{3}\) | \(V_{L2}\) | \(\sqrt{3}\, a_{\text{fase}}\) | \(\pm 30^\circ\) |
| \(\Delta\text{-}Y\) (\(Dy1 / Dyn11\)) | \(V_{L1}\) | \(V_{L2}/\sqrt{3}\) | \(a_{\text{fase}} / \sqrt{3}\) | \(\pm 30^\circ\) |

La potencia aparente trifásica nominal es siempre:

$$S_{3\phi} = \sqrt{3}\, V_{L1} I_{L1} = \sqrt{3}\, V_{L2} I_{L2}$$

#### 2. Grupos de conexión (índice horario IEC)
La norma IEC 60076 designa el grupo mediante:
1. **Letra mayúscula (AT):** `Y` (estrella), `D` (triángulo), `Z` (zigzag).
2. **Letra minúscula (BT):** `y`, `d`, `z` (con `n` si el neutro es accesible).
3. **Índice horario (\(0\text{–}11\)):** Ángulo de atraso de BT respecto a AT en múltiplos de \(30^\circ\).
   - **\(Dyn11\):** \(11 \times 30^\circ = 330^\circ\) de atraso \(\equiv +30^\circ\) de **adelanto** de BT respecto a AT.
   - **\(Yd1\):** \(1 \times 30^\circ = 30^\circ\) de **atraso** de BT respecto a AT.

> **Ventaja del devanado en \(\Delta\):** El triángulo atrapa los armónicos triples (\(3.^\circ, 9.^\circ\)) de la corriente magnetizante como corriente circulante interna y estabiliza el neutro del secundario en estrella (\(Dyn11\)) frente a cargas desequilibradas.

#### 3. Autotransformadores y aislamiento galvánico
En un autotransformador, parte del devanado es **común** (\(N_C\), tensión \(V_C\)) y el resto está en **serie** (\(N_{SE}\), tensión \(V_{SE}\)). Para conexión elevadora (\(V_L = V_C\), \(V_H = V_C + V_{SE}\)):

$$S_{\text{auto}} = V_H I_{SE} = \left(1 + \frac{N_C}{N_{SE}}\right) S_{\text{bob}}$$

donde \(S_{\text{bob}} = V_{SE} I_{SE} = V_C I_C\) es la potencia nominal del transformador de dos devanados original. El autotransformador multiplica la potencia transferida porque gran parte de la energía fluye por **conducción directa** y no por acoplamiento magnético, pero **pierde el aislamiento galvánico** entre primario y secundario (por lo que no debe usarse como transformador de seguridad o aislamiento).

---

### Ejemplo resuelto

Un banco trifásico \(Y\text{-}\Delta\) de \(150\text{ kVA}\), \(13{,}8\text{ kV} / 480\text{ V}\), \(60\text{ Hz}\) opera a plena carga. Calcula:
a) La relación de espiras por fase \(a_{\text{fase}}\).  
b) Las corrientes de línea en el primario (\(I_{L1}\)) y secundario (\(I_{L2}\)).  
c) La corriente de fase en los devanados del secundario en \(\Delta\) (\(I_{\text{fase},2}\)).

**Solución paso a paso:**

1. **Tensiones de fase y relación de espiras:**
   $$V_{\text{fase},1} = \frac{13\,800}{\sqrt{3}} = 7967{,}4\text{ V}, \qquad V_{\text{fase},2} = 480\text{ V}$$
   $$a_{\text{fase}} = \frac{V_{\text{fase},1}}{V_{\text{fase},2}} = \frac{7967{,}4}{480} = 16{,}60$$

2. **Corrientes de línea:**
   $$I_{L1} = \frac{S_{3\phi}}{\sqrt{3}\, V_{L1}} = \frac{150\,000}{\sqrt{3} \cdot 13\,800} = 6{,}276\text{ A}$$
   $$I_{L2} = \frac{S_{3\phi}}{\sqrt{3}\, V_{L2}} = \frac{150\,000}{\sqrt{3} \cdot 480} = 180{,}42\text{ A}$$

3. **Corriente de fase en \(\Delta\) y comprobación:**
   $$I_{\text{fase},2} = \frac{I_{L2}}{\sqrt{3}} = \frac{180{,}42}{\sqrt{3}} = 104{,}17\text{ A}$$
   **Comprobación:** En el primario en \(Y\), \(I_{\text{fase},1} = I_{L1} = 6{,}276\text{ A}\). Multiplicando por \(a_{\text{fase}}\): \(6{,}276 \cdot 16{,}60 = 104{,}17\text{ A} = I_{\text{fase},2}\).

---

### Práctica guiada (predice antes de desplegar)

Si conectas en paralelo dos transformadores trifásicos con idéntica tensión nominal (\(13{,}8\text{ kV}/480\text{ V}\)), pero uno es grupo \(Dyn11\) y el otro \(Yd1\), ¿qué ocurre al cerrar el interruptor del secundario?

<details>
<summary>Comprobar predicción</summary>

Se produce un **cortocircuito severo** entre los secundarios. Entre \(Dyn11\) (\(+30^\circ\)) y \(Yd1\) (\(-30^\circ\)) existe una diferencia angular de \(60^\circ\), generando una tensión diferencial \(|\Delta V| = 2 V \sin(30^\circ) = V_{\text{fase}}\) aplicada únicamente sobre las pequeñas impedancias de cortocircuito de ambos transformadores.

</details>

---

### Detecta el error

Un ingeniero conecta un transformador monofásico de \(12\text{ kVA}\), \(1200/240\text{ V}\) como autotransformador elevador de \(1200\text{ V}\) a \(1440\text{ V}\) y afirma que la corriente en el devanado común de \(1200\text{ V}\) aumentará a \(60\text{ A}\) (la misma que en la salida de \(1440\text{ V}\)). ¿Es cierto?

- **Diagnóstico del error:** Falso. La corriente de salida (\(I_{SE} = 12\,000/240 = 50\text{ A}\)) circula por el devanado serie de \(240\text{ V}\). En el devanado común de \(1200\text{ V}\) circula únicamente \(I_C = I_{\text{entrada}} - I_{SE} = 60 - 50 = 10\text{ A}\), exactamente su corriente nominal original (\(12\,000/1200 = 10\text{ A}\)).

---

### Ejercicios propuestos

#### Ejercicio 1 (Nivel 1 · Grupo \(Dyn11\))
Un transformador trifásico de distribución \(Dyn11\) de \(500\text{ kVA}\), \(20\text{ kV} / 400\text{ V}\) opera a carga nominal. Calcula: a) la corriente de línea primaria \(I_{L1}\), b) la corriente de fase en los devanados primarios en triángulo \(I_{\text{fase},1}\), y c) la relación de espiras por fase \(a_{\text{fase}}\).

<details>
<summary>Ver solución y comprobación</summary>

- **a) Corriente de línea primaria:**
  $$I_{L1} = \frac{500\,000}{\sqrt{3} \cdot 20\,000} = 14{,}43\text{ A}$$
- **b) Corriente de fase en \(\Delta\) (AT):**
  $$I_{\text{fase},1} = \frac{I_{L1}}{\sqrt{3}} = \frac{14{,}43}{\sqrt{3}} = 8{,}33\text{ A}$$
- **c) Relación de espiras por fase:**
  $$V_{\text{fase},1} = 20\,000\text{ V}, \qquad V_{\text{fase},2} = \frac{400}{\sqrt{3}} = 230{,}94\text{ V}$$
  $$a_{\text{fase}} = \frac{20\,000}{230{,}94} = 86{,}60$$
- **Comprobación:** \(I_{L2} = I_{\text{fase},2} = \frac{500\,000}{\sqrt{3}\cdot 400} = 721{,}69\text{ A}\); \(721{,}69 / 86{,}60 = 8{,}33\text{ A} = I_{\text{fase},1}\).

</details>

#### Ejercicio 2 (Nivel 2 · Autotransformador elevador)
Se reconecta un transformador monofásico de \(12\text{ kVA}\), \(1200/240\text{ V}\) como autotransformador elevador de \(1200\text{ V}\) a \(1440\text{ V}\). Calcula la potencia aparente máxima \(S_{\text{auto}}\) que puede entregar sin exceder la corriente nominal de ninguno de sus devanados, la corriente de entrada \(I_L\) y la corriente en el devanado común \(I_C\).

<details>
<summary>Ver solución y comprobación</summary>

- **Corriente nominal del devanado serie (\(240\text{ V}\)):**
  $$I_{SE} = \frac{12\,000}{240} = 50{,}0\text{ A}$$
- **Potencia aparente como autotransformador:**
  $$S_{\text{auto}} = V_H I_{SE} = 1440 \cdot 50{,}0 = 72\,000\text{ VA} = 72{,}0\text{ kVA}$$
- **Corriente de entrada y devanado común:**
  $$I_L = \frac{S_{\text{auto}}}{V_L} = \frac{72\,000}{1200} = 60{,}0\text{ A}$$
  $$I_C = I_L - I_{SE} = 60{,}0 - 50{,}0 = 10{,}0\text{ A}$$
- **Comprobación:** \(V_C I_C = 1200 \cdot 10{,}0 = 12{,}0\text{ kVA}\) y \(V_{SE} I_{SE} = 240 \cdot 50{,}0 = 12{,}0\text{ kVA}\); ningún devanado supera su capacidad térmica nominal.

</details>

#### Ejercicio 3 (Nivel 3 · Reparto de carga en paralelo)
Dos transformadores trifásicos \(Dyn11\) de igual relación \(13{,}8\text{ kV}/480\text{ V}\) operan en paralelo alimentando una carga total de \(S_L = 650\text{ kVA}\). El transformador \(T_1\) es de \(300\text{ kVA}\) con impedancia de cortocircuito \(Z_{pu,1} = 4\%\) (\(0{,}04\text{ pu}\) en su propia base) y \(T_2\) es de \(500\text{ kVA}\) con \(Z_{pu,2} = 6\%\) (\(0{,}06\text{ pu}\) en su propia base). Asumiendo igual relación \(X/R\), calcula la potencia \(S_1\) y \(S_2\) que asume cada unidad y verifica si alguno se sobrecarga.

<details>
<summary>Ver solución y comprobación</summary>

- **Llevar impedancias a base común (\(S_{\text{base}} = 500\text{ kVA}\)):**
  $$Z_{1,\text{base}} = 0{,}04 \cdot \frac{500}{300} = 0{,}06667\text{ pu}, \qquad Z_{2,\text{base}} = 0{,}06\text{ pu}$$
- **Reparto inversamente proporcional a las impedancias en base común:**
  $$S_1 = S_L \frac{Z_{2,\text{base}}}{Z_{1,\text{base}} + Z_{2,\text{base}}} = 650 \cdot \frac{0{,}06}{0{,}06667 + 0{,}06} = 307{,}9\text{ kVA}$$
  $$S_2 = S_L \frac{Z_{1,\text{base}}}{Z_{1,\text{base}} + Z_{2,\text{base}}} = 650 \cdot \frac{0{,}06667}{0{,}06667 + 0{,}06} = 342{,}1\text{ kVA}$$
- **Verificación de sobrecarga y comprobación:**
  \(S_1 + S_2 = 307{,}9 + 342{,}1 = 650{,}0\text{ kVA}\). Sin embargo, **\(T_1\) (\(300\text{ kVA}\)) queda ligeramente sobrecargado (\(307{,}9\text{ kVA}\), \(102{,}6\%\))** mientras \(T_2\) trabaja al \(68{,}4\%\), debido a que \(T_1\) tiene menor impedancia porcentual.

</details>

---

### Resumen de fórmulas

| Concepto | Ecuación | Notas |
|---|---|---|
| Potencia trifásica | \(S_{3\phi} = \sqrt{3}\, V_L I_L\) | Válida en \(Y\) y en \(\Delta\) |
| Relación \(\Delta\text{-}Y\) | \(V_{L1}/V_{L2} = a_{\text{fase}} / \sqrt{3}\) | BT atrasa o adelanta \(30^\circ\) |
| Potencia autotransformador | \(S_{\text{auto}} = \left(1 + \frac{N_C}{N_{SE}}\right) S_{\text{bob}}\) | Sin aislamiento galvánico |
| Paralelo (base común) | \(S_1 = S_L \dfrac{Z_2}{Z_1 + Z_2}\) | Requiere mismo grupo horario y relación |

### Bibliografía
- Chapman, S. J. *Máquinas Eléctricas* (5.ª ed.), Cap. 2 (secciones 2.9–2.11).
- Fitzgerald, A. E., Kingsley, C., & Umans, S. D. *Electric Machinery* (7.ª ed.), Cap. 2.
- Krause, P. C., Wasynczuk, O., & Sudhoff, S. D. *Analysis of Electric Machinery and Drive Systems* (3.ª ed.), Cap. 1.

#### Puente al siguiente módulo
Dejando atrás las máquinas estáticas (transformadores), en el [Módulo 4: Principios de conversión electromecánica (par y fuerza contra-FEM)](/curso/maquinas-electricas/4) introducimos el movimiento mecánico para deducir cómo la energía eléctrica se convierte en par.
