# Módulo 7: Segmentación OT/IT y diagnóstico de tráfico industrial

**Objetivo:** Aislamiento de celdas PLC (Purdue Model), DMZ industrial y captura de paquetes.

### Tema 1: Segmentación OT/IT y diagnóstico de tráfico industrial · Experto · 2,0 h

#### Problema de apertura
El departamento de IT conecta la red de oficinas directamente a la red de PLCs para leer reportes de producción de una base de datos SQL. Tres semanas después, un *ransomware* en un PC de contabilidad escanea la red corporativa y detiene los 14 PLCs de la planta. ¿Qué arquitectura de red evita este contagio lateral y cómo se inspecciona tráfico industrial sin afectar el determinismo?

#### Marco teórico y modelo mental

##### 1. El Modelo Purdue (ISA-95 / IEC 62443) y la DMZ Industrial
El principio fundamental de la segmentación OT/IT es **prohibir cualquier conexión directa entre la red corporativa (IT, Nivel 4) y las celdas de control (OT, Niveles 0–2)**:
- **Niveles 0–2 (Zona de Control / Celdas):** Sensores, PLCs, HMIs locales y buses de campo. Aislados en VLANs o subredes independientes por línea/celda con *switches* industriales.
- **Nivel 3 (Operaciones de Planta):** Servidores SCADA centrales, Historiadores, MES local.
- **Nivel 3.5 — DMZ Industrial (Zona Desmilitarizada):** Actúa como **cortafuegos lógico y ruptura de protocolo** entre OT e IT. Ningún paquete atraviesa directamente de Nivel 4 a Nivel 2; los datos se replican en servidores puente (*Jump Host*, *Historian Mirror*, *Broker* o *Reverse Proxy*) dentro de la DMZ.

```mermaid
flowchart TB
    IT["Nivel 4: Red Corporativa IT / ERP"] <-->|"Firewall Externo (Solo puertos DMZ)"| DMZ["Nivel 3.5: DMZ Industrial (Historian Mirror / Jump Host)"]
    DMZ <-->|"Firewall Interno (Reglas estrictas OT)"| N3["Nivel 3: SCADA / Historiador Principal"]
    N3 <-->|"VLAN Control / Firewall de Celda"| N2["Nivel 1-2: PLCs y HMIs de Celda"]
    N2 <-->|"Bus de campo aislado"| N0["Nivel 0: Sensores y Actuadores"]
```

##### 2. Diagnóstico de tráfico industrial sin perturbar el proceso
Para capturar paquetes en producción con Wireshark o `tshark` (por ejemplo, desde una Orange Pi o portátil de diagnóstico):
- **Nunca usar ARP spoofing ni hubs improvisados** en enlaces de control crítico.
- Usar un puerto **SPAN / Port Mirroring** configurado en el *switch* gestionado de la celda (copia pasiva del tráfico hacia el puerto de diagnóstico) o un **Network TAP** físico.
- **Filtros esenciales de Wireshark / `tshark`:**
  - `mbtcp` o `tcp.port == 502` → Tráfico Modbus TCP.
  - `opcua` o `tcp.port == 4840` → Tráfico OPC-UA.
  - `pn_rt || pn_io` → Tráfico Profinet RT/IO.
  - `ecat` → Tráfico EtherCAT.
  - `tcp.analysis.retransmission` → Detectar pérdidas de paquetes o congestión.

#### Ejemplo resuelto paso a paso
En una captura `tshark` sobre el puerto SPAN del *switch* de celda ves repetidamente:
- `192.168.20.10 -> 192.168.20.50 TCP [SYN] Len=0` seguido a los \(1000\,\text{ms}\) por `[TCP Retransmission] SYN`, sin `[SYN, ACK]`.
- Y en otro flujo hacia un PLC distinto (`192.168.20.51`):
  `Modbus/TCP Query: Read Holding Registers`, seguido de `Modbus/TCP Exception: Illegal Data Address (0x02)`.

**Interpretación paso a paso:**
1. **Caso `.50`:** El PLC `.50` no responde al handshake TCP en el puerto `502` (equipo apagado, IP incorrecta, firewall bloqueando o servicio Modbus TCP deshabilitado). No es un error de mapeo de registros: **no hay sesión TCP**.
2. **Caso `.51`:** La conexión TCP al puerto `502` **sí funciona**, pero el SCADA está pidiendo una dirección de registro que no existe en el PLC (`Exception Code 0x02: Illegal Data Address`).

#### Práctica guiada (predice antes de desplegar)
Un gerente pide acceso remoto directo por RDP (`TCP 3389`) desde su portátil corporativo hasta el PC del SCADA en Nivel 2 para ver pantallas desde casa. ¿Por qué viola el Modelo Purdue y cuál es la alternativa segura?

<details>
<summary>Comprobar predicción</summary>

Viola el Modelo Purdue porque abre un túnel directo desde Nivel 4 (o externo) hasta Nivel 2, permitiendo que cualquier malware en el portátil salte directo a la red de PLCs. **Alternativa segura:** Autenticación VPN + MFA hacia un **Jump Host (Bastion)** en la **DMZ (Nivel 3.5)**, o replicar las pantallas/datos en un servidor web de solo lectura en la DMZ.

