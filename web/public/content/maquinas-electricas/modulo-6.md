# Módulo 6: Motor de inducción trifásico: deslizamiento y circuito equivalente

**Objetivo:** Comprender el campo magnético giratorio (\(n_s = 120f/p\)) y el deslizamiento \(s\), construir el circuito equivalente por fase del motor de inducción trifásico mediante Thévenin, y calcular el flujo de potencias (\(P_{\text{ag}}, P_{\text{cu2}}, P_{\text{conv}}, P_{\text{sal}}\)), el par inducido y el par máximo.

#### Problema de apertura
Un motor de inducción de \(400\text{ V}\), \(50\text{ Hz}\) y \(4\) polos nunca gira exactamente a \(1500\text{ rpm}\) cuando entrega par en el eje; gira, por ejemplo, a \(1447{,}5\text{ rpm}\). ¿Por qué desaparecería el par electromagnético si el rotor alcanzara la velocidad síncrona, y cómo se modela esa diferencia de velocidades dentro de una resistencia ficticia en el circuito equivalente?

---

### Marco teórico

#### 1. Velocidad síncrona y deslizamiento (\(s\))
Las corrientes trifásicas equilibradas de frecuencia \(f\) en un estator de \(p\) polos producen un campo magnético giratorio de velocidad síncrona:

$$n_s = \frac{120 f}{p} \quad [\text{rpm}], \qquad \omega_s = \frac{2\pi n_s}{60} \quad [\text{rad/s}]$$

Si el rotor gira a velocidad mecánica \(n\) (\(\omega_m\)), el **deslizamiento** \(s\) es la velocidad relativa normalizada:

$$s = \frac{n_s - n}{n_s} = \frac{\omega_s - \omega_m}{\omega_s}$$

La frecuencia de las corrientes inducidas en el rotor es \(f_r = s f\). En arranque (\(n = 0\)), \(s = 1\); en vacío ideal (\(n \approx n_s\)), \(s \to 0\).

