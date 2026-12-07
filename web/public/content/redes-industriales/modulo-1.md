# Módulo 1: Pirámide de automatización y determinismo en tiempo real

**Objetivo:** Por qué Ethernet estándar no garantiza latencia acotada frente a buses cíclicos industriales.

### Tema 1: Pirámide de automatización y determinismo en tiempo real · Fundamentos · 1,5 h

#### Problema de apertura
En una máquina envasadora con 12 servomotores sincronizados cada \(1\,\text{ms}\), un ingeniero conecta los drives a un *switch* Ethernet de oficina junto con una cámara IP y un PC con Windows Update activo. Aunque el enlace es de \(1\,\text{Gbps}\), el eje maestro pierde sincronismo de forma aleatoria. ¿Por qué sobrar ancho de banda no garantiza tiempo real?

#### Marco teórico y modelo mental
En redes corporativas (IT), el objetivo es maximizar el **rendimiento promedio** (*throughput*) y la equidad; si un paquete tarda \(2\,\text{ms}\) o \(45\,\text{ms}\), al usuario le da igual. En redes industriales (OT), el objetivo es el **determinismo**: garantizar que cada mensaje llegue dentro de una ventana temporal acotada (\(T_{\text{ciclo}}\)) con una variación máxima de latencia (**jitter**) conocida.

```mermaid
flowchart TB
    N4["Nivel 4: ERP / Nube (Planificación, días/horas)"]
    N3["Nivel 3: MES / Historiador (Lotes, OEE, minutos/segundos)"]
    N2["Nivel 2: SCADA / HMI (Supervisión, 100 ms – 2 s)"]
    N1["Nivel 1: PLC / Controladores (Control cíclico, 1 – 50 ms)"]
    N0["Nivel 0: Sensores, Actuadores, Drives (Campo, < 1 ms – 10 ms)"]
    N4 <-->|"OPC-UA / REST / SQL (DMZ)"| N3
    N3 <-->|"OPC-UA / MQTT"| N2
    N2 <-->|"Modbus TCP / OPC-UA / S7"| N1
    N1 <-->|"EtherCAT / Profinet IRT / CAN / RS-485"| N0
```

Las tres magnitudes que gobiernan un bus en tiempo real son:
1. **Tiempo de ciclo (\(T_{\text{ciclo}}\)):** Intervalo fijo en el que el controlador lee todas las entradas y actualiza todas las salidas.
2. **Latencia (\(L\)):** Tiempo desde que el emisor genera el dato hasta que el receptor lo procesa.
3. **Jitter (\(J\)):** Desviación respecto a la latencia esperada:
   $$J = L_{\max} - L_{\min}$$
   Para control de movimiento sincronizado (*motion control*), suele exigirse \(T_{\text{ciclo}} \le 1\,\text{ms}\) y \(J < 1\,\mu\text{s}\).

#### Por qué Ethernet estándar (IEEE 802.3 + TCP/IP) falla en tiempo real estricto
- **Colas FIFO sin prioridad estricta:** Si una cámara envía una trama jumbo de \(1500\,\text{bytes}\) justo antes de un comando de parada de \(64\,\text{bytes}\), la trama de control queda en cola.
- **Pila TCP/IP:** Los temporizadores de retransmisión de TCP (RTO mínimo del orden de decenas o cientos de milisegundos) y el algoritmo de Nagle destruyen la acotación temporal.
- **Solución industrial:** Se clasifican las exigencias en tres regímenes:
  - **Tiempo real blando (NRT / SCADA):** \(100\,\text{ms} \text{ a } 2\,\text{s}\) (Modbus TCP, OPC-UA cliente/servidor).
  - **Tiempo real duro (RT):** \(1\,\text{ms} \text{ a } 10\,\text{ms}\) (Profinet RT, EtherNet/IP con QoS, CANopen).
  - **Tiempo real isócrono (IRT):** \(< 1\,\text{ms}\) con \(J < 1\,\mu\text{s}\) (EtherCAT, Profinet IRT, TSN).

