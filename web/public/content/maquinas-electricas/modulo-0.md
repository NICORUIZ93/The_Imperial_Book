# Módulo 0: Orientación y Puerta de Entrada

> **Contrato del curso (Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `fisica-em` (leyes de Faraday, Ampère y Lorentz) y `circuitos-ii` (fasores, impedancias complejas, potencia activa/reactiva y sistemas trifásicos balanceados).
> - **Resultado verificable:** Modelar circuitos magnéticos con entrehierro, obtener el circuito equivalente de transformadores monofásicos y trifásicos, y calcular par, velocidad, pérdidas y eficiencia en máquinas DC, de inducción y síncronas bajo carga.
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre la modulación PWM ni el diseño del silicio del inversor (`electronica-potencia`), ni las estrategias de control vectorial en lazo cerrado con variadores (`accionamientos-electricos`).

**Objetivo:** Verificar el dominio de los prerrequisitos (inducción de Faraday, fasores AC, sistemas trifásicos y potencia compleja) mediante un diagnóstico cuantitativo antes de abordar el análisis de máquinas eléctricas.

---

## Mapa del curso

```mermaid
flowchart TD
    M0["Módulo 0: Diagnóstico de entrada (Faraday, fasores, trifásica)"] --> M1["Módulo 1: Circuitos magnéticos y pérdidas en el núcleo"]
    M1 --> M2["Módulo 2: Transformador monofásico (circuito equivalente)"]
    M2 --> M3["Módulo 3: Transformadores trifásicos y autotransformadores"]
    M1 --> M4["Módulo 4: Conversión electromecánica (par y FEM)"]
    M4 --> M5["Módulo 5: Máquinas DC (derivación, serie e imán permanente)"]
    M4 --> M6["Módulo 6: Motor de inducción (deslizamiento y circuito equivalente)"]
    M6 --> M7["Módulo 7: Arranque, frenado y curvas par-velocidad"]
    M4 --> M8["Módulo 8: Máquina síncrona (generadores y PMSM)"]
```

| Módulo | Tema central | Ecuación o concepto clave | Enlace |
|---|---|---|---|
| **0** | Orientación y diagnóstico | Ley de Faraday, fasores y potencia \(3\phi\) | Estás aquí |
| **1** | Circuitos magnéticos e histéresis | \(\mathcal{F} = \Phi \mathcal{R}\), Steinmetz y Foucault | [Módulo 1](/curso/maquinas-electricas/1) |
| **2** | Transformador monofásico | Ensayos de vacío/cortocircuito, regulación y \(\eta\) | [Módulo 2](/curso/maquinas-electricas/2) |
| **3** | Transformadores trifásicos | Grupos \(Dyn11\)/\(Yd1\), desfase \(30^\circ\) y autotransformadores | [Módulo 3](/curso/maquinas-electricas/3) |
| **4** | Conversión electromecánica | \(E_a = K\phi\omega\), \(T = K\phi I_a\) y coenergía | [Módulo 4](/curso/maquinas-electricas/4) |
| **5** | Máquinas DC | Curvas \(T\text{–}\omega\), debilitamiento de campo y regeneración | [Módulo 5](/curso/maquinas-electricas/5) |
| **6** | Motor de inducción trifásico | \(n_s = 120f/p\), \(s\), equivalente Thévenin y \(T_{\text{máx}}\) | [Módulo 6](/curso/maquinas-electricas/6) |
| **7** | Arranque y frenado en inducción | Arranque \(Y/\Delta\), autotransformador, NEMA y clases IE | [Módulo 7](/curso/maquinas-electricas/7) |
| **8** | Máquina síncrona y PMSM | Ángulo \(\delta\), curvas V y \(T = \frac{3}{2}p\psi_f I_q\) | [Módulo 8](/curso/maquinas-electricas/8) |

---

## Diagnóstico inicial (8 preguntas)

Resuelve cada pregunta en papel verificando unidades del SI antes de desplegar la solución. Si obtienes menos de **6/8** aciertos, sigue la ruta de retorno indicada en cada ítem antes de iniciar el [Módulo 1](/curso/maquinas-electricas/1).

### Pregunta 1 · Ley de inducción de Faraday
Una bobina de \(N = 200\) espiras es atravesada por un flujo magnético que varía linealmente desde \(\Phi_1 = 2\text{ mWb}\) hasta \(\Phi_2 = 8\text{ mWb}\) en un intervalo \(\Delta t = 20\text{ ms}\). Calcula la magnitud de la fuerza electromotriz (FEM) inducida promedio en voltios.

<details>
<summary>Ver solución y ruta de retorno</summary>

- **Cálculo:**
  $$|e| = N \frac{|\Delta \Phi|}{\Delta t} = 200 \cdot \frac{(8 - 2) \times 10^{-3}\text{ Wb}}{20 \times 10^{-3}\text{ s}} = 200 \cdot 0{,}3\text{ Wb/s} = 60{,}0\text{ V}$$
- **Ruta de retorno:** Si fallaste en el factor de espiras o en el prefijo \(\text{mWb} = 10^{-3}\text{ Wb}\), repasa ley de Faraday-Lenz en `fisica-em` antes de entrar al [Módulo 1](/curso/maquinas-electricas/1).

</details>

### Pregunta 2 · Impedancia compleja y potencia activa monofásica
Se aplica una tensión senoidal de valor eficaz \(V = 230\angle 0^\circ\text{ V}\) a una carga inductiva de impedancia \(Z = 10 + j10\ \Omega\). Calcula la magnitud de la corriente \(|I|\) y la potencia activa \(P\) disipada.

<details>
<summary>Ver solución y ruta de retorno</summary>

- **Cálculo:**
  $$|Z| = \sqrt{10^2 + 10^2} = 14{,}142\ \Omega$$
  $$|I| = \frac{V}{|Z|} = \frac{230}{14{,}142} = 16{,}26\text{ A}$$
  $$P = |I|^2 R = (16{,}2635)^2 \cdot 10 = 2645\text{ W}$$
- **Comprobación:** \(\cos\theta = 10/14{,}142 = 0{,}7071\); \(P = V I \cos\theta = 230 \cdot 16{,}2635 \cdot 0{,}7071 = 2645\text{ W}\).
- **Ruta de retorno:** Si confundiste \(P\) con la potencia aparente \(S = V I\), repasa fasores y triángulo de potencias en `circuitos-ii`.

</details>

### Pregunta 3 · Sistemas trifásicos balanceados (tensión de línea vs. fase)
Una carga trifásica conectada en estrella (\(Y\)) se alimenta desde una red de \(V_L = 400\text{ V}\) (valor eficaz línea-línea) y consume una corriente de línea \(I_L = 15\text{ A}\) con factor de potencia \(\cos\varphi = 0{,}85\) en atraso. Calcula la tensión de fase \(V_{\text{fase}}\) y la potencia activa total \(P_{3\phi}\).

<details>
<summary>Ver solución y ruta de retorno</summary>

- **Cálculo:**
  $$V_{\text{fase}} = \frac{V_L}{\sqrt{3}} = \frac{400}{\sqrt{3}} = 230{,}94\text{ V}$$
  $$P_{3\phi} = \sqrt{3}\, V_L I_L \cos\varphi = \sqrt{3} \cdot 400 \cdot 15 \cdot 0{,}85 = 8833{,}5\text{ W} \approx 8{,}83\text{ kW}$$
- **Ruta de retorno:** Repasa relaciones estrella/triángulo en `circuitos-ii`; serán indispensables en el [Módulo 3](/curso/maquinas-electricas/3) y el [Módulo 6](/curso/maquinas-electricas/6).

</details>

### Pregunta 4 · Corrección del factor de potencia
Una instalación consume \(P = 12\text{ kW}\) con un factor de potencia \(\text{fp}_1 = 0{,}75\) inductivo. ¿Cuánta potencia reactiva capacitiva \(Q_c\) (en kvar) debe aportar un banco de condensadores en paralelo para elevar el factor de potencia a \(\text{fp}_2 = 0{,}95\) inductivo?

<details>
<summary>Ver solución y ruta de retorno</summary>

- **Cálculo:**
  $$\theta_1 = \arccos(0{,}75) = 41{,}41^\circ \implies \tan\theta_1 = 0{,}8819$$
  $$\theta_2 = \arccos(0{,}95) = 18{,}19^\circ \implies \tan\theta_2 = 0{,}3287$$
  $$Q_c = P(\tan\theta_1 - \tan\theta_2) = 12\,000 \cdot (0{,}8819 - 0{,}3287) = 6638{,}8\text{ var} \approx 6{,}64\text{ kvar}$$
- **Ruta de retorno:** Si no recordabas \(Q = P\tan\theta\), repasa corrección del factor de potencia en `circuitos-ii`; lo usarás en máquinas síncronas ([Módulo 8](/curso/maquinas-electricas/8)).

</details>

### Pregunta 5 · Fuerza magnética de Lorentz
Un conductor rectilíneo de longitud activa \(l = 0{,}30\text{ m}\) transporta una corriente \(I = 25\text{ A}\) perpendicularmente a un campo magnético uniforme de densidad de flujo \(B = 0{,}80\text{ T}\). ¿Cuál es la magnitud de la fuerza electromagnética sobre el conductor?

<details>
<summary>Ver solución y ruta de retorno</summary>

- **Cálculo:**
  $$F = B I l \sin(90^\circ) = 0{,}80\text{ T} \cdot 25\text{ A} \cdot 0{,}30\text{ m} = 6{,}0\text{ N}$$
- **Ruta de retorno:** Repasa fuerza de Lorentz en `fisica-em`; es la base directa del par motor en el [Módulo 4](/curso/maquinas-electricas/4).

</details>

### Pregunta 6 · Energía almacenada en un campo magnético
Un inductor lineal de inductancia \(L = 40\text{ mH}\) conduce una corriente estacionaria \(I = 10\text{ A}\). ¿Cuánta energía magnética almacena?

<details>
<summary>Ver solución y ruta de retorno</summary>

- **Cálculo:**
  $$W_m = \frac{1}{2} L I^2 = \frac{1}{2} \cdot (40 \times 10^{-3}\text{ H}) \cdot (10\text{ A})^2 = 2{,}0\text{ J}$$
- **Ruta de retorno:** Repasa inductancia y energía magnética en `fisica-em` antes de estudiar reluctancia y coenergía en el [Módulo 1](/curso/maquinas-electricas/1) y el [Módulo 4](/curso/maquinas-electricas/4).

</details>

### Pregunta 7 · Sentido de la corriente inducida (Ley de Lenz)
Si el flujo magnético que atraviesa una espira en cortocircuito aumenta hacia la derecha, ¿en qué sentido apunta el campo magnético generado por la corriente inducida en la espira?

<details>
<summary>Ver solución y ruta de retorno</summary>

- **Respuesta:** Apunta **hacia la izquierda**, oponiéndose al incremento del flujo externo (ley de Lenz, signo negativo en \(e = -N\,\mathrm{d}\Phi/\mathrm{d}t\)).
- **Ruta de retorno:** Este principio explica por qué un transformador bajo carga demanda corriente primaria y por qué el rotor de inducción gira persiguiendo al estator ([Módulo 2](/curso/maquinas-electricas/2) y [Módulo 6](/curso/maquinas-electricas/6)).

</details>

### Pregunta 8 · Potencia mecánica rotacional
Un eje gira a \(n = 1500\text{ rpm}\) entregando un par mecánico \(T = 20\text{ N}\cdot\text{m}\). ¿Cuál es la potencia mecánica en vatios y en kilovatios?

<details>
<summary>Ver solución y ruta de retorno</summary>

- **Cálculo:**
  $$\omega_m = \frac{2\pi n}{60} = \frac{2\pi \cdot 1500}{60} = 157{,}08\text{ rad/s}$$
  $$P_m = T \omega_m = 20\text{ N}\cdot\text{m} \cdot 157{,}08\text{ rad/s} = 3141{,}6\text{ W} \approx 3{,}14\text{ kW}$$
- **Ruta de retorno:** Nunca multipliques \(T\) por rpm directamente sin convertir a \(\text{rad/s}\) (\(\omega_m = 2\pi n / 60\)). Esta conversión aparece en todos los módulos de motores ([Módulo 4](/curso/maquinas-electricas/4) al [Módulo 8](/curso/maquinas-electricas/8)).

</details>

---

## Criterio de avance
- **6 a 8 aciertos:** Estás listo para comenzar el [Módulo 1: Circuitos magnéticos, histéresis y pérdidas en el núcleo](/curso/maquinas-electricas/1).
- **Menos de 6 aciertos:** Refuerza los temas fallados según las rutas de retorno indicadas antes de avanzar.
