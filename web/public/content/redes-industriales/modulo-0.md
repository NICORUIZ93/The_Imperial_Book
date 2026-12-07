# Módulo 0: Orientación y Puerta de Entrada

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `redes` (Capa 2) y `automatizacion-industrial`.
> - **Resultado verificable:** Diagnosticar tramas Modbus RTU/TCP, seleccionar entre buses deterministas (EtherCAT/Profinet) y diseñar arquitectura OPC-UA.
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre redes corporativas TCP/IP básicas (`redes`) ni ciberseguridad general (`ciberseguridad`).

**Objetivo:** Módulo 0 de orientación y diagnóstico sobre TCP/IP, puertos y tramas.

### Tema 1: Orientación y Puerta de Entrada · Fundamentos · 0,5 h

En planta industrial, un milisegundo de retraso o un par de cables RS-485 invertidos detienen una línea completa. Este curso conecta la electrónica de campo (capas físicas diferenciales) con los protocolos de automatización (Modbus RTU/TCP, CANopen, Profinet, EtherCAT) y la integración segura hacia SCADA/Nube (OPC-UA y modelo Purdue).

#### Mapa del curso

| Módulo | Título | Nivel | Duración | Entregable / Habilidad clave |
|---|---|---|---|---|
| **M0** | Orientación y Puerta de Entrada | Fundamentos | 0,5 h | Diagnóstico de prerrequisitos y entorno Python/Orange Pi |
| **M1** | Pirámide de automatización y determinismo en tiempo real | Fundamentos | 1,5 h | Cálculo de jitter, latencia acotada y selección de bus por nivel |
| **M2** | Capa física RS-485 diferencial y protocolo Modbus RTU | Aplicación | 2,5 h | Cableado con terminación \(120\,\Omega\), tramas RTU y CRC-16 exacto |
| **M3** | Modbus TCP: encapsulación Ethernet y mapeo de registros | Aplicación | 2,0 h | Cabecera MBAP, puerto 502 y decodificación IEEE 754 `float32` |
| **M4** | Bus CAN y CANopen en maquinaria móvil y robótica | Integración | 2,0 h | Arbitraje por ID, cálculo de tasa de bits y tramas PDO/SDO |
| **M5** | Ethernet Industrial en tiempo real: Profinet y EtherCAT | Integración | 2,5 h | Procesamiento al vuelo (*on-the-fly*), RT/IRT y anillo MRP |
| **M6** | OPC-UA: modelado semántico de datos y seguridad OT | Experto | 2,0 h | Espacio de direcciones orientado a objetos y certificados X.509 |
| **M7** | Segmentación OT/IT y diagnóstico de tráfico industrial | Experto | 2,0 h | Modelo Purdue, DMZ industrial y filtros de captura |

```mermaid
flowchart LR
    M0["M0: Diagnóstico"] --> M1["M1: Determinismo"]
    M1 --> M2["M2: RS-485 / Modbus RTU"]
    M2 --> M3["M3: Modbus TCP"]
    M3 --> M4["M4: CAN / CANopen"]
    M4 --> M5["M5: Profinet / EtherCAT"]
    M5 --> M6["M6: OPC-UA"]
    M6 --> M7["M7: Purdue / DMZ / Captura"]
```

#### Instalación del entorno de laboratorio (Python y Orange Pi / Linux)

Todas las tramas, cálculos de CRC-16 y pruebas de cliente/servidor del curso se pueden validar localmente en Python o contra una placa **Orange Pi / Raspberry Pi** con adaptador USB-RS485:

- **Linux / Orange Pi (Debian/Armbian):**
  ```bash
  sudo apt update && sudo apt install -y python3 python3-pip tshark
  pip3 install pymodbus pyserial asyncua python-can
  ```
- **macOS:**
  ```bash
  brew install python wireshark
  pip3 install pymodbus pyserial asyncua python-can
  ```
- **Windows:** Instala Python 3.11+ (marcando *Add to PATH*) y Wireshark; luego ejecuta en PowerShell:
  ```powershell
  pip install pymodbus pyserial asyncua python-can
  ```

---

### Diagnóstico inicial (10 preguntas reales)

Responde las 10 preguntas antes de iniciar el Módulo 1. Si obtienes menos de **8/10**, sigue la **ruta de retorno** indicada en cada solución desplegable.

**1. (Capa 2 y MAC)** ¿Qué dirección utiliza un *switch* Ethernet estándar para reenviar una trama dentro de la misma VLAN de celda?
<details>
<summary>Ver respuesta y ruta de retorno</summary>

- **Respuesta:** La dirección **MAC de destino** (48 bits, Capa 2 del modelo OSI), consultando su tabla CAM. No inspecciona direcciones IP (Capa 3).
- **Ruta de retorno:** Si dudaste, repasa *Conmutación Ethernet y tablas MAC* en el curso prerrequisito `redes`.

</details>

**2. (Subredes y CIDR)** Un PLC tiene la IP `192.168.10.25/26`. ¿Cuál es la máscara de subred en decimal y cuántas direcciones de host útiles admite esa subred de máquina?
<details>
<summary>Ver respuesta y ruta de retorno</summary>

- **Respuesta:** `/26` equivale a `255.255.255.192`. Quedan \(32 - 26 = 6\) bits para host, por lo que hay \(2^6 - 2 = 62\) direcciones útiles (`192.168.10.1` a `192.168.10.62`).
- **Ruta de retorno:** Si fallaste el cálculo CIDR, repasa *Direccionamiento IPv4 y subredes* en `redes`.

</details>

**3. (TCP vs UDP)** ¿Por qué Modbus TCP utiliza **TCP (puerto 502)** mientras que el tráfico cíclico de I/O en tiempo real suele evitar TCP?
<details>
<summary>Ver respuesta y ruta de retorno</summary>

