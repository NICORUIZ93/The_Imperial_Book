# Módulo 5: Lectura de diagramas P&ID (Norma ISA-5.1) y protocolo HART

**Objetivo:** Decodificar etiquetas de instrumentos según la norma ANSI/ISA-5.1 (`TIC-101`, `PT-204`, `LV-302`), distinguir su ubicación física (campo vs. sala/DCS) y diseñar lazos compatibles con la modulación digital FSK del protocolo HART.

---

#### Problema de apertura
En un P&ID aparece el lazo `FT-301` (en campo) conectado por línea discontinua a `FIC-301` (en tablero/DCS accesible al operador), y este envía señal a `FY-301` (convertidor I/P) y `FV-301`. Al conectar un comunicador HART en paralelo con `FT-301` en campo, el comunicador no logra establecer enlace aunque el lazo marca \(12{,}0\,\text{mA}\) correctamente. ¿Qué significa cada etiqueta y por qué falla la comunicación HART?

---

#### Marco teórico y modelo mental

1. **Identificación funcional según ANSI/ISA-5.1:**
   Cada etiqueta (*tag*) combina una **Primera Letra** (variable medida) y **Letras Sucesivas** (funciones):

   | Letra | Primera letra (Variable) | Letras sucesivas (Función) |
   |---|---|---|
   | **F** | Caudal (*Flow*) | — |
   | **L** | Nivel (*Level*) | Luz piloto (*Light*) |
   | **P** | Presión (*Pressure*) | Punto de prueba |
   | **T** | Temperatura (*Temperature*) | Transmisor (*Transmitter*) |
   | **I** | Corriente | Indicador (*Indicator*) |
   | **C** | Conductividad / Control | Controlador (*Controller*) |
   | **V** | Viscosidad | Válvula / Actuador |
   | **Y** | Evento / Estado | Relé, convertidor o cómputo (p. ej. I/P) |
   | **A** | Analizador | Alarma (*Alarm*) |
   | **S** | Velocidad / Seguridad | Interruptor (*Switch*) / Solenoide |

2. **Simbología de ubicación en P&ID:**
   - **Círculo simple sin línea horizontal:** Instrumento montado en **campo** (local).
   - **Círculo con línea horizontal continua:** Montado en **sala de control principal** (accesible al operador).
   - **Círculo dentro de un cuadrado con línea horizontal:** Función compartida en **DCS / PLC** (pantalla de control).
   - **Líneas de señal:** Línea continua con doble barra oblicua (`//`) = neumática; línea discontinua (`- - -`) = eléctrica (\(4\text{–}20\,\text{mA}\)); línea continua con círculos = enlace de software/bus de datos.

3. **Protocolo HART (*Highway Addressable Remote Transducer*):**
   - Superpone una señal digital **FSK (Bell 202)** sobre el lazo analógico \(4\text{–}20\,\text{mA}\):
     - Bit `1` = \(1200\,\text{Hz}\)
     - Bit `0` = \(2200\,\text{Hz}\)
     - Amplitud: \(\pm 0{,}5\,\text{mA}\) pico (promedio DC \(= 0\,\text{mA}\), por lo que **no altera la lectura analógica de \(4\text{–}20\,\text{mA}\)**).
   - **Requisito eléctrico crítico:** Para que la modulación de corriente FSK genere una diferencia de potencial legible por el módem HART (\(\approx 120\text{–}500\,\text{mV}_{\text{pp}}\)), la resistencia total del lazo en el lado de la carga debe estar entre **\(250\,\Omega\) y \(1100\,\Omega\)** (típicamente se intercala una resistencia de \(250\,\Omega\) en serie con la fuente/tarjeta si la entrada analógica tiene baja impedancia, p. ej. \(50\,\Omega\)).

```mermaid
flowchart LR
    PSU["Fuente 24 V DC"] --> R250["Resistencia 250 Ohm (Carga HART)"]
    R250 --> TX["Transmisor HART (FT-301)"]
    TX --> PSU
    R250 -.->|"Derivación en paralelo (Frec. 1200/2200 Hz)"| MODEM["Comunicador / Módem HART"]
```

---

#### Ejemplo resuelto paso a paso (Problema de apertura)

