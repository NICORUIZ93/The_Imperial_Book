# Módulo 0: Orientación y Puerta de Entrada

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** [Electrónica Analógica](/curso/electronica-analogica/0).
> - **Resultado verificable:** Leer planos P&ID (ISA-5.1), conectar lazos 4–20 mA de 2, 3 y 4 hilos, calcular errores de calibración (cero, span, histéresis) y dimensionar fuentes de lazo y válvulas de control (\(C_v\)).
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre programación de PLC ([Automatización Industrial](/curso/automatizacion-industrial/0)) ni protocolos de bus de campo completos ([Redes Industriales](/curso/redes-industriales/0)).

**Objetivo:** Verificar que dominas los fundamentos de circuitos DC, Ley de Ohm, divisores de tensión, potencia eléctrica y lectura básica de señales analógicas mediante un diagnóstico de 10 preguntas antes de iniciar el Módulo 1.

---

#### Problema de apertura
En una planta química, un transmisor de presión está ubicado a 350 metros de la sala de control. Si transmitieras la medición como una señal de voltaje de \(0\text{–}10\,\text{V}\), la resistencia del cable y el ruido electromagnético de los motores cercanos deformarían la lectura. ¿Por qué el estándar industrial usa un lazo de corriente de \(4\text{–}20\,\text{mA}\), qué ocurre si el cable se corta y cómo se dimensiona la fuente de \(24\,\text{V}_{\text{DC}}\) para que el lazo no se sature? Este curso te da las herramientas físicas, eléctricas y normativas para responderlo con precisión.

---

#### Mapa del curso (Módulos 1 al 6)

| Módulo | Tema central | Pregunta clave que resuelve |
|---|---|---|
| [Módulo 1](/curso/instrumentacion-industrial/1) | Estándar 4–20 mA y cero vivo | ¿Por qué la corriente es inmune a la caída en cables largos y cuál es la carga máxima del lazo? |
| [Módulo 2](/curso/instrumentacion-industrial/2) | Temperatura: RTD (Pt100) y Termopares | ¿Cómo elimina el puente de 3 o 4 hilos la resistencia del cable y cómo opera la unión fría? |
| [Módulo 3](/curso/instrumentacion-industrial/3) | Presión, nivel y caudal (DP, Coriolis, ultrasónico) | ¿Cómo se compensa un tanque cerrado y por qué el caudal por placa orificio requiere raíz cuadrada? |
| [Módulo 4](/curso/instrumentacion-industrial/4) | Válvulas de control, actuadores e I/P (3–15 psi) | ¿Cómo calcular el \(C_v\), elegir válvula lineal vs. isoporcentual y definir *fail-open/fail-close*? |
| [Módulo 5](/curso/instrumentacion-industrial/5) | Diagramas P&ID (ISA-5.1) y protocolo HART | ¿Cómo interpretar un lazo `TIC-101` en planos y superponer comunicación digital FSK sobre 4–20 mA? |
| [Módulo 6](/curso/instrumentacion-industrial/6) | Calibración: cero, span, histéresis e incertidumbre | ¿Cómo ejecutar una prueba de 5 puntos, separar error de cero vs. span y calcular la incertidumbre? |

```mermaid
flowchart LR
    M0["M0: Diagnóstico DC y Señales"] --> M1["M1: Lazo 4-20 mA"]
    M1 --> M2["M2: Temperatura Pt100/TC"]
    M1 --> M3["M3: Presión, Nivel y Caudal"]
    M1 --> M4["M4: Válvulas e I/P"]
    M2 --> M5["M5: P&ID ISA-5.1 y HART"]
    M3 --> M5
    M4 --> M5
    M5 --> M6["M6: Calibración e Incertidumbre"]
```

---

### Instalación del entorno de simulación y cálculo
Para verificar cálculos de lazo, tablas de termopares y curvas de calibración durante el curso:
- **Windows:** Python 3 (`winget install Python.Python.3.12`) o simulador web de circuitos.
- **macOS:** Python 3 (`brew install python3`).
- **Linux:** `sudo apt install python3 python3-pip`.

