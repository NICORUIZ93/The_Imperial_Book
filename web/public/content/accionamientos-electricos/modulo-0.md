# Módulo 0: Orientación y Puerta de Entrada

> **Contrato del curso (Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `maquinas-electricas` (circuitos equivalentes de motores DC, inducción y síncronos/PMSM) y `electronica-potencia` (rectificadores trifásicos, bus DC, inversores puente H/trifásico y modulación PWM).
> - **Resultado verificable:** Dimensionar un conjunto motor + reductor + variador para un perfil de carga de 4 cuadrantes, parametrizar un VFD escalar \(V/f\), aplicar las transformadas de Clarke/Park y diseñar los lazos en cascada de un control vectorial FOC con realimentación por encoder o sensorless.
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre el diseño térmico/silicio de IGBT/MOSFET (`electronica-potencia`) ni los protocolos de comunicación industrial Profinet/EtherCAT (`redes-industriales`).

**Objetivo:** Validar el dominio de los prerrequisitos de máquinas eléctricas e inversores PWM mediante un diagnóstico de 8 preguntas antes de iniciar el diseño de accionamientos.

---

## Mapa del curso

```mermaid
flowchart TD
    M0["Módulo 0: Diagnóstico de entrada (Máquinas y PWM)"] --> M1["Módulo 1: Dinámica de cargas, inercia reflejada y 4 cuadrantes"]
    M1 --> M2["Módulo 2: Motores paso a paso (micropasos y resonancia)"]
    M1 --> M3["Módulo 3: Variadores VFD (control escalar V/f constante)"]
    M3 --> M4["Módulo 4: Transformadas de Clarke y Park"]
    M4 --> M5["Módulo 5: Control Vectorial Orientado al Campo (FOC)"]
    M5 --> M6["Módulo 6: Encoders, Resolvers y control Sensorless"]
    M5 --> M7["Módulo 7: Dimensionamiento RMS, frenado y dv/dt"]
    M6 --> M7
```

| Módulo | Tema central | Ecuación o concepto clave | Enlace |
|---|---|---|---|
| **0** | Orientación y diagnóstico | Deslizamiento, bus DC y modulación PWM | Estás aquí |
| **1** | Dinámica de cargas mecánicas | \(J_{\text{eq}} = J_m + J_L/N^2\) y 4 cuadrantes | [Módulo 1](/curso/accionamientos-electricos/1) |
| **2** | Motores paso a paso (Stepper) | Lazo abierto DIR/STEP, micropasos y \(L/R\) | [Módulo 2](/curso/accionamientos-electricos/2) |
| **3** | Variadores VFD (\(V/f\) constante) | Flujo constante, *boost* \(I R_s\) y debilitamiento | [Módulo 3](/curso/accionamientos-electricos/3) |
| **4** | Transformadas Clarke y Park | \(\alpha\beta\) estacionario y \(dq0\) rotativo | [Módulo 4](/curso/accionamientos-electricos/4) |
| **5** | Control Vectorial (FOC) | Lazos en cascada \(I_d/I_q\), \(\omega\), \(\theta\) y SVPWM | [Módulo 5](/curso/accionamientos-electricos/5) |
| **6** | Sensores y control Sensorless | Cuadratura A/B/Z, método M/T y observador FCEM | [Módulo 6](/curso/accionamientos-electricos/6) |
| **7** | Dimensionamiento y puesta en marcha | \(T_{\text{rms}}\), resistencia de frenado y \(dv/dt\) | [Módulo 7](/curso/accionamientos-electricos/7) |

---

## Diagnóstico inicial (8 preguntas)

Resuelve cada pregunta verificando unidades del SI antes de desplegar la solución. Si obtienes menos de **6/8**, repasa los temas indicados en las rutas de retorno antes de pasar al [Módulo 1](/curso/accionamientos-electricos/1).

### Pregunta 1 · Velocidad síncrona y deslizamiento
Un motor de inducción de \(4\) polos y \(50\text{ Hz}\) gira a plena carga a \(n = 1440\text{ rpm}\). Calcula su velocidad síncrona \(n_s\) y el deslizamiento \(s\).

<details>
<summary>Ver solución y ruta de retorno</summary>

- **Cálculo:**
  $$n_s = \frac{120 f}{p} = \frac{120 \cdot 50}{4} = 1500\text{ rpm}$$
  $$s = \frac{1500 - 1440}{1500} = 0{,}040 \quad (4{,}0\%)$$
- **Ruta de retorno:** Repasa [Módulo 6 de Máquinas Eléctricas](../maquinas-electricas/modulo-6.md) antes de estudiar control \(V/f\) en el [Módulo 3](/curso/accionamientos-electricos/3).

</details>

### Pregunta 2 · Tensión del bus DC en un VFD
Un variador de frecuencia se alimenta desde una red trifásica de \(V_{LL,\text{rms}} = 400\text{ V}\) mediante un rectificador trifásico de puente de diodos de 6 pulsos. ¿Cuál es la tensión media aproximada del bus DC (\(V_{\text{dc}}\)) en vacío/carga ligera?

<details>
<summary>Ver solución y ruta de retorno</summary>

- **Cálculo:**
  $$V_{\text{dc, promedio}} = \frac{3\sqrt{2}}{\pi} V_{LL,\text{rms}} \approx 1{,}35 \cdot 400 = 540{,}2\text{ V}$$
  *(En vacío con condensador grande puede acercarse al valor pico \(400\sqrt{2} = 565{,}7\text{ V}\)).*
- **Ruta de retorno:** Repasa rectificadores trifásicos en `electronica-potencia`; este valor fija el límite de tensión de salida en el [Módulo 5](/curso/accionamientos-electricos/5) y el umbral de frenado en el [Módulo 7](/curso/accionamientos-electricos/7).

</details>

### Pregunta 3 · Tensión máxima de salida SPWM vs. SVPWM
Con un bus DC de \(V_{\text{dc}} = 540\text{ V}\), ¿cuál es la máxima tensión eficaz línea-línea (\(V_{LL,\text{rms}}\)) en zona lineal usando modulación sinusoidal (SPWM) frente a modulación vectorial espacial (SVPWM)?

<details>
<summary>Ver solución y ruta de retorno</summary>

- **Cálculo:**
  $$V_{LL,\text{rms (SPWM)}} = \frac{\sqrt{3}}{2\sqrt{2}} V_{\text{dc}} \approx 0{,}6124 \cdot 540 = 330{,}7\text{ V}$$
  $$V_{LL,\text{rms (SVPWM)}} = \frac{1}{\sqrt{2}} V_{\text{dc}} \approx 0{,}7071 \cdot 540 = 381{,}8\text{ V}$$
  *(SVPWM aprovecha un \(15{,}47\%\) más de tensión del bus DC, alcanzando \(V_{\text{fase, pico}} = V_{\text{dc}}/\sqrt{3}\)).*
- **Ruta de retorno:** Repasa inversores trifásicos en `electronica-potencia` antes del [Módulo 5](/curso/accionamientos-electricos/5).

</details>

### Pregunta 4 · Conversión potencia–par en el eje
Un motor entrega \(P = 15\text{ kW}\) en el eje girando a \(n = 1450\text{ rpm}\). Calcula el par mecánico en \(\text{N}\cdot\text{m}\).

<details>
<summary>Ver solución y ruta de retorno</summary>

- **Cálculo:**
  $$\omega_m = \frac{2\pi \cdot 1450}{60} = 151{,}84\text{ rad/s}$$
  $$T = \frac{P}{\omega_m} = \frac{15\,000}{151{,}84} = 98{,}79\text{ N}\cdot\text{m}$$
- **Ruta de retorno:** Repasa [Módulo 4 de Máquinas Eléctricas](../maquinas-electricas/modulo-4.md); esta relación es la base del [Módulo 1](/curso/accionamientos-electricos/1).

</details>

### Pregunta 5 · Ecuación de armadura de un motor PMDC
Un motor DC de imán permanente tiene \(K_e = K_t = 0{,}50\text{ N}\cdot\text{m/A}\) y \(R_a = 0{,}40\ \Omega\). Si se alimenta a \(V_t = 120\text{ V}\) y absorbe \(I_a = 20\text{ A}\), calcula el par \(T\) y la velocidad angular \(\omega_m\).

<details>
<summary>Ver solución y ruta de retorno</summary>

- **Cálculo:**
  $$T = K_t I_a = 0{,}50 \cdot 20 = 10{,}0\text{ N}\cdot\text{m}$$
  $$E_a = V_t - I_a R_a = 120 - 20 \cdot 0{,}40 = 112{,}0\text{ V} \implies \omega_m = \frac{112{,}0}{0{,}50} = 224{,}0\text{ rad/s}$$
- **Ruta de retorno:** Repasa [Módulo 5 de Máquinas Eléctricas](../maquinas-electricas/modulo-5.md).

</details>

### Pregunta 6 · Par en un servomotor PMSM
Un servomotor PMSM superficial de \(p = 3\) pares de polos (\(6\) polos) y flujo de imán \(\psi_f = 0{,}15\text{ Wb}\) opera bajo control vectorial con \(I_d = 0\) e \(I_q = 10\text{ A}\). ¿Qué par electromagnético desarrolla?

<details>
<summary>Ver solución y ruta de retorno</summary>

- **Cálculo:**
  $$T_e = \frac{3}{2} p \psi_f I_q = 1{,}5 \cdot 3 \cdot 0{,}15 \cdot 10 = 6{,}75\text{ N}\cdot\text{m}$$
- **Ruta de retorno:** Repasa [Módulo 8 de Máquinas Eléctricas](../maquinas-electricas/modulo-8.md) antes de abordar Clarke/Park y FOC en los módulos 4 y 5.

</details>

### Pregunta 7 · Flujo constante en motores AC
Si duplicamos la frecuencia aplicada a un motor de inducción (\(f_2 = 2 f_1\)) manteniendo fija la tensión de alimentación (\(V_2 = V_1\)), ¿qué le ocurre aproximadamente al flujo magnético en el entrehierro \(\phi\)?

<details>
<summary>Ver solución y ruta de retorno</summary>

- **Respuesta:** El flujo **se reduce a la mitad** (\(\phi \propto V/f\)), provocando que el par máximo caiga a la cuarta parte (\(T_{\text{máx}} \propto (V/f)^2\)). Esta es la razón física de la ley \(V/f = \text{cte}\) del [Módulo 3](/curso/accionamientos-electricos/3).

</details>

### Pregunta 8 · Tiempo muerto (*dead-time*) en inversores PWM
¿Por qué los drivers de puerta de un puente inversor trifásico insertan un tiempo muerto (\(t_d \approx 0{,}5\text{–}2\ \mu\text{s}\)) entre el apagado de un interruptor superior y el encendido del inferior de la misma rama?

<details>
<summary>Ver solución y ruta de retorno</summary>

- **Respuesta:** Para evitar el **cortocircuito directo del bus DC (*shoot-through*)** debido al tiempo finito de apagado de los transistores IGBT/MOSFET. A bajas velocidades, este tiempo muerto distorsiona la tensión de salida y requiere compensación en el FOC ([Módulo 5](/curso/accionamientos-electricos/5)).

</details>

---

## Criterio de avance
- **6 a 8 aciertos:** Estás listo para iniciar el [Módulo 1: Dinámica de cargas mecánicas: par constante, cuadrático y potencia constante](/curso/accionamientos-electricos/1).
- **Menos de 6 aciertos:** Refuerza los módulos enlazados en las rutas de retorno antes de continuar.