- **Decodificación ISA-5.1:**
  - `FT-301`: Transmisor de Caudal (*Flow Transmitter*) del lazo 301, en campo.
  - `FIC-301`: Controlador Indicador de Caudal (*Flow Indicating Controller*) en DCS/sala.
  - `FY-301`: Convertidor de señal (*Flow Relay/Converter*, aquí I/P de \(4\text{–}20\,\text{mA}\) a \(3\text{–}15\,\text{psi}\)).
  - `FV-301`: Válvula de control de caudal (*Flow Valve*).
- **Diagnóstico del fallo HART:**
  Si el lazo marca \(12{,}0\,\text{mA}\) pero el comunicador HART no enlaza, la causa más frecuente es que la tarjeta de entrada del PLC/DCS tiene una impedancia interna muy baja (p. ej. \(50\,\Omega\) o \(100\,\Omega\)) o la fuente tiene condensadores de filtrado grandes sin resistencia en serie, haciendo que la resistencia equivalente de carga sea \(< 250\,\Omega\). Al intercalar una **resistencia de \(250\,\Omega\) en serie** entre la fuente y el transmisor, el módem HART conectado en paralelo sobre esa resistencia (o sobre el transmisor) recibe \(\Delta V_{\text{FSK}} = 1\,\text{mA}_{\text{pp}} \times 250\,\Omega = 250\,\text{mV}_{\text{pp}}\) y establece comunicación.

---

#### Práctica guiada (predice antes de desplegar)
En un P&ID ves la etiqueta `PSHH-405` junto a un compresor de gas. ¿Qué función cumple ese instrumento y qué letra indica la acción de disparo?

<details>
<summary>Comprobar predicción</summary>

`PSHH-405` es un **Interruptor de Presión Muy Alta** (*Pressure Switch High-High*) del lazo 405. La primera letra `P` es Presión, `S` es Interruptor (*Switch*) y `HH` (*High-High*) indica un umbral crítico de seguridad que suele activar un enclavamiento de paro de emergencia (*trip*).

</details>

---

#### Detecta el error
Un técnico conecta un comunicador HART **en serie** abriendo el lazo de \(4\text{–}20\,\text{mA}\) como si fuera un amperímetro. ¿Qué ocurre?

> **Diagnóstico:** Un comunicador/módem HART tiene alta impedancia de entrada (acoplado capacitivamente para FSK) y debe conectarse **en paralelo** con el transmisor o con la resistencia de carga de \(250\,\Omega\). Conectarlo en serie interrumpe la corriente DC del lazo (\(I \to 0\,\text{mA}\)), apaga el transmisor de 2 hilos y dispara la alarma de falla en el PLC.

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Decodificación ISA-5.1)
Interpreta completamente los siguientes cuatro *tags* según ANSI/ISA-5.1:
a) `LT-102`
b) `TIC-205`
c) `PAL-110`
d) `TY-205`

<details>
<summary>Ver solución paso a paso</summary>

- **a) `LT-102`:** Transmisor de Nivel (*Level Transmitter*), lazo 102.
- **b) `TIC-205`:** Controlador Indicador de Temperatura (*Temperature Indicating Controller*), lazo 205.
- **c) `PAL-110`:** Alarma de Presión Baja (*Pressure Alarm Low*), lazo 110.
- **d) `TY-205`:** Relé/Convertidor de Temperatura (*Temperature Relay/Converter*), lazo 205 (p. ej., convertidor I/P o módulo de cómputo).

</details>

#### Ejercicio 2 (Nivel 2 · Presupuesto de resistencia para lazo HART)
Un transmisor HART de 2 hilos (\(V_{\text{tx,min}} = 12{,}0\,\text{V}\)) se conecta a una entrada analógica de PLC con resistencia interna \(R_{\text{PLC}} = 100\,\Omega\) mediante un cable de \(30\,\Omega\) (ida y vuelta) y una fuente de \(24\,\text{V}_{\text{DC}}\).
a) ¿Cumple el requisito mínimo de \(250\,\Omega\) para HART?
b) Si agregas una resistencia externa de \(250\,\Omega\) en serie, verifica si la fuente de \(24\,\text{V}\) soporta los \(20\,\text{mA}\) máximos del lazo.

<details>
<summary>Ver solución paso a paso</summary>