---

### Diagnóstico de entrada (10 preguntas)

Resuelve las siguientes 10 preguntas sin abrir las soluciones. Si fallas en más de 2, sigue la ruta de retorno indicada antes de pasar al Módulo 1.

1. **Ley de Ohm en lazo de corriente:** Por una resistencia de precisión de \(250\,\Omega\) circula una corriente de \(12\,\text{mA}\). ¿Qué caída de tensión mide el conversor A/D del controlador?
2. **Potencia disipada:** Si por la misma resistencia de \(250\,\Omega\) circula la corriente máxima de falla de \(22\,\text{mA}\), ¿qué potencia disipa y qué potencia nominal mínima comercial (\(1/8\,\text{W}\), \(1/4\,\text{W}\), \(1/2\,\text{W}\)) elegirías?
3. **Resistencia de cableado:** Un cable de cobre AWG 18 tiene una resistencia de \(21\,\Omega/\text{km}\) por conductor. Para un tendido de ida y vuelta de \(400\,\text{m}\) desde campo hasta el tablero, ¿cuál es la resistencia total del par de conductores?
4. **Divisor de tensión:** Un sensor pasivo varía su resistencia entre \(100\,\Omega\) y \(200\,\Omega\) y se conecta en serie con una resistencia fija de \(1\,\text{k}\Omega\) alimentada a \(5\,\text{V}_{\text{DC}}\). ¿Cuál es el rango de voltaje en el nodo intermedio?
5. **Puente de Wheatstone en equilibrio:** En un puente con \(R_1 = 100\,\Omega\), \(R_2 = 100\,\Omega\) y \(R_3 = 120\,\Omega\), ¿qué valor debe tener \(R_4\) para que la tensión diferencial de salida sea \(0\,\text{V}\)?
6. **Amplificador diferencial:** Un amplificador operacional ideal en configuración diferencial tiene \(R_{\text{in}} = 10\,\text{k}\Omega\) y \(R_f = 100\,\text{k}\Omega\). Si la diferencia de entrada es \(V_+ - V_- = 25\,\text{mV}\), ¿cuál es la tensión de salida?
7. **Conversión de presión y unidades SI:** Un manómetro indica \(2{,}5\,\text{bar}\) manométricos. ¿A cuántos \(\text{kPa}\) y \(\text{psi}\) equivale aproximadamente (\(1\,\text{bar} = 100\,\text{kPa} \approx 14{,}5038\,\text{psi}\))?
8. **Resolución de ADC:** Un conversor analógico-digital de \(12\,\text{bits}\) mide un rango de \(0\text{–}5\,\text{V}\). ¿Cuál es la resolución en \(\text{mV}\) por cuenta (LSB)?
9. **Interpolación lineal:** Una señal lineal va de \(1\,\text{V}\) (para \(0\,\text{bar}\)) a \(5\,\text{V}\) (para \(10\,\text{bar}\)). Si lees \(3{,}4\,\text{V}\), ¿qué presión corresponde?
10. **Criterio de seguridad eléctrica (24 V DC vs. 120 V AC):** ¿Por qué los lazos de instrumentación de campo estándar operan a \(24\,\text{V}_{\text{DC}}\) (SELV) en lugar de \(120\,\text{V}_{\text{AC}}\)?

<details>
<summary>Ver soluciones del diagnóstico y rutas de retorno</summary>

1. **Respuesta:** \(V = I \cdot R = 0{,}012\,\text{A} \times 250\,\Omega = 3{,}00\,\text{V}\).
   - *Si fallaste:* Repasa Ley de Ohm en [Electrónica Analógica](/curso/electronica-analogica/0).
2. **Respuesta:** \(P = I^2 R = (0{,}022\,\text{A})^2 \times 250\,\Omega = 0{,}121\,\text{W}\). Se elige al menos \(1/4\,\text{W}\) (\(0{,}25\,\text{W}\)) para mantener un margen térmico seguro (\(\approx 2\times\)).
   - *Si fallaste:* Repasa potencia en resistores en [Electrónica Analógica](/curso/electronica-analogica/0).
