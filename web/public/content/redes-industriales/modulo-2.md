# Módulo 2: Capa física RS-485 diferencial y protocolo Modbus RTU

**Objetivo:** Par trenzado diferencial, terminación de 120 Ω, registros Coils/Holding Registers y cálculo CRC-16.

### Tema 1: Capa física RS-485 diferencial y protocolo Modbus RTU · Aplicación · 2,5 h

![Bus diferencial RS-485](/content/figures/circuitos/redes-industriales-m2-rs485.svg)

#### Problema de apertura
Conectas un medidor de energía a una Orange Pi mediante un adaptador USB-RS485 por un cable de \(120\,\text{m}\) que pasa paralelo a un variador de frecuencia. En el osciloscopio ves reflexiones de señal y en Python recibes `CRC Error`. ¿Qué dos fallos físicos y de trama debes verificar primero?

#### Marco teórico y modelo mental

##### 1. Capa física RS-485 (TIA-485-A)
RS-485 es un estándar de **capa física** (no es un protocolo) que transmite datos en **par trenzado diferencial** sobre dos hilos (`A`/`D-` y `B`/`D+`, más una referencia común `GND`/pantalla):
- **Señal diferencial:** El receptor evalúa \(V_{\text{diff}} = V_B - V_A\) (o según nomenclatura del fabricante, \(|V_A - V_B| \ge 200\,\text{mV}\)). El ruido electromagnético inducido en ambos hilos se cancela por rechazo en modo común.
- **Topología obligatoria:** **Bus lineal (*daisy-chain*)**. Las derivaciones (*stubs*) largas provocan reflexiones de onda; deben mantenerse lo más cortas posible (\(< 1\,\text{m}\) en altas velocidades). Nunca usar topología en estrella sin repetidores.
- **Resistencias de terminación (\(120\,\Omega\)):** Se colocan **únicamente en los dos extremos físicos del bus** para igualar la impedancia característica del par trenzado (\(Z_0 \approx 120\,\Omega\)) y evitar reflexiones.
- **Carga de unidad (Unit Load, UL):** Un bus RS-485 soporta hasta \(32\,\text{UL}\) (\(1\,\text{UL} = 12\,\text{k}\Omega\)). Con transceptores modernos de \(\frac{1}{8}\,\text{UL}\), se alcanzan hasta \(32 \times 8 = 256\) nodos físicos (aunque Modbus RTU limita el direccionamiento unicast a esclavos `1`–`247`).

```mermaid
flowchart LR
    R1["Terminador 120 Ω"] --- M["Maestro (Orange Pi / PLC)"]
    M --- S1["Esclavo 1 (Medidor)"]
    S1 --- S2["Esclavo 2 (VFD)"]
    S2 --- R2["Terminador 120 Ω"]
```

##### 2. Protocolo Modbus RTU: Temporización y Modelo de Datos
Modbus RTU opera en modo **Maestro-Esclavo (Cliente-Servidor)** sobre línea serie (típicamente `8N1` o `8E1`: \(11\,\text{bits/byte}\) con paridad o \(10\,\text{bits/byte}\) sin paridad; la norma exige \(11\,\text{bits}\) usando 2 bits de stop cuando no hay paridad: `8N2`).
- **Delimitación de trama:** No hay byte de inicio ni fin; las tramas se separan por un silencio mínimo de **\(3{,}5\) tiempos de carácter (\(t_{3.5}\))** antes y después de la trama. Para tasas \(> 19\,200\,\text{bps}\), la especificación fija \(t_{3.5} = 1{,}750\,\text{ms}\).
- **Cuatro tablas de datos estándar:**

| Tabla | Tipo de dato | Acceso | Códigos de función (FC) comunes |
|---|---|---|---|
| **Coils (Bobinas)** | 1 bit | Lectura / Escritura | `FC01` (leer), `FC05` (escribir 1), `FC15/0x0F` (escribir N) |
| **Discrete Inputs** | 1 bit | Solo lectura | `FC02` (leer) |
| **Input Registers** | 16 bits (`uint16`/`int16`) | Solo lectura | `FC04` (leer) |
| **Holding Registers** | 16 bits (`uint16`/`int16`) | Lectura / Escritura | `FC03` (leer), `FC06` (escribir 1), `FC16/0x10` (escribir N) |

