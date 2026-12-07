# Módulo 5: Máquinas de corriente continua (DC): derivación, serie e imán permanente

**Objetivo:** Analizar las características par-velocidad de los motores DC de imán permanente, excitación independiente/derivación y excitación serie, así como el control por tensión de armadura, debilitamiento de campo y frenado regenerativo.

#### Problema de apertura
Un motor DC de tracción necesita entregar un par elevado en el arranque desde velocidad cero, pero también superar su velocidad nominal cuando la carga disminuye. ¿Por qué el control por tensión de armadura mantiene el par constante hasta la velocidad base mientras que el debilitamiento de campo permite subir de velocidad a costa de reducir el par disponible?

---

### Marco teórico

#### 1. Ecuación par-velocidad en derivación e imán permanente (PMDC)
Combinando \(V_t = E_a + I_a R_a\), \(E_a = K\phi\omega_m\) y \(T_{\text{ind}} = K\phi I_a\), se obtiene la recta característica velocidad-par:

$$\omega_m = \frac{V_t}{K\phi} - \frac{R_a}{(K\phi)^2} T_{\text{ind}}$$

- **Motor PMDC:** El flujo \(\phi\) es fijo (imanes permanentes), por lo que \(K\phi = K_e = K_t\) es constante. La velocidad solo se controla variando \(V_t\).
- **Motor derivación / excitación independiente:** Se puede regular \(V_t\) (zona de **par constante**, desde \(0\) hasta \(\omega_{\text{base}}\)) o reducir la corriente de campo \(I_f\) para disminuir \(\phi\) (zona de **debilitamiento de campo** o potencia constante, \(\omega_m > \omega_{\text{base}}\)).

#### 2. Motor DC serie
El devanado de campo está en serie con la armadura (\(I_f = I_a\)). En la zona lineal del hierro, \(\phi = c I_a\), por lo que \(K\phi = k I_a\):

$$T_{\text{ind}} = k I_a^2, \qquad \omega_m = \frac{V_t}{\sqrt{k T_{\text{ind}}}} - \frac{R_a + R_s}{k}$$

El par crece cuadráticamente con la corriente (ideal para tracción y arranque pesado), pero **en vacío (\(T \to 0\)) la velocidad tiende a infinito** (peligro de embalamiento mecánico).

#### 3. Frenado regenerativo
Cuando una carga arrastra al motor por encima de su velocidad en vacío (\(\omega_m > V_t / (K\phi)\)), la fuerza contra-FEM supera a la tensión de la fuente (\(E_a > V_t\)):

$$I_a = \frac{V_t - E_a}{R_a} < 0$$

La corriente se invierte, el par electromagnético \(T_{\text{ind}} = K\phi I_a\) se vuelve **frenante** (opuesto al giro) y la máquina devuelve potencia eléctrica \(P_{\text{dev}} = V_t |I_a|\) a la fuente o bus DC.

---

### Ejemplo resuelto

Un motor DC de excitación independiente de \(240\text{ V}\) tiene \(R_a = 0{,}25\ \Omega\) y opera inicialmente con \(K\phi_1 = 1{,}40\text{ V}\cdot\text{s/rad}\), absorbiendo \(I_{a1} = 40\text{ A}\).
a) Calcula la velocidad en rpm y el par inducido \(T_{\text{ind}}\).  
b) Si se debilita el flujo en un \(20\%\) (\(\phi_2 = 0{,}80\,\phi_1\)) manteniendo el par de carga constante (\(T_{\text{ind}} = \text{cte}\)), calcula la nueva corriente \(I_{a2}\) y la nueva velocidad \(n_2\).

**Solución paso a paso:**

1. **Punto de operación inicial:**
   $$E_{a1} = V_t - I_{a1} R_a = 240 - 40 \cdot 0{,}25 = 230{,}0\text{ V}$$
   $$\omega_{m1} = \frac{E_{a1}}{K\phi_1} = \frac{230{,}0}{1{,}40} = 164{,}29\text{ rad/s} \implies n_1 = \frac{164{,}29 \cdot 60}{2\pi} = 1568{,}8\text{ rpm}$$
   $$T_{\text{ind}} = K\phi_1 I_{a1} = 1{,}40 \cdot 40 = 56{,}0\text{ N}\cdot\text{m}$$