3. **Respuesta:** Ida y vuelta son \(2 \times 400\,\text{m} = 800\,\text{m} = 0{,}8\,\text{km}\). \(R_{\text{cable}} = 0{,}8\,\text{km} \times 21\,\Omega/\text{km} = 16{,}8\,\Omega\).
   - *Si fallaste:* Verifica la geometría de un lazo de ida y vuelta en el Módulo 1.
4. **Respuesta:** Para \(R_s = 100\,\Omega\): \(V_{\min} = 5 \cdot \frac{100}{1000+100} = 0{,}455\,\text{V}\). Para \(R_s = 200\,\Omega\): \(V_{\max} = 5 \cdot \frac{200}{1000+200} = 0{,}833\,\text{V}\).
   - *Si fallaste:* Repasa divisores resistivos en [Electrónica Analógica](/curso/electronica-analogica/0).
5. **Respuesta:** Condición de equilibrio \(\frac{R_1}{R_2} = \frac{R_3}{R_4} \Rightarrow R_4 = R_3 \cdot \frac{R_2}{R_1} = 120\,\Omega\).
   - *Si fallaste:* Se retomará en detalle en el [Módulo 2](/curso/instrumentacion-industrial/2).
6. **Respuesta:** Ganancia diferencial \(A_d = \frac{R_f}{R_{\text{in}}} = \frac{100}{10} = 10\). Salida \(V_{\text{out}} = 10 \times 25\,\text{mV} = 250\,\text{mV} = 0{,}25\,\text{V}\).
   - *Si fallaste:* Repasa Op-Amps diferenciales en [Electrónica Analógica](/curso/electronica-analogica/1).
7. **Respuesta:** \(2{,}5\,\text{bar} = 250\,\text{kPa}\); \(2{,}5 \times 14{,}5038 = 36{,}26\,\text{psi}\).
   - *Si fallaste:* Repasa factores de conversión SI/imperiales antes del [Módulo 3](/curso/instrumentacion-industrial/3).
8. **Respuesta:** \(2^{12} = 4096\) niveles (\(4095\) intervalos). \(\text{LSB} = \frac{5000\,\text{mV}}{4096} \approx 1{,}221\,\text{mV/cuenta}\).
   - *Si fallaste:* Repasa conversión A/D antes del [Módulo 1](/curso/instrumentacion-industrial/1).
9. **Respuesta:** \(P = 0 + \frac{3{,}4 - 1}{5 - 1} \times (10 - 0) = \frac{2{,}4}{4} \times 10 = 6{,}0\,\text{bar}\).
   - *Si fallaste:* Repasa interpolación lineal; es la ecuación central del [Módulo 1](/curso/instrumentacion-industrial/1).
10. **Respuesta:** Por seguridad eléctrica frente a contacto humano en campo húmedo/metálico (tensión extra baja de seguridad SELV), compatibilidad con áreas clasificadas (seguridad intrínseca) y respaldo directo con baterías de \(24\,\text{V}_{\text{DC}}\).

</details>

---

### Verificación autónoma y rutas de retorno
- **8–10 respuestas correctas:** Dominas los prerrequisitos; avanza directamente al [Módulo 1](/curso/instrumentacion-industrial/1).
- **5–7 respuestas correctas:** Refuerza las preguntas falladas con las rutas indicadas y pasa al [Módulo 1](/curso/instrumentacion-industrial/1).
- **0–4 respuestas correctas:** Repasa [Electrónica Analógica](/curso/electronica-analogica/0) antes de continuar.

#### Puente al siguiente módulo
Con los fundamentos de corriente, voltaje y conversión lineal verificados, en el [Módulo 1](/curso/instrumentacion-industrial/1) estudiarás la física y el dimensionamiento eléctrico del estándar universal **4–20 mA**.
