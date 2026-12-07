# Módulo 8: Máquina síncrona (generadores y motores de imán permanente PMSM)

**Objetivo:** Analizar el diagrama fasorial de la máquina síncrona de rotor cilíndrico, calcular la FEM interna \(E_f\), el ángulo de potencia \(\delta\) y las curvas V de excitación, y formular el par electromagnético y la tensión requerida en servomotores síncronos de imán permanente (PMSM).

#### Problema de apertura
Un generador síncrono de \(50\text{ MVA}\), \(13{,}8\text{ kV}\) entrega potencia activa a la red con \(\text{fp} = 0{,}85\) en atraso. Si aumentamos el par de la turbina sin tocar la corriente de excitación \(I_f\), el ángulo de potencia \(\delta\) crece. ¿Cuál es el límite físico de \(\delta\) antes de perder el sincronismo, y cómo se relaciona la excitación en una máquina síncrona con el control de \(I_d/I_q\) en un PMSM moderno?

---

### Marco teórico

#### 1. Diagrama fasorial y ángulo de potencia (\(\delta\))
En una máquina síncrona trifásica conectada en \(Y\) (despreciando \(R_a \ll X_s\), donde \(X_s\) es la reactancia síncrona por fase), la ecuación de tensiones por fase es:

- **Generador síncrono:** \(\mathbf{E}_f = \mathbf{V}_\phi + j X_s \mathbf{I}_a\)
- **Motor síncrono:** \(\mathbf{V}_\phi = \mathbf{E}_f + j X_s \mathbf{I}_a\)

Tomando \(\mathbf{V}_\phi = V_\phi\angle 0^\circ\) como referencia, \(\mathbf{E}_f = E_f \angle \delta\) (\(\delta > 0\) en generador, \(\delta < 0\) en motor). La potencia activa trifásica transferida es:

$$P_{3\phi} = \frac{3 V_\phi E_f}{X_s} \sin\delta$$

El límite de estabilidad estática ocurre en \(\delta = 90^\circ\) (\(P_{\text{máx}} = 3 V_\phi E_f / X_s\)).

#### 2. Excitación y curvas V
Al variar la corriente de campo \(I_f\) (y por tanto \(E_f\)) manteniendo constante la potencia activa \(P\):
- **Subexcitado (\(E_f \cos\delta < V_\phi\)):** Un motor síncrono absorbe potencia reactiva (\(Q > 0\), \(\text{fp}\) en atraso/inductivo).
- **Excitación normal:** \(\text{fp} = 1{,}0\) (corriente de armadura \(I_a\) mínima; vértice de la curva V).
- **Sobreexcitado (\(E_f \cos\delta > V_\phi\)):** Un motor síncrono entrega potencia reactiva a la red (\(\text{fp}\) en adelanto/capacitivo), operando como **condensador síncrono** cuando \(P \approx 0\).

```mermaid
flowchart LR
    EXC["Variar excitación I_f (E_f) a P = cte"] --> SUB["Subexcitado: Motor absorbe Q (fp atraso)"]
    EXC --> NORM["Normal: I_a mínima (fp = 1)"]
    EXC --> SOBRE["Sobreexcitado: Motor entrega Q (fp adelanto)"]
```

#### 3. Motor síncrono de imán permanente (PMSM)
Un PMSM sustituye el devanado de campo rotórico por imanes permanentes de flujo constante \(\psi_f\). En el marco síncrono rotativo \(dq\) (que estudiarás en detalle en `accionamientos-electricos`), para un PMSM de imanes superficiales (\(L_d = L_q = L_s\)) con \(p\) **pares de polos**:

$$T_e = \frac{3}{2} p \psi_f I_q$$

donde \(\omega_e = p\,\omega_m\) es la frecuencia eléctrica en \(\text{rad/s}\). En régimen estacionario con \(I_d = 0\) (estrategia de máximo par por amperio para imanes superficiales):

$$v_d = -\omega_e L_s I_q, \qquad v_q = R_s I_q + \omega_e \psi_f, \qquad V_{\text{fase, pico}} = \sqrt{v_d^2 + v_q^2}$$

---