#### 2. Circuito equivalente por fase y balance de potencias
Refiriendo las magnitudes del rotor al estator (\(R_2', X_2', I_2'\)), el movimiento mecánico se representa mediante una resistencia total rotórica \(R_2'/s = R_2' + R_2'\frac{1-s}{s}\), donde \(R_2'\) disipa las pérdidas en el cobre del rotor y \(R_2'\frac{1-s}{s}\) representa la potencia mecánica convertida:

```mermaid
flowchart LR
    PE["P_ent = 3*V1*I1*cos(phi)"] -->|"Restar P_cu1 + P_fe"| PAG["P_ag (entrehierro)"]
    PAG -->|"P_cu2 = s * P_ag"| CU2["Pérdidas cobre rotor"]
    PAG -->|"P_conv = (1 - s) * P_ag"| PCONV["P_conv = T_ind * omega_m"]
    PCONV -->|"Restar P_rot"| PSAL["P_sal (útil en el eje)"]
```

Las relaciones clave del flujo de potencias son:

$$P_{\text{ag}} = 3 (I_2')^2 \frac{R_2'}{s}, \qquad P_{\text{cu2}} = s P_{\text{ag}}, \qquad P_{\text{conv}} = (1 - s) P_{\text{ag}}, \qquad T_{\text{ind}} = \frac{P_{\text{conv}}}{\omega_m} = \frac{P_{\text{ag}}}{\omega_s}$$

#### 3. Equivalente Thévenin, par inducido y par máximo
Sustituyendo la fuente \(V_{\phi}\), la impedancia del estator \(R_1 + jX_1\) y la rama magnetizante \(jX_m\) por su equivalente Thévenin (\(V_{\text{th}}, R_{\text{th}}, X_{\text{th}}\)):

$$V_{\text{th}} = V_\phi \frac{jX_m}{R_1 + j(X_1 + X_m)}, \qquad Z_{\text{th}} = R_{\text{th}} + jX_{\text{th}} = \frac{jX_m (R_1 + jX_1)}{R_1 + j(X_1 + X_m)}$$

El par inducido en función del deslizamiento es:

$$T_{\text{ind}}(s) = \frac{3 V_{\text{th}}^2 (R_2'/s)}{\omega_s \left[\left(R_{\text{th}} + \dfrac{R_2'}{s}\right)^2 + (X_{\text{th}} + X_2')^2\right]}$$

El **par máximo** (\(T_{\text{máx}}\)) ocurre en el deslizamiento \(s_{\text{máx}}\) y es **independiente de \(R_2'\)**:

$$s_{\text{máx}} = \frac{R_2'}{\sqrt{R_{\text{th}}^2 + (X_{\text{th}} + X_2')^2}}, \qquad T_{\text{máx}} = \frac{3 V_{\text{th}}^2}{2 \omega_s \left[R_{\text{th}} + \sqrt{R_{\text{th}}^2 + (X_{\text{th}} + X_2')^2}\right]}$$

---

### Ejemplo resuelto

Un motor de inducción trifásico conectado en estrella (\(Y\)) de \(400\text{ V}\) (línea), \(50\text{ Hz}\) y \(4\) polos tiene los siguientes parámetros por fase: \(R_1 = 0{,}60\ \Omega\), \(X_1 = 1{,}10\ \Omega\), \(R_2' = 0{,}45\ \Omega\), \(X_2' = 1{,}10\ \Omega\) y \(X_m = 35{,}0\ \Omega\) (\(R_c \to \infty\)). Si opera a \(s = 0{,}035\) con pérdidas rotacionales \(P_{\text{rot}} = 300\text{ W}\), calcula:
a) El equivalente Thévenin (\(|V_{\text{th}}|, R_{\text{th}}, X_{\text{th}}\)).  
b) La corriente rotórica \(I_2'\), la potencia en el entrehierro \(P_{\text{ag}}\) y el par inducido \(T_{\text{ind}}\).  
c) La potencia útil \(P_{\text{sal}}\), el deslizamiento máximo \(s_{\text{máx}}\) y el par máximo \(T_{\text{máx}}\).

**Solución paso a paso:**

1. **Magnitudes base y equivalente Thévenin:**
   $$V_\phi = \frac{400}{\sqrt{3}} = 230{,}94\text{ V}, \qquad n_s = \frac{120 \cdot 50}{4} = 1500\text{ rpm} \implies \omega_s = \frac{2\pi \cdot 1500}{60} = 157{,}08\text{ rad/s}$$
   $$|V_{\text{th}}| = 230{,}94 \cdot \left|\frac{j35{,}0}{0{,}60 + j(1{,}10 + 35{,}0)}\right| = 223{,}87\text{ V}$$
   $$Z_{\text{th}} = \frac{j35{,}0(0{,}60 + j1{,}10)}{0{,}60 + j36{,}10} = 0{,}5638 + j1{,}0759\ \Omega \quad (R_{\text{th}} = 0{,}5638\ \Omega,\ X_{\text{th}} = 1{,}0759\ \Omega)$$

2. **Corriente rotórica, potencia en el entrehierro y par inducido (\(s = 0{,}035\)):**
   $$\frac{R_2'}{s} = \frac{0{,}45}{0{,}035} = 12{,}857\ \Omega$$
   $$I_2' = \frac{223{,}87}{\sqrt{(0{,}5638 + 12{,}857)^2 + (1{,}0759 + 1{,}10)^2}} = \frac{223{,}87}{13{,}596} = 16{,}47\text{ A}$$
   $$P_{\text{ag}} = 3 (16{,}47)^2 \cdot 12{,}857 = 10\,457{,}6\text{ W}$$
   $$T_{\text{ind}} = \frac{P_{\text{ag}}}{\omega_s} = \frac{10\,457{,}6}{157{,}08} = 66{,}57\text{ N}\cdot\text{m}$$

3. **Potencia útil, par máximo y comprobación:**
   $$P_{\text{conv}} = (1 - 0{,}035) \cdot 10\,457{,}6 = 10\,091{,}5\text{ W} \implies P_{\text{sal}} = 10\,091{,}5 - 300 = 9791{,}5\text{ W} \approx 9{,}79\text{ kW}$$
   $$s_{\text{máx}} = \frac{0{,}45}{\sqrt{0{,}5638^2 + (1{,}0759 + 1{,}10)^2}} = \frac{0{,}45}{2{,}2478} = 0{,}2002 \quad (n = 1199{,}7\text{ rpm})$$
   $$T_{\text{máx}} = \frac{3 (223{,}87)^2}{2 \cdot 157{,}08 \cdot (0{,}5638 + 2{,}2478)} = 170{,}23\text{ N}\cdot\text{m}$$
   **Comprobación:** La reserva de par es \(T_{\text{máx}} / T_{\text{ind}} = 170{,}23 / 66{,}57 = 2{,}56\), un margen típico de diseño industrial (\(2{,}0\text{–}3{,}0\)).

---

### Práctica guiada (predice antes de desplegar)

Si insertamos resistencias externas en el rotor de un motor de inducción de rotor devanado (duplicando \(R_2'\)), ¿qué ocurre con el **valor** del par máximo \(T_{\text{máx}}\) y con el **deslizamiento** \(s_{\text{máx}}\) al que se produce?

<details>
<summary>Comprobar predicción</summary>

- **\(T_{\text{máx}}\) no cambia**, porque la expresión de \(T_{\text{máx}}\) no contiene \(R_2'\).
- **\(s_{\text{máx}}\) se duplica**, desplazando la curva par-velocidad hacia velocidades más bajas (deslizamientos mayores), lo que permite aumentar el par de arranque (\(s = 1\)) sin aumentar la corriente.

</details>

---

### Detecta el error

En el ejemplo anterior (\(s = 0{,}035\)), un estudiante calcula el par inducido dividiendo \(P_{\text{ag}} = 10\,457{,}6\text{ W}\) entre la velocidad mecánica \(\omega_m = (1 - s)\omega_s = 151{,}58\text{ rad/s}\), obteniendo \(T_{\text{ind}} = 68{,}99\text{ N}\cdot\text{m}\) en lugar de \(66{,}57\text{ N}\cdot\text{m}\). ¿Dónde está el fallo?

- **Diagnóstico del error:** Mezcló las potencias del balance: \(T_{\text{ind}} = P_{\text{ag}} / \omega_s\) (potencia del entrehierro entre velocidad **síncrona**), o bien \(T_{\text{ind}} = P_{\text{conv}} / \omega_m\) (potencia **convertida** entre velocidad **mecánica**). Dividir \(P_{\text{ag}}\) entre \(\omega_m\) ignora las pérdidas en el cobre del rotor (\(P_{\text{cu2}} = s P_{\text{ag}}\)) y sobrestima el par.

---

### Ejercicios propuestos

#### Ejercicio 1 (Nivel 1 · Deslizamiento y frecuencia rotórica)
Un motor de inducción trifásico de \(6\) polos alimentado a \(60\text{ Hz}\) gira a plena carga a \(n = 1152\text{ rpm}\). Calcula la velocidad síncrona \(n_s\), el deslizamiento \(s\) (en porcentaje) y la frecuencia de las corrientes inducidas en el rotor \(f_r\).

<details>
<summary>Ver solución y comprobación</summary>

- **Velocidad síncrona:** \(n_s = \frac{120 \cdot 60}{6} = 1200\text{ rpm}\).
- **Deslizamiento:** \(s = \frac{1200 - 1152}{1200} = 0{,}040 = 4{,}0\%\).
- **Frecuencia rotórica:** \(f_r = s f = 0{,}040 \cdot 60 = 2{,}40\text{ Hz}\).
- **Comprobación:** \(n = n_s(1 - s) = 1200(1 - 0{,}040) = 1152\text{ rpm}\).

</details>

#### Ejercicio 2 (Nivel 2 · Balance de potencias y eficiencia)
Un motor de inducción absorbe \(P_{\text{ent}} = 18{,}5\text{ kW}\) de la red cuando opera con deslizamiento \(s = 0{,}04\). Las pérdidas en el cobre del estator son \(P_{\text{cu1}} = 520\text{ W}\), las pérdidas en el hierro \(P_{\text{fe}} = 380\text{ W}\) y las pérdidas rotacionales (fricción y ventilación) \(P_{\text{rot}} = 250\text{ W}\). Calcula \(P_{\text{ag}}\), \(P_{\text{cu2}}\), \(P_{\text{conv}}\), \(P_{\text{sal}}\) y la eficiencia \(\eta\).

<details>
<summary>Ver solución y comprobación</summary>

- **Potencia en el entrehierro:**
  $$P_{\text{ag}} = P_{\text{ent}} - P_{\text{cu1}} - P_{\text{fe}} = 18\,500 - 520 - 380 = 17\,600\text{ W}$$
- **Pérdidas en el cobre del rotor y potencia convertida:**
  $$P_{\text{cu2}} = s P_{\text{ag}} = 0{,}04 \cdot 17\,600 = 704\text{ W}$$
  $$P_{\text{conv}} = (1 - s) P_{\text{ag}} = 0{,}96 \cdot 17\,600 = 16\,896\text{ W}$$
- **Potencia útil y eficiencia:**
  $$P_{\text{sal}} = 16\,896 - 250 = 16\,646\text{ W} \approx 16{,}65\text{ kW}$$
  $$\eta = \frac{16\,646}{18\,500} \times 100\% = 89{,}98\%$$
- **Comprobación:** Suma de pérdidas \(= 520 + 380 + 704 + 250 = 1854\text{ W}\); \(P_{\text{ent}} - \sum P_{\text{pérd}} = 18\,500 - 1854 = 16\,646\text{ W} = P_{\text{sal}}\).

</details>

#### Ejercicio 3 (Nivel 3 · Par de arranque en circuito Thévenin)
Utilizando los parámetros Thévenin del ejemplo resuelto (\(|V_{\text{th}}| = 223{,}87\text{ V}\), \(R_{\text{th}} = 0{,}5638\ \Omega\), \(X_{\text{th}} = 1{,}0759\ \Omega\), \(R_2' = 0{,}45\ \Omega\), \(X_2' = 1{,}10\ \Omega\), \(\omega_s = 157{,}08\text{ rad/s}\)), calcula la corriente de arranque rotórica \(I_{2,\text{arr}}'\), el par de arranque \(T_{\text{arr}}\) (\(s = 1\)) y la relación \(T_{\text{máx}} / T_{\text{arr}}\).

<details>
<summary>Ver solución y comprobación</summary>

- **Corriente de arranque (\(s = 1 \implies R_2'/s = 0{,}45\ \Omega\)):**
  $$I_{2,\text{arr}}' = \frac{223{,}87}{\sqrt{(0{,}5638 + 0{,}45)^2 + (1{,}0759 + 1{,}10)^2}} = \frac{223{,}87}{2{,}4005} = 93{,}26\text{ A}$$
- **Par de arranque:**
  $$T_{\text{arr}} = \frac{3 (93{,}26)^2 \cdot 0{,}45}{157{,}08} = 74{,}75\text{ N}\cdot\text{m}$$
- **Relación con el par máximo (\(T_{\text{máx}} = 170{,}23\text{ N}\cdot\text{m}\)):**
  $$\frac{T_{\text{máx}}}{T_{\text{arr}}} = \frac{170{,}23}{74{,}75} = 2{,}28$$
- **Comprobación:** \(I_{2,\text{arr}}' / I_{2,\text{nom}}' = 93{,}26 / 16{,}47 = 5{,}66\times\), consistente con una corriente de arranque directa de \(5\text{–}7\) veces la nominal.

</details>

---

### Resumen de fórmulas

| Magnitud | Ecuación | Unidades SI |
|---|---|---|
| Velocidad síncrona | \(n_s = 120 f / p\) | \(\text{rpm}\) |
| Deslizamiento | \(s = (n_s - n)/n_s\) | adimensional |
| Par inducido | \(T_{\text{ind}} = \dfrac{P_{\text{ag}}}{\omega_s} = \dfrac{P_{\text{conv}}}{\omega_m}\) | \(\text{N}\cdot\text{m}\) |
| Deslizamiento de par máximo | \(s_{\text{máx}} = \dfrac{R_2'}{\sqrt{R_{\text{th}}^2 + (X_{\text{th}} + X_2')^2}}\) | adimensional |

### Bibliografía
- Chapman, S. J. *Máquinas Eléctricas* (5.ª ed.), Cap. 6: Motores de inducción.
- Fitzgerald, A. E., Kingsley, C., & Umans, S. D. *Electric Machinery* (7.ª ed.), Cap. 6: Polyphase Induction Machines.
- Krause, P. C., Wasynczuk, O., & Sudhoff, S. D. *Analysis of Electric Machinery and Drive Systems* (3.ª ed.), Cap. 6.

#### Puente al siguiente módulo
Ahora que conocemos la curva \(T(s)\) y la elevada corriente de arranque (\(5\text{–}7\, I_n\)), el [Módulo 7: Arranque, frenado y curvas par-velocidad de motores de inducción](/curso/maquinas-electricas/7) analiza cómo reducir la corriente de irrupción, frenar la máquina y seleccionar su clase NEMA/IEC.