#### Ejemplo resuelto paso a paso
Un lazo de control de posición requiere \(T_{\text{ciclo}} = 2\,\text{ms}\). En pruebas sobre Ethernet estándar con carga mixta, se miden \(L_{\min} = 0{,}35\,\text{ms}\) y \(L_{\max} = 3{,}80\,\text{ms}\). En Profinet IRT se miden \(L_{\min} = 0{,}42\,\text{ms}\) y \(L_{\max} = 0{,}4208\,\text{ms}\). Calcula el *jitter* y evalúa si cumplen el requisito.

- **Paso 1 (Ethernet estándar):**
  $$J_{\text{std}} = 3{,}80\,\text{ms} - 0{,}35\,\text{ms} = 3{,}45\,\text{ms}$$
  Además, \(L_{\max} = 3{,}80\,\text{ms} > T_{\text{ciclo}} = 2\,\text{ms}\), por lo que se pierden ciclos de control (*missed deadlines*). **No apto.**
- **Paso 2 (Profinet IRT):**
  $$J_{\text{IRT}} = 0{,}4208\,\text{ms} - 0{,}4200\,\text{ms} = 0{,}0008\,\text{ms} = 0{,}8\,\mu\text{s}$$
  Como \(L_{\max} = 0{,}4208\,\text{ms} \ll 2\,\text{ms}\) y \(J < 1\,\mu\text{s}\), el bus cumple con amplio margen.

#### Práctica guiada (predice antes de desplegar)
Si duplicas el ancho de banda de un enlace Ethernet estándar de \(100\,\text{Mbps}\) a \(1\,\text{Gbps}\) pero mantienes tráfico de vídeo sin VLAN ni QoS en el mismo *switch* que el PLC, ¿se vuelve determinista el enlace?

<details>
<summary>Comprobar predicción</summary>

**No.** Aumentar el ancho de banda reduce el tiempo de serialización de cada paquete (\(10\times\) menor), pero **no acota las colas de ráfagas** (*microbursts*) ni elimina las retransmisiones de TCP o el bloqueo del sistema operativo. El determinismo requiere planificación temporal (TDMA/ranuras reservadas), prioridad de Capa 2 o procesamiento al vuelo, no solo velocidad bruta.

</details>

#### Detecta el error
Un integrador afirma: *"Como el PLC solo intercambia 200 bytes por segundo con el variador de frecuencia, podemos usar Modbus TCP a 10 Hz para sincronizar dos ejes de corte al vuelo con tolerancia de \(0{,}2\,\text{mm}\) a \(1\,\text{m/s}\)"*. Identifica los dos errores de ingeniería.

<details>
<summary>Ver diagnóstico del error</summary>

1. **Error de resolución temporal:** A \(1\,\text{m/s} = 1000\,\text{mm/s}\), un error máximo de \(0{,}2\,\text{mm}\) exige un tiempo de ciclo/sincronización mejor que \(\Delta t = \frac{0{,}2\,\text{mm}}{1000\,\text{mm/s}} = 0{,}2\,\text{ms}\) (\(5\,\text{kHz}\)), jamás \(10\,\text{Hz}\) (\(100\,\text{ms}\), donde el material avanza \(100\,\text{mm}\) por ciclo).
2. **Error de protocolo:** Modbus TCP opera sobre TCP/IP (no determinista, sin reloj distribuido). Para sincronismo de ejes se requiere EtherCAT, Profinet IRT o CANopen SYNC según el caso.

</details>

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Clasifica cada comunicación en el nivel de la pirámide de automatización (N0–N4) e indica qué clase de tiempo real requiere:
a) Lectura de 40 encoders absolutos para interpolación de un robot de 6 ejes (\(T_{\text{ciclo}} = 500\,\mu\text{s}\)).
b) Envío de órdenes de fabricación diarias desde SAP hacia planta.
c) Registro de temperatura de un horno cada \(1\,\text{s}\) en un servidor SCADA.

<details>
<summary>Ver solución paso a paso</summary>

- **a)** Nivel 0–1 (Campo/Control). Requiere **tiempo real isócrono (IRT)** con \(J < 1\,\mu\text{s}\) (ej. EtherCAT o Profinet IRT).
- **b)** Nivel 4 → Nivel 3 (ERP a MES). **No tiempo real** (NRT); transferencia transaccional vía REST/SQL/OPC-UA a través de DMZ.
- **c)** Nivel 1 → Nivel 2 (PLC a SCADA). **Tiempo real blando** (\(1\,\text{s}\)); Modbus TCP u OPC-UA.