### Ejemplo resuelto

Un generador síncrono trifásico conectado en \(Y\) de \(50\text{ MVA}\), \(13{,}8\text{ kV}\) (línea) y \(X_s = 2{,}50\ \Omega\)/fase (\(R_a \approx 0\)) entrega potencia nominal con \(\text{fp} = 0{,}85\) en atraso. Calcula:
a) La tensión de fase \(V_\phi\) y la corriente de armadura \(I_a\).  
b) La FEM interna \(E_f\) (por fase y línea-línea) y el ángulo de potencia \(\delta\).  
c) La potencia activa máxima \(P_{\text{máx}}\) antes de perder el sincronismo.

**Solución paso a paso:**

1. **Magnitudes de fase y fasor de corriente:**
   $$V_\phi = \frac{13\,800}{\sqrt{3}} = 7967{,}4\text{ V}\angle 0^\circ$$
   $$I_a = \frac{50 \times 10^6}{\sqrt{3} \cdot 13\,800} = 2091{,}8\text{ A}, \qquad \theta = \arccos(0{,}85) = 31{,}79^\circ\text{ atraso}$$
   $$\mathbf{I}_a = 2091{,}8\angle -31{,}79^\circ = 1778{,}1 - j1102{,}0\text{ A}$$

2. **FEM interna \(\mathbf{E}_f\) y ángulo \(\delta\):**
   $$\mathbf{E}_f = 7967{,}4 + j2{,}50(1778{,}1 - j1102{,}0) = 10\,722{,}3 + j4445{,}1\text{ V}$$
   $$E_f = \sqrt{10\,722{,}3^2 + 4445{,}1^2} = 11\,607{,}2\text{ V/fase} \quad (E_{f,LL} = \sqrt{3}\, E_f = 20{,}10\text{ kV})$$
   $$\delta = \arctan\left(\frac{4445{,}1}{10\,722{,}3}\right) = 22{,}52^\circ$$

3. **Potencia máxima y comprobación:**
   $$P_{\text{máx}} = \frac{3 V_\phi E_f}{X_s} = \frac{3 \cdot 7967{,}4 \cdot 11\,607{,}2}{2{,}50} = 110{,}98\text{ MW}$$
   **Comprobación:** \(P = P_{\text{máx}} \sin\delta = 110{,}98 \sin(22{,}52^\circ) = 42{,}50\text{ MW}\), igual a \(S \cdot \text{fp} = 50 \cdot 0{,}85 = 42{,}50\text{ MW}\).

---

### Práctica guiada (predice antes de desplegar)

En el generador del ejemplo anterior (\(P = 42{,}5\text{ MW}\)), si aumentamos la corriente de excitación \(I_f\) un \(15\%\) manteniendo constante la potencia mecánica de la turbina (\(P = \text{cte}\)), ¿aumenta o disminuye el ángulo de potencia \(\delta\)?

<details>
<summary>Comprobar predicción</summary>

**Disminuye.** Como \(P = \frac{3 V_\phi E_f}{X_s}\sin\delta\) permanece constante y \(E_f\) aumenta con \(I_f\), el producto \(E_f \sin\delta\) debe mantenerse fijo, por lo que \(\sin\delta\) (y \(\delta\)) disminuye. Esto además incrementa el margen de estabilidad estática.

</details>

---

### Detecta el error

Para analizar un **motor** síncrono, un estudiante utiliza la ecuación del generador \(\mathbf{E}_f = \mathbf{V}_\phi + j X_s \mathbf{I}_a\) con \(\mathbf{I}_a\) entrando al motor, y concluye que para operar con \(\text{fp} = 1\) necesita \(E_f > V_\phi\) y \(\delta > 0\). ¿Qué signo está invertido?

- **Diagnóstico del error:** En convención motor (\(\mathbf{I}_a\) entrando por el terminal positivo de \(\mathbf{V}_\phi\)), la ley de Kirchhoff es \(\mathbf{V}_\phi = \mathbf{E}_f + j X_s \mathbf{I}_a\), es decir, \(\mathbf{E}_f = \mathbf{V}_\phi - j X_s \mathbf{I}_a\). Por tanto, en un motor síncrono \(\mathbf{E}_f\) **atrasa** a \(\mathbf{V}_\phi\) (\(\delta < 0\)).

