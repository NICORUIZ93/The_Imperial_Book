# Módulo 3: Modbus TCP: encapsulación Ethernet y mapeo de registros

**Objetivo:** Puerto 502, MBAP Header, *endianness* (Big/Little Endian en floats de 32 bits) y diagnóstico.

### Tema 1: Modbus TCP: encapsulación Ethernet y mapeo de registros · Aplicación · 2,0 h

#### Problema de apertura
Tu script en Python lee dos Holding Registers consecutivos de un caudalímetro por Modbus TCP (`0x51EC` y `0x4296`) y al unirlos como `float32` muestra `1.2684e+11 L/min` en lugar de `75.16 L/min`. La conexión TCP al puerto `502` funciona y no hay errores de protocolo. ¿Qué ocurrió con los bytes?

#### Marco teórico y modelo mental

##### 1. Encapsulación Modbus TCP y Cabecera MBAP
Modbus TCP toma la **PDU** de Modbus (Código de Función + Datos), **elimina el CRC-16** (porque Ethernet ya incluye FCS/CRC-32 y TCP garantiza integridad) y antepone una cabecera de 7 bytes llamada **MBAP (*Modbus Application Protocol Header*)** sobre el puerto **TCP 502**:

| Campo MBAP | Tamaño | Significado |
|---|---|---|
| **Transaction ID** | 2 bytes | Identificador incremental para emparejar cada petición con su respuesta |
| **Protocol ID** | 2 bytes | Siempre `0x0000` (indica protocolo Modbus) |
| **Length** | 2 bytes | Longitud en bytes de lo que sigue (`Unit ID` + `PDU`) |
| **Unit ID** | 1 byte | Identificador de esclavo (útil al cruzar pasarelas TCP→RTU; suele ser `0x01` o `0xFF`) |

##### 2. El problema del *Endianness* en `float32` (IEEE 754)
Modbus solo define registros de **16 bits**. Para transmitir un número real de 32 bits (`float32` IEEE 754, compuesto por 4 bytes `A B C D`), distintos fabricantes ordenan los bytes y palabras de forma diferente:
- **Big-Endian puro (`ABCD`):** Registro \(N = \text{AB}\), Registro \(N+1 = \text{CD}\). (Estándar de red y Python `>f`).
- **Big-Endian con *Word Swap* (`CDAB`):** Muy común en PLCs (Modicon/Schneider, algunos Delta/Siemens). El registro \(N\) trae la palabra baja `CD` y el registro \(N+1\) trae la palabra alta `AB`.
- **Little-Endian con *Word Swap* (`DCBA`):** Totalmente invertido respecto a red (`<f`).
- **Little-Endian con *Byte Swap* (`BADC`):** Raro, pero existe en equipos antiguos.

> **Regla práctica:** Si un `float32` leído por Modbus da valores absurdos como \(10^{23}\) o \(10^{-38}\), el enlace TCP está sano: tienes un problema de **orden de bytes/palabras (*endianness*)**.

#### Ejemplo resuelto paso a paso (verificado en Python)
Construye una petición Modbus TCP para leer 2 registros desde la dirección `0x0000` del `Unit ID = 1` (Transaction ID `0x0001`), y decodifica el valor `123.45` en `ABCD` frente a un error de *Word Swap* (`CDAB`).

- **Paso 1 (Trama de petición Modbus TCP):**
  - `Transaction ID`: `00 01`
  - `Protocol ID`: `00 00`
  - `Length`: `00 06` (`Unit ID` 1B + `FC03` 1B + `Addr` 2B + `Qty` 2B = 6 bytes)
  - `Unit ID`: `01`
  - `PDU`: `03 00 00 00 02`
  - **Trama completa (12 bytes):** `00 01 00 00 00 06 01 03 00 00 00 02`
- **Paso 2 (Codificación `123.45` en IEEE 754 `float32`):**
  En Python (`struct.pack(">f", 123.45)`), los 4 bytes `ABCD` son `42 F6 E6 66`:
  - Registro 0 = `0x42F6`, Registro 1 = `0xE666`.
- **Paso 3 (Qué pasa si el cliente lee `CDAB` sin reordenar):**
  Si los registros llegan invertidos (`0xE666`, `0x42F6`) y los interpretas directamente como `>f`, obtienes `-2.718449e+23`.

#### Práctica guiada (predice antes de desplegar)
Un analizador de redes responde a una petición Modbus TCP (`Transaction ID = 0x002A`) con la trama `00 2A 00 00 00 05 01 03 02 00 F0`. ¿Cuál es el valor decimal del registro leído y por qué `Length` vale `0x0005`?