- **a)** Resistencia actual de carga + cable \(= 100 + 30 = 130\,\Omega < 250\,\Omega\). **No cumple**; la comunicación HART fallará.
- **b)** Al agregar \(250\,\Omega\) en serie:
  $$R_{\text{total}} = 100 + 30 + 250 = 380\,\Omega$$
  Resistencia máxima admisible por la fuente a \(20\,\text{mA}\):
  $$R_{\max} = \frac{24 - 12}{0{,}020} = 600\,\Omega$$
  Como \(250\,\Omega \le 380\,\Omega \le 600\,\Omega\), **cumple tanto con el mínimo HART como con el presupuesto de tensión DC** (a \(20\,\text{mA}\) quedan \(24 - 0{,}020\times 380 = 16{,}4\,\text{V} > 12\,\text{V}\)).

</details>

#### Ejercicio 3 (Nivel 3 · Tasa de transmisión y amplitud FSK de HART)
En protocolo HART, la señal FSK alterna entre \(1200\,\text{Hz}\) (bit `1`) y \(2200\,\text{Hz}\) (bit `0`) a \(1200\,\text{bps}\) con una amplitud de \(\pm 0{,}5\,\text{mA}\) (\(1{,}0\,\text{mA}_{\text{pp}}\)) sobre una resistencia de carga de \(250\,\Omega\).
a) Calcula la amplitud pico a pico de voltaje (\(V_{\text{pp}}\)) de la señal HART sobre la resistencia de \(250\,\Omega\).
b) ¿Cuántos ciclos completos de la frecuencia de \(1200\,\text{Hz}\) y de \(2200\,\text{Hz}\) caben dentro de la duración de 1 bit?
c) ¿Por qué esta señal de \(1{,}0\,\text{mA}_{\text{pp}}\) no afecta la lectura de \(4\text{–}20\,\text{mA}\) del PLC?

<details>
<summary>Ver solución paso a paso</summary>

- **a)** \(V_{\text{pp}} = I_{\text{pp}} \cdot R = 1{,}0\,\text{mA} \times 250\,\Omega = 250\,\text{mV}_{\text{pp}} = 0{,}25\,\text{V}_{\text{pp}}\).
- **b)** Duración de 1 bit a \(1200\,\text{bps}\): \(T_b = \frac{1}{1200}\,\text{s} \approx 833{,}3\,\mu\text{s}\).
  - Ciclos a \(1200\,\text{Hz}\): \(1200 \times \frac{1}{1200} = 1{,}00\,\text{ciclo/bit}\).
  - Ciclos a \(2200\,\text{Hz}\): \(2200 \times \frac{1}{1200} = 1{,}83\,\text{ciclos/bit}\).
- **c)** Porque una sinusoide pura (FSK continua en fase) tiene **valor medio (componente DC) exactamente igual a cero**, y el filtro pasa-bajos de la entrada analógica del PLC rechaza las frecuencias \(\ge 1200\,\text{Hz}\).

</details>

---

### Resumen de fórmulas y estándares
| Parámetro | Valor / Regla | Estándar |
|---|---|---|
| Modulación HART | FSK Bell 202: \(1200\,\text{Hz}\) (`1`), \(2200\,\text{Hz}\) (`0`) a \(1200\,\text{bps}\) | HART FieldComm |
| Resistencia de lazo HART | \(250\,\Omega \le R_{\text{carga}} \le 1100\,\Omega\) | HART Physical Layer |
| Amplitud FSK | \(\pm 0{,}5\,\text{mA}\) (\(1\,\text{mA}_{\text{pp}}\), media DC \(= 0\)) | HART Physical Layer |
| Identificación de lazo | Primera letra = Variable; Sucesivas = Funciones | ANSI/ISA-5.1 |

---

### Bibliografía
1. ANSI/ISA-5.1-2009: *Instrumentation Symbols and Identification*.
2. Creus Solé, A. (2011). *Instrumentación Industrial* (8.ª ed.). Marcombo. Cap. 1 y Apéndice P&ID.
3. FieldComm Group: *HART Communication Protocol Technical Overview*.

#### Puente al siguiente módulo
Con los planos P&ID y la comunicación HART claros, en el [Módulo 6](/curso/instrumentacion-industrial/6) cerrarás el curso aprendiendo a validar metrológicamente cualquier transmisor mediante **calibración de 5 puntos, cero, span, histéresis e incertidumbre**.