---

### Ejercicios propuestos

#### Ejercicio 1 (Nivel 1 · Motor síncrono a factor de potencia unitario)
Un motor síncrono trifásico en \(Y\) de \(400\text{ V}\) (línea) y \(X_s = 1{,}80\ \Omega\)/fase (\(R_a \approx 0\)) consume \(P = 18\text{ kW}\) con factor de potencia \(\text{fp} = 1{,}0\). Calcula la corriente de armadura \(I_a\), la FEM interna por fase \(E_f\) y el ángulo \(\delta\).

<details>
<summary>Ver solución y comprobación</summary>

- **Tensión de fase y corriente:**
  $$V_\phi = \frac{400}{\sqrt{3}} = 230{,}94\text{ V}, \qquad I_a = \frac{18\,000}{\sqrt{3} \cdot 400 \cdot 1{,}0} = 25{,}98\text{ A}\angle 0^\circ$$
- **FEM interna (motor):**
  $$\mathbf{E}_f = \mathbf{V}_\phi - j X_s \mathbf{I}_a = 230{,}94 - j(1{,}80 \cdot 25{,}98) = 230{,}94 - j46{,}77\text{ V}$$
  $$E_f = \sqrt{230{,}94^2 + (-46{,}77)^2} = 235{,}6\text{ V/fase}$$
  $$\delta = \arctan\left(\frac{-46{,}77}{230{,}94}\right) = -11{,}45^\circ$$
- **Comprobación:** \(P = \frac{3 \cdot 230{,}94 \cdot 235{,}6}{1{,}80}\sin(11{,}45^\circ) = 18\,000\text{ W}\).

</details>

#### Ejercicio 2 (Nivel 2 · Sobreexcitación y aporte reactivo)
Un motor síncrono trifásico en \(Y\) conectado a \(480\text{ V}\) (línea) con \(X_s = 1{,}50\ \Omega\)/fase absorbe \(P = 45\text{ kW}\) operando sobreexcitado a \(\text{fp} = 0{,}80\) en **adelanto**. Calcula la magnitud de la FEM interna \(E_f\) requerida y la potencia reactiva capacitiva \(Q\) (en kvar) que entrega a la red.

<details>
<summary>Ver solución y comprobación</summary>

- **Tensión de fase y corriente:**
  $$V_\phi = \frac{480}{\sqrt{3}} = 277{,}13\text{ V}, \qquad I_a = \frac{45\,000}{\sqrt{3} \cdot 480 \cdot 0{,}80} = 67{,}66\text{ A}$$
  $$\mathbf{I}_a = 67{,}66\angle +36{,}87^\circ = 54{,}13 + j40{,}59\text{ A}$$
- **FEM interna:**
  $$\mathbf{E}_f = 277{,}13 - j1{,}50(54{,}13 + j40{,}59) = 338{,}02 - j81{,}19\text{ V}$$
  $$E_f = \sqrt{338{,}02^2 + (-81{,}19)^2} = 347{,}6\text{ V/fase} > V_\phi$$
- **Potencia reactiva entregada:**
  $$Q = 3 V_\phi I_a \sin(36{,}87^\circ) = 3 \cdot 277{,}13 \cdot 67{,}66 \cdot 0{,}60 = 33\,750\text{ var} = 33{,}75\text{ kvar}$$
- **Comprobación:** \(P / \tan(36{,}87^\circ)^{-1} = P \tan(36{,}87^\circ) = 45 \cdot 0{,}75 = 33{,}75\text{ kvar}\).

</details>

#### Ejercicio 3 (Nivel 3 · Servomotor PMSM en marco \(dq\))
Un servomotor PMSM de imanes superficiales (\(L_d = L_q = 2{,}2\text{ mH}\)) tiene \(p = 4\) pares de polos (\(8\) polos), flujo de imán \(\psi_f = 0{,}12\text{ Wb}\) y resistencia estatórica \(R_s = 0{,}25\ \Omega\). Se controla con \(I_d = 0\) e \(I_q = 15\text{ A}\) girando a \(n = 3000\text{ rpm}\). Calcula:
a) El par electromagnético \(T_e\).  
b) Las tensiones \(v_d\), \(v_q\) y la tensión eficaz línea-línea \(V_{LL,\text{rms}}\) requerida en bornes.