</details>

#### Ejercicio 2 (Nivel 2 · Aplicación)
En un enlace Ethernet a \(100\,\text{Mbps}\) (\(10\,\text{ns/bit}\)), un *switch* sin colas prioritarias (FIFO) está transmitiendo una trama de vídeo de \(1518\,\text{bytes}\) (más \(8\,\text{bytes}\) de preámbulo/SFD y \(12\,\text{bytes}\) de *Interframe Gap* \(= 1538\,\text{bytes}\)). Justo \(1\,\mu\text{s}\) después de iniciar esa trama, llega una trama de paro de emergencia de \(64\,\text{bytes}\). Calcula cuánto tiempo adicional debe esperar la trama de emergencia solo por bloqueo de cabecera (*head-of-line blocking*).

<details>
<summary>Ver solución paso a paso</summary>

1. Bits totales de la trama bloqueante en el cable:
   $$1538\,\text{bytes} \times 8\,\text{bits/byte} = 12\,304\,\text{bits}$$
2. Tiempo de serialización a \(100\,\text{Mbps}\):
   $$t_{\text{serial}} = \frac{12\,304\,\text{bits}}{100 \times 10^6\,\text{bps}} = 123{,}04\,\mu\text{s}$$
3. Como ya había transcurrido \(1\,\mu\text{s}\), la trama de emergencia espera \(123{,}04 - 1 = 122{,}04\,\mu\text{s}\) por una sola trama de vídeo. Si hay 10 tramas en cola, el retraso supera \(1{,}2\,\text{ms}\).

</details>

#### Ejercicio 3 (Nivel 3 · Diseño)
Diseñas la red de una línea de embotellado con: (1) 8 servomotores sincronizados a \(T_{\text{ciclo}} = 1\,\text{ms}\), (2) 15 válvulas neumáticas y sensores fotoeléctricos con respuesta máxima de \(10\,\text{ms}\), y (3) 1 panel HMI y 1 servidor SCADA que leen 200 tags cada \(500\,\text{ms}\). Propón una arquitectura por niveles separando dominios de tráfico y justifica la elección de protocolos.

<details>
<summary>Ver solución paso a paso</summary>

- **Dominio de movimiento (N0–N1):** Red **EtherCAT** (o **Profinet IRT**) dedicada desde el controlador de movimiento hacia los 8 servomotores (\(T_{\text{ciclo}} = 1\,\text{ms}\), reloj distribuido, \(J < 1\,\mu\text{s}\)). Nunca compartir este cable con el SCADA.
- **Dominio de campo discreto (N0–N1):** Las 15 válvulas/sensores pueden conectarse por **Profinet RT** o **IO-Link** sobre un segundo puerto del PLC (\(T_{\text{ciclo}} = 4\text{–}8\,\text{ms} < 10\,\text{ms}\)).
- **Dominio de supervisión (N1–N2):** Puerto Ethernet independiente del PLC hacia *switch* de celda conectado a HMI y SCADA vía **OPC-UA** o **Modbus TCP** a \(500\,\text{ms}\) (tiempo real blando).

</details>

---

### Resumen de fórmulas y criterios
- **Jitter:** \(J = L_{\max} - L_{\min}\) (debe cumplirse \(L_{\max} < T_{\text{ciclo}}\)).
- **Tiempo de serialización en el cable:** \(t_{\text{tx}} = \frac{\text{Bytes}_{\text{totales}} \times 8}{\text{Tasa (bps)}}\) (incluyendo preámbulo \(8\,\text{B}\) e IFG \(12\,\text{B}\) en Ethernet).
- **Regla de oro:** El ancho de banda (\(\text{Mbps}\)) no sustituye al determinismo; para \(T_{\text{ciclo}} \le 1\,\text{ms}\) se requiere bus de campo determinista o Ethernet Industrial RT/IRT.

### Bibliografía
- IEC 62264 (ISA-95): *Enterprise-Control System Integration* (Pirámide de automatización).
- Zurawski, R. (2014). *Industrial Communication Technology Handbook* (2nd ed.). CRC Press.
- Felser, M. (2005). *Real-Time Ethernet – Industry Prospective*. Proceedings of the IEEE, 93(6).