2. **Debilitamiento de campo (\(\phi_2 = 0{,}80\,\phi_1 \implies K\phi_2 = 0{,}80 \cdot 1{,}40 = 1{,}12\text{ V}\cdot\text{s/rad}\)):**
   Al mantenerse el par constante, la corriente de armadura debe subir:
   $$I_{a2} = \frac{T_{\text{ind}}}{K\phi_2} = \frac{56{,}0}{1{,}12} = 50{,}0\text{ A}$$
   $$E_{a2} = 240 - 50{,}0 \cdot 0{,}25 = 227{,}5\text{ V}$$
   $$\omega_{m2} = \frac{227{,}5}{1{,}12} = 203{,}13\text{ rad/s} \implies n_2 = \frac{203{,}13 \cdot 60}{2\pi} = 1939{,}7\text{ rpm}$$

3. **Comprobación:** Al reducir \(\phi\) en \(20\%\), la velocidad aumenta aproximadamente un \(25\%\) (\(1/0{,}80 = 1{,}25\), descontando la ligera caída extra en \(R_a\)).

---

### Práctica guiada (predice antes de desplegar)

Si un motor DC serie pierde accidentalmente su acoplamiento mecánico (correa rota, \(T_{\text{carga}} \approx 0\)), ¿por qué es mucho más peligroso que en un motor DC en derivación?

<details>
<summary>Comprobar predicción</summary>

En el motor derivación, \(\phi\) es fijo, por lo que al caer la carga a cero la velocidad se limita a \(\omega_0 = V_t/(K\phi)\). En el motor serie, al caer \(T \to 0\), también cae \(I_a \to 0\) y con ella el flujo \(\phi \to 0\), haciendo que \(\omega_m \approx V_t / (k I_a)\) crezca sin límite hasta destruir el rotor por fuerza centrífuga.

</details>

---

### Detecta el error

Para frenar un motor DC en derivación de \(240\text{ V}\), un operario abre repentinamente el circuito de campo (\(I_f = 0\)) mientras deja conectada la armadura. ¿Por qué esta maniobra es catastrófica?

- **Diagnóstico del error:** Si se abre el campo (\(\phi \to \phi_{\text{remanente}} \approx 0\)), la fuerza contra-FEM \(E_a = K\phi\omega_m\) cae casi a cero y el motor tiende a embalarse a la vez que la corriente de armadura \(I_a \approx V_t / R_a\) se dispara a valores de cortocircuito. Nunca se debe perder la excitación de campo con la armadura energizada.

---

### Ejercicios propuestos

#### Ejercicio 1 (Nivel 1 · Motor DC de imán permanente)
Un motor PMDC de \(48\text{ V}\) tiene \(R_a = 0{,}18\ \Omega\) y constante \(K_e = K_t = 0{,}22\text{ N}\cdot\text{m/A}\). Si mueve una carga que exige \(T = 4{,}4\text{ N}\cdot\text{m}\) (desprecia pérdidas rotacionales), calcula la corriente \(I_a\), la velocidad en rpm y la corriente de arranque a rotor bloqueado (\(I_{\text{arr}}\)).

<details>
<summary>Ver solución y comprobación</summary>

- **Corriente:** \(I_a = \frac{T}{K_t} = \frac{4{,}4}{0{,}22} = 20{,}0\text{ A}\).
- **FCEM y velocidad:**
  $$E_a = 48 - 20{,}0 \cdot 0{,}18 = 44{,}4\text{ V}$$
  $$\omega_m = \frac{44{,}4}{0{,}22} = 201{,}82\text{ rad/s} \implies n = \frac{201{,}82 \cdot 60}{2\pi} = 1927{,}2\text{ rpm}$$
- **Corriente de arranque (\(\omega_m = 0\)):** \(I_{\text{arr}} = \frac{48}{0{,}18} = 266{,}7\text{ A}\).
- **Comprobación:** \(P_{\text{ent}} = 48 \cdot 20 = 960\text{ W}\); \(P_{\text{cu}} = 20^2 \cdot 0{,}18 = 72\text{ W}\); \(T\omega_m = 4{,}4 \cdot 201{,}82 = 888\text{ W}\); suma \(= 888 + 72 = 960\text{ W}\).

</details>

#### Ejercicio 2 (Nivel 2 · Motor DC serie)
Un motor DC serie conectado a \(V_t = 220\text{ V}\) tiene resistencia total \(R_a + R_s = 0{,}60\ \Omega\) y constante de magnetización lineal \(k = 0{,}045\text{ H}\) (\(K\phi = k I_a\)). Cuando absorbe \(I_a = 25\text{ A}\), calcula el par inducido \(T_{\text{ind}}\) y la velocidad en rpm.