##### 3. Cálculo del CRC-16 Modbus
Toda trama Modbus RTU termina con 2 bytes de **CRC-16** (polinomio reflejado `0xA001`, valor inicial `0xFFFF`).
> **Regla crítica de orden de bytes:** El CRC calculado de 16 bits se transmite **Little-Endian (Byte Bajo primero, Byte Alto después)** al final de la trama, mientras que los datos/direcciones de la PDU van en **Big-Endian**.

#### Ejemplo resuelto paso a paso (verificado en Python)
Construye y valida la trama Modbus RTU para leer **3 Holding Registers** a partir de la dirección `0x006B` (107 decimal) del **Esclavo 1**, y decodifica una respuesta válida.

- **Paso 1 (Petición PDU + Dirección):**
  - Dirección esclavo: `01`
  - Función `FC03` (Read Holding Registers): `03`
  - Dirección inicial (`107` = `0x006B`, Big-Endian): `00 6B`
  - Cantidad de registros (`3` = `0x0003`, Big-Endian): `00 03`
  - Bytes sin CRC: `01 03 00 6B 00 03`
- **Paso 2 (Cálculo de CRC-16):**
  Aplicando el algoritmo CRC-16 Modbus (`init=0xFFFF`, `poly=0xA001`) sobre `01 03 00 6B 00 03`:
  $$\text{CRC} = \text{0x1774}$$
  En orden de transmisión (**Low byte primero, High byte después**): `74 17`.
  - **Trama completa de petición:** `01 03 00 6B 00 03 74 17`
- **Paso 3 (Respuesta del esclavo):**
  El esclavo responde con los valores `555` (`0x022B`), `0` (`0x0000`) y `100` (`0x0064`), precedidos por `Byte Count = 6` (`06`):
  - Bytes sin CRC: `01 03 06 02 2B 00 00 00 64`
  - CRC-16 calculado: `0x7A05` → en trama: `05 7A`
  - **Trama completa de respuesta:** `01 03 06 02 2B 00 00 00 64 05 7A`

Puedes comprobarlo en tu terminal con Python:
```python
def modbus_crc16(data: bytes) -> bytes:
    crc = 0xFFFF
    for b in data:
        crc ^= b
        for _ in range(8):
            crc = (crc >> 1) ^ 0xA001 if (crc & 1) else (crc >> 1)
    return crc.to_bytes(2, "little")

req = bytes.fromhex("01 03 00 6B 00 03")
print((req + modbus_crc16(req)).hex(" ").upper())
# Salida: 01 03 00 6B 00 03 74 17
```

#### Práctica guiada (predice antes de desplegar)
En un bus RS-485 de \(9600\,\text{bps}\) configurado como `8E1` (\(11\,\text{bits/byte}\)), calcula cuánto dura \(1\,\text{carácter}\) y cuál es el silencio mínimo \(t_{3.5}\) que el maestro debe esperar antes de transmitir una nueva trama.

<details>
<summary>Comprobar predicción</summary>

- Tiempo por carácter: \(t_{\text{char}} = \frac{11\,\text{bits}}{9600\,\text{bps}} = 1{,}1458\,\text{ms}\).
- Silencio mínimo \(t_{3.5}\): \(3{,}5 \times 1{,}1458\,\text{ms} = 4{,}0104\,\text{ms}\).

</details>

#### Detecta el error
Un técnico captura la trama `02 03 00 00 00 02 38 C4` enviada hacia el Esclavo 2, pero el PLC ignora todas las peticiones sin siquiera responder un código de excepción. ¿Qué está mal en la trama?

<details>
<summary>Ver diagnóstico del error</summary>

El CRC-16 de `02 03 00 00 00 02` es `0x38C4`, pero el técnico escribió el CRC en **Big-Endian (`38 C4`)** en lugar de **Little-Endian (`C4 38`)**. Al fallar la comprobación de CRC en el esclavo, la norma Modbus RTU exige **descartar la trama en silencio** (sin enviar excepción). La trama correcta es: `02 03 00 00 00 02 C4 38`.