- **Respuesta:** TCP garantiza entrega ordenada y retransmisión ante pérdidas, pero sus *ACK* y algoritmos de congestión introducen latencia variable (*jitter*). Para I/O determinista de milisegundos se prefiere Capa 2 directa (EtherCAT/Profinet RT) o UDP sin estado.
- **Ruta de retorno:** Repasa *Transporte TCP y UDP* en `redes` y profundiza en el **Módulo 1** de este curso.

</details>

**4. (Hexadecimal y bytes)** Convierte el valor decimal `500` a un entero sin signo de 16 bits (`uint16`) en hexadecimal big-endian (dos bytes).
<details>
<summary>Ver respuesta y ruta de retorno</summary>

- **Respuesta:** \(500 = 1 \times 256 + 244 = \text{0x01F4}\). Byte alto: `0x01`, byte bajo: `0xF4`.
- **Ruta de retorno:** Practica conversión binario-hexadecimal antes de abordar el **Módulo 2** (tramas Modbus).

</details>

**5. (Ley de Ohm y caída de tensión)** Por un cable de \(0{,}5\,\Omega\) por conductor (ida y vuelta \(= 1{,}0\,\Omega\)) circula una corriente de \(0{,}4\,\text{A}\). ¿Qué caída de tensión se produce?
<details>
<summary>Ver respuesta y ruta de retorno</summary>

- **Respuesta:** \(V = I \cdot R_{\text{ida+vuelta}} = 0{,}4\,\text{A} \times 1{,}0\,\Omega = 0{,}4\,\text{V}\).
- **Ruta de retorno:** Si olvidaste contar ida y vuelta, repasa circuitos serie en `automatizacion-industrial`.

</details>

**6. (Señales diferenciales vs referenciadas a masa)** ¿Por qué un bus RS-485 transmite la diferencia \(V_A - V_B\) por un par trenzado en lugar de usar un solo hilo respecto a tierra (`GND`)?
<details>
<summary>Ver respuesta y ruta de retorno</summary>

- **Respuesta:** Porque el ruido electromagnético de motores y variadores se acopla por igual a ambos hilos (modo común) y el receptor diferencial lo cancela al restar \(V_A - V_B\).
- **Ruta de retorno:** Este principio se desarrolla en detalle en el **Módulo 2**; repasa *Inmunidad al ruido en lazos industriales* en `automatizacion-industrial`.

</details>

**7. (Ciclo de scan del PLC)** Un PLC tiene un tiempo de ciclo (*scan time*) de \(12\,\text{ms}\). ¿Puede detectar de forma fiable un pulso de sensor de \(4\,\text{ms}\) conectado a una entrada digital estándar (sin interrupción ni contador rápido)?
<details>
<summary>Ver respuesta y ruta de retorno</summary>

- **Respuesta:** No. Según el criterio de muestreo y la arquitectura de lectura cíclica, un pulso menor que el *scan time* puede ocurrir entre dos lecturas consecutivas de la imagen de entradas y perderse por completo.
- **Ruta de retorno:** Repasa *Ciclo de scan del PLC* en `automatizacion-industrial`.

</details>

**8. (Puerto y protocolo ARP)** Si una HMI conoce la IP del PLC (`192.168.10.25`) pero nunca ha hablado con él, ¿qué protocolo usa primero en la red local antes de enviar el paquete TCP SYN al puerto 502?
<details>
<summary>Ver respuesta y ruta de retorno</summary>

- **Respuesta:** **ARP** (*Address Resolution Protocol*), enviando un broadcast de Capa 2 para descubrir la dirección MAC asociada a `192.168.10.25`.
- **Ruta de retorno:** Repasa *Resolución ARP* en `redes`.

</details>

**9. (Bitwise y máscaras)** Un registro de estado de 16 bits vale `0x002A`. ¿Está activo el bit 3 (indexado desde 0, es decir, máscara `0x0008`)?
<details>
<summary>Ver respuesta y ruta de retorno</summary>

- **Respuesta:** `0x002A` en binario es `0000 0000 0010 1010`. El bit 3 (peso \(2^3 = 8\)) vale `1`, luego sí está activo (`0x002A & 0x0008 = 0x0008 != 0`).
- **Ruta de retorno:** Repasa operadores bit a bit (`&`, `|`, `>>`) en Python antes del **Módulo 2**.

</details>

**10. (Seguridad básica OT)** ¿Por qué nunca debe conectarse un PLC directamente a Internet con reenvío de puertos (*port forwarding*) al puerto `502`?
<details>
<summary>Ver respuesta y ruta de retorno</summary>

- **Respuesta:** Modbus TCP carece de autenticación y cifrado nativos; cualquiera que alcance el puerto `502` puede leer registros o escribir bobinas/salidas directamente en el proceso físico.
- **Ruta de retorno:** Se aborda en los **Módulos 6 y 7** (OPC-UA y segmentación Purdue/DMZ).

</details>

---

### Verificación autónoma y rutas de retorno
1. **¿Obtuviste 8/10 o más en el diagnóstico?** Estás listo para avanzar al **Módulo 1**.
2. **¿Fallaste preguntas de IP/MAC/ARP/TCP (1, 2, 3, 8)?** Dedica 30 minutos a repasar `redes` antes de llegar al Módulo 3.
3. **¿Fallaste preguntas de señales/scan PLC (5, 6, 7)?** Repasa `automatizacion-industrial` antes de cablear o dimensionar buses en el Módulo 2.

#### Puente al siguiente módulo
Con el entorno Python/Orange Pi preparado y los fundamentos de Capa 2–4 claros, en el **Módulo 1** analizarás por qué Ethernet estándar no es determinista y cómo se organiza la pirámide de automatización.