<details>
<summary>Ver solución y comprobación</summary>

- **Par inducido:**
  $$T_{\text{ind}} = k I_a^2 = 0{,}045 \cdot 25^2 = 28{,}125\text{ N}\cdot\text{m}$$
- **FCEM y velocidad:**
  $$E_a = 220 - 25 \cdot 0{,}60 = 205{,}0\text{ V}$$
  $$\omega_m = \frac{E_a}{k I_a} = \frac{205{,}0}{0{,}045 \cdot 25} = \frac{205{,}0}{1{,}125} = 182{,}22\text{ rad/s} \implies n = \frac{182{,}22 \cdot 60}{2\pi} = 1740{,}1\text{ rpm}$$
- **Comprobación:** \(T_{\text{ind}} \omega_m = 28{,}125 \cdot 182{,}22 = 5125\text{ W} = E_a I_a = 205 \cdot 25\).

</details>

#### Ejercicio 3 (Nivel 3 · Frenado regenerativo)
El motor DC en derivación de una grúa opera a \(V_t = 240\text{ V}\) con \(R_a = 0{,}30\ \Omega\) y \(K\phi = 1{,}50\text{ V}\cdot\text{s/rad}\). Al descender una carga pesada, la máquina es arrastrada a \(n = 1650\text{ rpm}\). Calcula la corriente \(I_a\), el par de frenado electromagnético y la potencia eléctrica devuelta a la fuente.

<details>
<summary>Ver solución y comprobación</summary>

- **Velocidad angular y FCEM:**
  $$\omega_m = \frac{2\pi \cdot 1650}{60} = 172{,}79\text{ rad/s}$$
  $$E_a = 1{,}50 \cdot 172{,}79 = 259{,}18\text{ V} > 240\text{ V}$$
- **Corriente (negativa = regeneración):**
  $$I_a = \frac{240 - 259{,}18}{0{,}30} = -63{,}94\text{ A}$$
- **Par de frenado y potencia devuelta:**
  $$|T_{\text{freno}}| = K\phi |I_a| = 1{,}50 \cdot 63{,}94 = 95{,}91\text{ N}\cdot\text{m}$$
  $$P_{\text{dev}} = V_t |I_a| = 240 \cdot 63{,}94 = 15\,345\text{ W} \approx 15{,}35\text{ kW}$$
- **Comprobación:** Potencia mecánica entrante \(T\omega_m = 95{,}91 \cdot 172{,}79 = 16\,572\text{ W}\); pérdidas en cobre \(63{,}94^2 \cdot 0{,}30 = 1227\text{ W}\); potencia neta devuelta \(= 16\,572 - 1227 = 15\,345\text{ W}\).

</details>

---

### Resumen de fórmulas

| Régimen / Tipo | Ecuación | Notas |
|---|---|---|
| Recta \(\omega\text{–}T\) (PMDC / derivación) | \(\omega_m = \dfrac{V_t}{K\phi} - \dfrac{R_a}{(K\phi)^2} T_{\text{ind}}\) | \(\phi\) constante si \(I_f = \text{cte}\) |
| Motor serie (zona lineal) | \(T_{\text{ind}} = k I_a^2,\quad E_a = k I_a \omega_m\) | No operar en vacío |
| Frenado regenerativo | \(E_a > V_t \implies I_a = \dfrac{V_t - E_a}{R_a} < 0\) | \(P_{\text{dev}} = V_t |I_a|\) |

### Bibliografía
- Chapman, S. J. *Máquinas Eléctricas* (5.ª ed.), Cap. 8: Motores y generadores de CD.
- Fitzgerald, A. E., Kingsley, C., & Umans, S. D. *Electric Machinery* (7.ª ed.), Cap. 7: DC Machines.
- Krause, P. C., Wasynczuk, O., & Sudhoff, S. D. *Analysis of Electric Machinery and Drive Systems* (3.ª ed.), Cap. 2.

#### Puente al siguiente módulo
Las máquinas DC requieren escobillas y conmutador mecánico. En el [Módulo 6: Motor de inducción trifásico: deslizamiento y circuito equivalente](/curso/maquinas-electricas/6) pasamos a la máquina industrial más robusta y extendida: el motor asíncrono jaula de ardilla.