</details>

#### Detecta el error
Un técnico configura un firewall entre la DMZ y la red de PLCs con la regla: `ALLOW ANY from DMZ_IP to PLC_SUBNET port ANY` para "no complicarse buscando puertos". ¿Qué riesgo crítico introduce esta regla?

<details>
<summary>Ver diagnóstico del error</summary>

Una regla `port ANY` permite que un atacante que comprometa la DMZ acceda no solo al puerto de datos (`4840` OPC-UA o `502` Modbus), sino también a los puertos de **programación/descarga de firmware del PLC** (ej. `102` S7, `44818` EtherNet/IP, HTTP/SNMP), pudiendo detener o reescribir la lógica de seguridad del proceso. Debe aplicarse **lista blanca mínima** (*least privilege*): solo IP origen exacta, IP destino exacta y puerto TCP/UDP exacto.

</details>

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Asocia cada elemento al nivel correcto del Modelo Purdue (0, 1, 2, 3, 3.5, 4):
a) Servidor ERP SAP.
b) PLC Siemens S7-1200 controlando una bomba.
c) Sensor inductivo 24 VDC.
d) Servidor *Historian Mirror* de solo lectura para reportes corporativos.

<details>
<summary>Ver solución paso a paso</summary>

- **a)** Nivel 4 (Corporativo / IT).
- **b)** Nivel 1 (Control básico).
- **c)** Nivel 0 (Proceso físico / campo).
- **d)** Nivel 3.5 (DMZ Industrial).

</details>

#### Ejercicio 2 (Nivel 2 · Aplicación)
En una captura de tráfico Modbus TCP notas que el cliente SCADA envía `Transaction ID = 0x0014` (`FC03`) y el PLC responde con `FC = 0x83` y código de excepción `0x04`. ¿Qué significa el bit más significativo en `0x83` y qué indica el código `0x04`?

<details>
<summary>Ver solución paso a paso</summary>

1. En Modbus, cuando un servidor devuelve un error, suma `0x80` al código de función original: `0x03 + 0x80 = 0x83` (error en `FC03`).
2. El código de excepción **`0x04` (*Server Device Failure*)** indica un fallo interno irrecuperable en el dispositivo esclavo al intentar ejecutar la lectura solicitada (distinto de `0x02` dirección ilegal o `0x03` valor ilegal).

</details>

#### Ejercicio 3 (Nivel 3 · Diseño)
Redacta las reglas mínimas de firewall (Origen, Destino, Protocolo/Puerto, Acción) para permitir que un **Historiador Principal en Nivel 3** (`10.10.30.10`) lea datos por OPC-UA de **un PLC en Nivel 1** (`10.10.10.20`), y que un **servidor BI en Nivel 4** (`172.16.5.100`) consulte esos datos replicados en un **Historian Mirror en DMZ 3.5** (`10.20.35.10`, SQL `1433` o HTTPS `443`).

<details>
<summary>Ver solución paso a paso</summary>

- **Firewall Interno (entre Nivel 3 y Nivel 1):**
  1. `SRC: 10.10.30.10` → `DST: 10.10.10.20` | `TCP/4840` (OPC-UA) | `ALLOW`
  2. `ANY` → `ANY` | `ANY` | `DENY` (bloqueo por defecto).
- **Firewall Interno (entre Nivel 3 y DMZ 3.5):**
  3. `SRC: 10.10.30.10` → `DST: 10.20.35.10` | `TCP/443` (o puerto de replicación del historiador) | `ALLOW` (solo empuje de Nivel 3 hacia DMZ).
- **Firewall Externo (entre Nivel 4 y DMZ 3.5):**
  4. `SRC: 172.16.5.100` → `DST: 10.20.35.10` | `TCP/443` (o `1433` solo lectura) | `ALLOW`
  5. `ANY` → `ANY` | `ANY` | `DENY`.
  *(Nota: Nivel 4 jamás tiene ruta ni regla hacia `10.10.10.20` ni `10.10.30.10`.)*

</details>

---

### Resumen de fórmulas y criterios
- **Regla Purdue:** Cero tráfico directo entre Nivel 4 (IT) y Niveles 0–2 (OT); toda transferencia cruza la **DMZ (Nivel 3.5)**.
- **Excepciones Modbus:** \(\text{FC}_{\text{error}} = \text{FC}_{\text{original}} + \text{0x80}\); códigos frecuentes: `0x01` función ilegal, `0x02` dirección ilegal, `0x03` dato ilegal, `0x04` fallo de dispositivo.
- **Captura pasiva:** Usar siempre **SPAN / Port Mirroring** o **TAP físico**.

### Bibliografía
- NIST SP 800-82 Rev. 3: *Guide to Operational Technology (OT) Security*.
- IEC 62443-3-2 / 3-3: *Security for industrial automation and control systems — Zones and Conduits*.