<details>
<summary>Comprobar predicción</summary>

- `Length = 0x0005` porque después del campo `Length` vienen exactamente **5 bytes**: `Unit ID (01)` + `FC (03)` + `Byte Count (02)` + `Data (00 F0)`.
- El registro leído es `0x00F0` \(= 240\) en decimal.

</details>

#### Detecta el error
Un alumno escribe una trama Modbus TCP para leer 10 registros (`FC03`) usando `00 01 00 00 00 06 01 03 00 00 00 0A 74 17`. El servidor cierra la conexión o devuelve error de longitud. ¿Por qué?

<details>
<summary>Ver diagnóstico del error</summary>

El alumno pegó un CRC-16 (`74 17`) al final de una trama **Modbus TCP**. En Modbus TCP **no existe CRC-16** en la capa de aplicación; además, `Length` indica `00 06` (6 bytes), por lo que esos 2 bytes sobran y corrompen el flujo TCP.

</details>

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Decodifica la siguiente trama de respuesta Modbus TCP byte por byte:
`00 0F 00 00 00 07 01 03 04 01 F4 03 E8`

<details>
<summary>Ver solución paso a paso</summary>

- `00 0F`: Transaction ID \(= 15\).
- `00 00`: Protocol ID \(= 0\) (Modbus).
- `00 07`: Length \(= 7\) bytes siguientes.
- `01`: Unit ID \(= 1\).
- `03`: Función `FC03` (Read Holding Registers).
- `04`: Byte count \(= 4\) bytes de datos (\(2\) registros de 16 bits).
- `01 F4`: Registro 1 \(= \text{0x01F4} = 500\).
- `03 E8`: Registro 2 \(= \text{0x03E8} = 1000\).

</details>

#### Ejercicio 2 (Nivel 2 · Aplicación)
Un sensor de presión devuelve por Modbus TCP los registros `0x4248` y `0x0000` en formato Big-Endian puro (`ABCD`). Decodifica manualmente el `float32` IEEE 754 (signo, exponente y mantisa) y verifica el resultado.

<details>
<summary>Ver solución paso a paso</summary>

1. Concatenamos los 32 bits: `0x42480000` = `0100 0010 0100 1000 0000 0000 0000 0000`₂.
2. **Signo (\(S\)):** Bit 31 \(= 0\) (positivo).
3. **Exponente (\(E\)):** Bits 30–23 \(= \text{10000100}_2 = 132\). Exponente real \(= E - 127 = 132 - 127 = 5\).
4. **Mantisa (\(M\)):** Bits 22–0 \(= \text{1001000...}_2 = 2^{-1} + 2^{-4} = 0{,}5 + 0{,}0625 = 0{,}5625\).
5. **Valor:** \((-1)^0 \times (1 + 0{,}5625) \times 2^5 = 1{,}5625 \times 32 = 50{,}0\).

</details>

#### Ejercicio 3 (Nivel 3 · Integración)
Resuelve el problema de apertura: el caudalímetro envía los registros `0x51EC` y `0x4296` en formato *Word Swap* (`CDAB`). Escribe un fragmento en Python usando `struct` que reordene las palabras a `ABCD` y muestre el caudal real con 2 decimales.

<details>
<summary>Ver solución paso a paso</summary>

```python
import struct

reg0, reg1 = 0x51EC, 0x4296  # Llegan en orden CD, AB
# Reordenamos a Big-Endian ABCD: palabra alta (reg1) primero, baja (reg0) después
raw_abcd = struct.pack(">HH", reg1, reg0)  # bytes: 42 96 51 EC
caudal = struct.unpack(">f", raw_abcd)[0]
print(f"Caudal real: {caudal:.2f} L/min")
# Salida: Caudal real: 75.16 L/min
```

</details>

---

### Resumen de fórmulas y criterios
- **Cabecera MBAP:** `Transaction ID (2B) | Protocol ID (2B, 0x0000) | Length (2B) | Unit ID (1B)`.
- **Puerto estándar:** `TCP 502` (sin CRC-16 en la trama).
- **Decodificación IEEE 754 `float32`:** \((-1)^S \times (1 + M) \times 2^{E - 127}\); verificar siempre si el esclavo usa `ABCD`, `CDAB`, `DCBA` o `BADC`.

### Bibliografía
- Modbus Organization (2006). *Modbus Messaging on TCP/IP Implementation Guide V1.0b*.
- IEEE Std 754-2019: *IEEE Standard for Floating-Point Arithmetic*.