<details>
<summary>Ver solución y comprobación</summary>

- **a) Par electromagnético:**
  $$T_e = \frac{3}{2} p \psi_f I_q = 1{,}5 \cdot 4 \cdot 0{,}12 \cdot 15 = 10{,}80\text{ N}\cdot\text{m}$$
- **b) Frecuencia eléctrica y tensiones \(dq\):**
  $$\omega_m = \frac{2\pi \cdot 3000}{60} = 314{,}16\text{ rad/s}, \qquad \omega_e = p \omega_m = 4 \cdot 314{,}16 = 1256{,}64\text{ rad/s}$$
  $$v_d = -\omega_e L_s I_q = -1256{,}64 \cdot (2{,}2 \times 10^{-3}) \cdot 15 = -41{,}47\text{ V}$$
  $$v_q = R_s I_q + \omega_e \psi_f = 0{,}25 \cdot 15 + 1256{,}64 \cdot 0{,}12 = 3{,}75 + 150{,}80 = 154{,}55\text{ V}$$
- **Tensión línea-línea eficaz:**
  $$V_{\text{fase, pico}} = \sqrt{(-41{,}47)^2 + 154{,}55^2} = 160{,}01\text{ V}$$
  $$V_{LL,\text{rms}} = V_{\text{fase, pico}} \frac{\sqrt{3}}{\sqrt{2}} = 160{,}01 \cdot 1{,}2247 = 196{,}0\text{ V}$$
- **Comprobación:** Potencia mecánica \(T_e \omega_m = 10{,}80 \cdot 314{,}16 = 3392{,}9\text{ W}\); potencia eléctrica en \(dq\) (invariante en amplitud): \(\frac{3}{2}(v_d I_d + v_q I_q) = 1{,}5 \cdot 154{,}55 \cdot 15 = 3477{,}3\text{ W}\); diferencia = pérdidas en cobre \(\frac{3}{2} R_s I_q^2 = 1{,}5 \cdot 0{,}25 \cdot 225 = 84{,}4\text{ W}\) (\(3477{,}3 - 84{,}4 = 3392{,}9\text{ W}\)).

</details>

---

### Resumen de fórmulas

| Magnitud | Ecuación | Notas |
|---|---|---|
| Máquina síncrona (generador) | \(\mathbf{E}_f = \mathbf{V}_\phi + jX_s \mathbf{I}_a\) | \(\delta > 0\) |
| Máquina síncrona (motor) | \(\mathbf{V}_\phi = \mathbf{E}_f + jX_s \mathbf{I}_a\) | \(\delta < 0\) |
| Potencia activa síncrona | \(P_{3\phi} = \dfrac{3 V_\phi E_f}{X_s}\sin\delta\) | Máxima en \(\delta = 90^\circ\) |
| Par en PMSM (\(L_d=L_q\)) | \(T_e = \frac{3}{2} p \psi_f I_q\) | \(p\) = pares de polos |

### Bibliografía
- Chapman, S. J. *Máquinas Eléctricas* (5.ª ed.), Cap. 4 y 5: Generadores y motores síncronos.
- Fitzgerald, A. E., Kingsley, C., & Umans, S. D. *Electric Machinery* (7.ª ed.), Cap. 5: Synchronous Machines.
- Krause, P. C., Wasynczuk, O., & Sudhoff, S. D. *Analysis of Electric Machinery and Drive Systems* (3.ª ed.), Cap. 5.

#### Cierre del curso y siguiente paso
Has completado el modelado electromagnético de transformadores, máquinas DC, de inducción y síncronas. El siguiente paso natural en la ruta es el curso [Accionamientos Eléctricos](../accionamientos-electricos/modulo-0.md), donde conectarás estas máquinas a variadores de frecuencia, lazos en cascada y control vectorial FOC.
