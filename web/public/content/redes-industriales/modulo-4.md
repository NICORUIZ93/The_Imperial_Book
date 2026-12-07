# Módulo 4: Bus CAN y CANopen en maquinaria móvil y robótica

**Objetivo:** Arbitraje no destructivo por ID, tramas PDO/SDO y robustez en entornos ruidosos.

### Tema 1: Bus CAN y CANopen en maquinaria móvil y robótica · Integración · 2,0 h

#### Problema de apertura
En un brazo robótico móvil con 6 articulaciones conectadas por CAN a \(500\,\text{kbps}\), el controlador de seguridad envía una trama de parada de emergencia (`COB-ID = 0x081`) exactamente en el mismo microsegundo en que un sensor de temperatura envía una lectura (`COB-ID = 0x385`). En Ethernet clásico habría colisión y backoff aleatorio. ¿Qué ocurre en el bus CAN y cuánto tarda la trama ganadora?

#### Marco teórico y modelo mental

##### 1. Arbitraje no destructivo por bit (CSMA/CD+AMP)
CAN (*Controller Area Network*, ISO 11898) utiliza un par diferencial (`CAN_H`, `CAN_L`) terminado con \(120\,\Omega\) en cada extremo. Su nivel físico implementa una lógica **wired-AND**:
- **Bit Dominante (`0`):** Un transceptor impone tensión diferencial (\(\approx 2\,\text{V}\) entre `CAN_H` y `CAN_L`). Gana siempre sobre el recesivo.
- **Bit Recesivo (`1`):** El bus queda en reposo (\(V_{\text{diff}} \approx 0\,\text{V}\)).

Cuando dos nodos transmiten simultáneamente el campo de **Arbitraje (ID de 11 bits)**, ambos escuchan el bus bit a bit:
- En cuanto un nodo envía `1` (recesivo) pero lee `0` (dominante), sabe que otro nodo tiene un ID menor (mayor prioridad) y **se retira de inmediato sin corromper la trama ganadora**.
- **Regla de prioridad:** **Menor ID numérico = Mayor prioridad** (`0x081` gana siempre frente a `0x385`).

```mermaid
sequenceDiagram
    participant N1 as Nodo Parada (ID 0x081 = 000 1000 0001)
    participant Bus as Bus CAN (Wired-AND)
    participant N2 as Nodo Temp (ID 0x385 = 011 1000 0101)
    Note over N1,N2: Ambos empiezan SOF = 0 y bit 10 = 0
    N1->>Bus: Bit 9 = 0 (Dominante)
    N2->>Bus: Bit 9 = 1 (Recesivo)
    Bus-->>N2: Lee 0 -> Pierde arbitraje y pasa a escucha
    N1->>Bus: Continúa trama sin retraso ni colisión
```

##### 2. CANopen: PDO vs SDO y COB-ID
CAN solo define Capas 1 y 2; **CANopen** (CiA 301) añade la Capa 7 (Diccionario de Objetos) y distingue dos canales clave:
- **PDO (*Process Data Object*):** Datos cíclicos de tiempo real (consignas de velocidad, encoders), sin confirmación (*overhead* mínimo, hasta 8 bytes).
- **SDO (*Service Data Object*):** Configuración y diagnóstico (lectura/escritura puntual en el Diccionario de Objetos), con confirmación cliente-servidor.
- **NMT / SYNC / EMCY:** Gestión de estado (`Pre-Operational` \(\rightarrow\) `Operational`), sincronización y emergencias.

#### Ejemplo resuelto paso a paso (verificado en Python)
En el problema de apertura (\(500\,\text{kbps}\), ID estándar de 11 bits, 8 bytes de datos):
1. **¿Qué trama gana el arbitraje?**
   - `0x081` \(= \text{000 1000 0001}_2\)
   - `0x385` \(= \text{011 1000 0101}_2\)
   El bit 10 (MSB) es `0` en ambos. En el bit 9, `0x081` envía `0` (dominante) y `0x385` envía `1` (recesivo). **`0x081` gana inmediatamente** sin perder un solo ciclo de reloj.
2. **¿Cuánto tarda la trama en el bus?**
   Una trama CAN estándar con 8 bytes de datos tiene **111 bits nominales** (sin *bit stuffing*) y hasta **135 bits en el peor caso** (con *bit stuffing* cada 5 bits iguales):
   - Nominal: \(t_{\text{nom}} = \frac{111}{500\,000\,\text{bps}} = 222{,}0\,\mu\text{s}\).
   - Peor caso: \(t_{\max} = \frac{135}{500\,000\,\text{bps}} = 270{,}0\,\mu\text{s}\).

#### Práctica guiada (predice antes de desplegar)
¿Por qué la longitud máxima de un bus CAN clásico disminuye drásticamente al subir la velocidad (ej. de \(\sim 1000\,\text{m}\) a \(50\,\text{kbps}\) hasta \(\sim 40\,\text{m}\) a \(1\,\text{Mbps}\))?