</details>

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Construye la trama completa Modbus RTU (con CRC-16) para leer **8 Coils** (`FC01`) a partir de la dirección `0x0013` (19 decimal) del **Esclavo 5**.

<details>
<summary>Ver solución paso a paso</summary>

1. Bytes de datos: Esclavo `05`, Función `01`, Dirección `00 13`, Cantidad `00 08`.
2. PDU+Dir: `05 01 00 13 00 08`.
3. CRC-16 de `05 01 00 13 00 08`: `0x8DCD` → Little-Endian: `CD 8D`.
4. **Trama final:** `05 01 00 13 00 08 CD 8D`.

</details>

#### Ejercicio 2 (Nivel 2 · Aplicación)
Necesitas escribir el valor `500` (consigna de frecuencia \(50{,}0\,\text{Hz}\) con escala \(\times 10\)) en el Holding Register `0x0001` del variador **Esclavo 3** usando `FC06` (*Write Single Register*). Obtén la trama completa en hexadecimal y calcula cuánto tarda en transmitirse a \(19\,200\,\text{bps}\) (`8E1`, \(11\,\text{bits/byte}\)).

<details>
<summary>Ver solución paso a paso</summary>

1. `500` en hexadecimal de 16 bits es `0x01F4`.
2. Bytes sin CRC: `03 06 00 01 01 F4`.
3. CRC-16: `0xFFD9` → Little-Endian: `D9 FF`.
4. **Trama final (8 bytes):** `03 06 00 01 01 F4 D9 FF`.
5. **Tiempo de transmisión:**
   $$t_{\text{frame}} = 8\,\text{bytes} \times \frac{11\,\text{bits/byte}}{19\,200\,\text{bps}} = \frac{88}{19\,200}\,\text{s} = 4{,}5833\,\text{ms}$$

</details>

#### Ejercicio 3 (Nivel 3 · Integración)
Construye la trama `FC16` (`0x10`, *Write Multiple Registers*) para escribir simultáneamente dos consignas en el **Esclavo 1** a partir del registro `0x0010` (16 decimal): registro 16 \(= 3000\) (`0x0BB8`) y registro 17 \(= 500\) (`0x01F4`). Incluye dirección, función, dirección inicial, cantidad de registros, *byte count*, datos y CRC-16.

<details>
<summary>Ver solución paso a paso</summary>

1. Cabecera: Esclavo `01`, Función `10`, Dirección inicial `00 10`, Cantidad `00 02`, *Byte count* (`2 regs × 2 bytes = 4`): `04`.
2. Datos (Big-Endian): `0B B8` y `01 F4`.
3. Bytes sin CRC (11 bytes): `01 10 00 10 00 02 04 0B B8 01 F4`.
4. CRC-16: `0xB570` → Little-Endian: `70 B5`.
5. **Trama final (13 bytes):** `01 10 00 10 00 02 04 0B B8 01 F4 70 B5`.

</details>

---

### Resumen de fórmulas y criterios
- **Tiempo de carácter serie:** \(t_{\text{char}} = \frac{\text{bits/byte}}{\text{baudrate}}\); silencio entre tramas \(t_{3.5} = 3{,}5 \cdot t_{\text{char}}\) (para \(\le 19\,200\,\text{bps}\)) o \(1{,}75\,\text{ms}\) fijo (para \(> 19\,200\,\text{bps}\)).
- **Terminación RS-485:** Exactamente dos resistencias de \(120\,\Omega\) en los extremos del bus lineal.
- **Modbus RTU:** Datos Big-Endian, **CRC-16 Little-Endian** (Lo, Hi) con polinomio `0xA001` e inicio `0xFFFF`.

### Bibliografía
- Modbus Organization (2006). *Modbus over Serial Line Specification and Implementation Guide V1.02*.
- Modbus Organization (2012). *Modbus Application Protocol Specification V1.1b3*.
- TIA/EIA-485-A: *Electrical Characteristics of Generators and Receivers for Use in Balanced Digital Multipoint Systems*.