<details>
<summary>Comprobar predicción</summary>

Porque durante el **arbitraje bit a bit**, la señal debe viajar ida y vuelta por todo el bus dentro de un **solo tiempo de bit** (\(t_{\text{bit}} = 1\,\mu\text{s}\) a \(1\,\text{Mbps}\)). Dado que la velocidad de propagación en cobre es \(\approx 5\,\text{ns/m}\), a \(1\,\text{Mbps}\) el retardo ida y vuelta de \(40\,\text{m}\) (\(400\,\text{ns}\)) ya consume casi la mitad del bit; un cable más largo rompería el arbitraje síncrono.

</details>

#### Detecta el error
Un ingeniero conecta un servodrive CANopen nuevo al bus, observa el LED verde parpadeando (*Pre-Operational*) y logra leer parámetros vía **SDO**, pero el drive ignora las consignas cíclicas enviadas por **RPDO1**. ¿Qué paso de inicialización olvidó el maestro?

<details>
<summary>Ver diagnóstico del error</summary>

En CANopen, los canales **PDO están deshabilitados en el estado `Pre-Operational`** (solo funcionan SDO, NMT y Heartbeat). El maestro debe enviar el comando NMT **`Start Remote Node` (`0x01`, Node-ID)** en el COB-ID `0x000` para pasar el esclavo a estado **`Operational`**.

</details>

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Ordena de mayor a menor prioridad de arbitraje los siguientes `COB-ID` de CAN estándar (11 bits): `0x201` (RPDO1 Nodo 1), `0x080` (SYNC), `0x181` (TPDO1 Nodo 1), `0x601` (SDO Rx Nodo 1), `0x000` (NMT).

<details>
<summary>Ver solución paso a paso</summary>

En CAN, **menor ID = mayor prioridad** porque los ceros son dominantes:
1. `0x000` (NMT — máxima prioridad)
2. `0x080` (SYNC)
3. `0x181` (TPDO1 Nodo 1)
4. `0x201` (RPDO1 Nodo 1)
5. `0x601` (SDO Rx Nodo 1 — menor prioridad, configuración no crítica)

</details>

#### Ejercicio 2 (Nivel 2 · Aplicación)
Un bus CAN a \(250\,\text{kbps}\) transporta 400 tramas por segundo de 8 bytes de datos cada una. Asumiendo un promedio de \(120\,\text{bits/trama}\) (incluyendo *bit stuffing*), calcula el **factor de utilización del bus (%)** y evalúa si es seguro (el límite recomendado en diseño es \(< 50\,\%\) para garantizar baja latencia).

<details>
<summary>Ver solución paso a paso</summary>

1. Bits por segundo ocupados:
   $$400\,\text{tramas/s} \times 120\,\text{bits/trama} = 48\,000\,\text{bps}$$
2. Utilización del bus:
   $$U = \frac{48\,000}{250\,000} \times 100\,\% = 19{,}2\,\%$$
3. **Evaluación:** \(19{,}2\,\% < 50\,\%\), el bus tiene amplio margen de seguridad para tramas de emergencia sin saturación.

</details>

#### Ejercicio 3 (Nivel 3 · Integración)
Con `python-can` en una Orange Pi (`can0` a \(500\,\text{kbps}\)), debes enviar la trama NMT `Start Remote Node` al Nodo 5 (`COB-ID = 0x000`, datos `[0x01, 0x05]`) y luego enviar por RPDO1 (`COB-ID = 0x205`) una consigna de velocidad `int32` Little-Endian igual a `1500` rpm. Escribe los bytes exactos de ambas tramas.

<details>
<summary>Ver solución paso a paso</summary>

1. **Trama NMT:** `ID = 0x000`, `DLC = 2`, `Data = [0x01, 0x05]`.
2. **Consigna `1500` en `int32` Little-Endian (CANopen codifica datos en Little-Endian):**
   \(1500 = \text{0x000005DC}\) → en Little-Endian: `DC 05 00 00`.
3. **Trama RPDO1:** `ID = 0x205`, `DLC = 4`, `Data = [0xDC, 0x05, 0x00, 0x00]`.

</details>

---

### Resumen de fórmulas y criterios
- **Regla de arbitraje CAN:** `0` es dominante, `1` es recesivo; **menor COB-ID = mayor prioridad**.
- **Utilización del bus:** \(U = \frac{N_{\text{tramas/s}} \times \text{bits/trama}}{\text{Baudrate}} \times 100\,\%\) (mantener \(U < 40\text{–}50\,\%\)).
- **CANopen:** PDO = tiempo real cíclico (solo en `Operational`); SDO = configuración punto a punto.

### Bibliografía
- ISO 11898-1: *Road vehicles — Controller area network (CAN) — Data link layer and physical signalling*.
- CAN in Automation (CiA) 301: *CANopen application layer and communication profile*.
