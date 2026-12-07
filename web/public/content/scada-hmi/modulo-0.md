# Módulo 0: Orientación y Puerta de Entrada

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `automatizacion-industrial` y `redes-industriales`.
> - **Resultado verificable:** Diseñar interfaces HMI de alto rendimiento (sin fatiga visual), configurar ciclos de vida de alarmas y calcular OEE en planta.
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre programación interna de lógica PLC (`automatizacion-industrial`).

**Objetivo:** Módulo 0 de orientación y diagnóstico sobre PLCs y redes Modbus/OPC-UA.

### Tema 1: Orientación y Puerta de Entrada · Fundamentos · 0,5 h

Un sistema SCADA mal diseñado satura la red con sondeos innecesarios, encandila al operador con tuberías en 3D llenas de colores chillones y genera cientos de alarmas por hora que nadie lee. Este curso te enseña a construir supervisión industrial profesional bajo las normas **ISA-101** (diseño HMI de alto rendimiento), **ISA-18.2** (gestión de alarmas), **historiadores con compresión**, cálculo riguroso de **OEE** e integración final con **OPC-UA / Modbus**.

#### Mapa del curso

| Módulo | Título | Nivel | Duración | Entregable / Habilidad clave |
|---|---|---|---|---|
| **M0** | Orientación y Puerta de Entrada | Fundamentos | 0,5 h | Diagnóstico de prerrequisitos y entorno Python/SCADA |
| **M1** | Arquitectura SCADA vs HMI local: tags, drivers y polling | Fundamentos | 2,0 h | Cálculo de ancho de banda: *polling* vs reporte por excepción |
| **M2** | Diseño HMI de alto rendimiento (Norma ISA-101) | Aplicación | 2,0 h | Jerarquía Nivel 1–4, fondo gris neutro y color reservado |
| **M3** | Gestión de alarmas industriales sin fatiga (Norma ISA-18.2) | Aplicación | 2,0 h | Tasa de inundación (*flood rate*), *deadband* y *chattering* |
| **M4** | Historiadores de series temporales y trazabilidad de lotes | Integración | 2,0 h | Compresión por banda muerta (*Swinging Door*) y retención |
| **M5** | KPIs de producción: cálculo de OEE (Disponibilidad × Rendimiento × Calidad) | Integración | 2,0 h | Las 6 grandes pérdidas y cálculo exacto de OEE |
| **M6** | Proyecto integrador: pantalla SCADA completa con alarmas y OEE | Experto | 2,5 h | Arquitectura Nivel 1–2 conectada por OPC-UA/Modbus en Python |

```mermaid
flowchart LR
    M0["M0: Diagnóstico"] --> M1["M1: Tags y Polling"]
    M1 --> M2["M2: HMI ISA-101"]
    M2 --> M3["M3: Alarmas ISA-18.2"]
    M3 --> M4["M4: Historiadores"]
    M4 --> M5["M5: KPIs y OEE"]
    M5 --> M6["M6: Proyecto SCADA"]
```

#### Instalación del entorno de laboratorio (Python y Orange Pi / Simulación)

Para probar adquisición de tags, lógica de alarmas, compresión de historiador y cálculo de OEE en tiempo real:

- **Linux / Orange Pi:**
  ```bash
  sudo apt update && sudo apt install -y python3 python3-pip
  pip3 install pymodbus asyncua
  ```
- **macOS:**
  ```bash
  brew install python
  pip3 install pymodbus asyncua
  ```
- **Windows:** Instala Python 3.11+ y ejecuta en PowerShell:
  ```powershell
  pip install pymodbus asyncua
  ```

---

### Diagnóstico inicial (8 preguntas reales)

Responde estas 8 preguntas antes de comenzar el Módulo 1. Si obtienes menos de **6/8**, revisa la **ruta de retorno** indicada en cada respuesta.

**1. (Scan PLC y SCADA)** Si un PLC ejecuta su ciclo de *scan* cada \(10\,\text{ms}\) y el servidor SCADA consulta sus registros cada \(1000\,\text{ms}\), ¿puede el SCADA ver un cambio de estado que dura \(100\,\text{ms}\)?
<details>
<summary>Ver respuesta y ruta de retorno</summary>

- **Respuesta:** **No de forma garantizada.** El SCADA muestrea a \(1\,\text{Hz}\) (\(1000\,\text{ms}\)), por lo que un evento de \(100\,\text{ms}\) puede ocurrir entre dos sondeos y pasar desapercibido. Para capturar eventos breves se requiere enclavamiento (*latch*) en el PLC o reporte por excepción con *timestamp* en origen.
- **Ruta de retorno:** Repasa *Ciclo de scan del PLC* en `automatizacion-industrial`.

</details>

**2. (Modbus TCP vs OPC-UA)** ¿Cuál de los dos protocolos incluye nativamente marca de tiempo (*SourceTimestamp*), calidad del dato (`Good`/`Bad`) y unidades de ingeniería (`°C`, `bar`)?
<details>
<summary>Ver respuesta y ruta de retorno</summary>

- **Respuesta:** **OPC-UA.** Modbus TCP solo transporta registros crudos de 16 bits sin metadatos ni calidad.
- **Ruta de retorno:** Repasa el **Módulo 3** y el **Módulo 6** de `redes-industriales`.

</details>

**3. (Escalamiento analógico 4–20 mA)** Un transmisor de presión de \(0\text{–}10\,\text{bar}\) entrega \(12\,\text{mA}\) en un lazo \(4\text{–}20\,\text{mA}\). ¿Qué presión está midiendo?
<details>
<summary>Ver respuesta y ruta de retorno</summary>

- **Respuesta:** \(12\,\text{mA}\) está exactamente a mitad de camino entre \(4\,\text{mA}\) y \(20\,\text{mA}\): \(\frac{12 - 4}{20 - 4} \times 10\,\text{bar} = 0{,}5 \times 10 = 5{,}0\,\text{bar}\).
- **Ruta de retorno:** Repasa *Lazos 4–20 mA y escalamiento* en `automatizacion-industrial`.

</details>

**4. (Puerto Modbus TCP y Holding Registers)** ¿En qué puerto TCP escucha un servidor Modbus TCP estándar y qué código de función se usa para leer múltiples *Holding Registers*?
<details>
<summary>Ver respuesta y ruta de retorno</summary>

- **Respuesta:** Puerto **TCP 502** y código de función **`FC03`** (*Read Holding Registers*).
- **Ruta de retorno:** Repasa los **Módulos 2 y 3** de `redes-industriales`.

</details>

**5. (Endianness `float32`)** Si lees dos registros de 16 bits (`0x4248` y `0x0000`) por Modbus TCP y el fabricante usa Big-Endian puro (`ABCD`), ¿qué representa la combinación?
<details>
<summary>Ver respuesta y ruta de retorno</summary>

- **Respuesta:** Un número en coma flotante IEEE 754 de 32 bits (`0x42480000` \(= 50{,}0\)).
- **Ruta de retorno:** Repasa *Modbus TCP y endianness* en el **Módulo 3** de `redes-industriales`.

</details>

**6. (Detección de falla segura)** En un lazo \(4\text{–}20\,\text{mA}\), el PLC lee \(0{,}2\,\text{mA}\). ¿Qué debe mostrar el SCADA al operador?
<details>
<summary>Ver respuesta y ruta de retorno</summary>

- **Respuesta:** Una indicación de **falla de sensor / lazo abierto (`Bad` / rotura de hilo)**, nunca un valor numérico engañoso como `0.0 bar` o `-25%`.
- **Ruta de retorno:** Repasa *Diagnóstico de lazos de corriente* en `automatizacion-industrial`.

</details>

**7. (Porcentajes de tiempo)** Un turno de trabajo dura \(8\,\text{horas}\) (\(480\,\text{min}\)), pero tiene \(30\,\text{min}\) de parada programada para almuerzo. ¿Cuál es el tiempo planificado de producción?
<details>
<summary>Ver respuesta y ruta de retorno</summary>

- **Respuesta:** \(480\,\text{min} - 30\,\text{min} = 450\,\text{min}\). Las paradas programadas se restan antes de calcular la Disponibilidad en OEE (se profundiza en el **Módulo 5**).
- **Ruta de retorno:** Ningún prerrequisito externo; se consolida en el **Módulo 5**.

</details>

**8. (Segmentación OT/IT)** ¿Debe el servidor SCADA de Nivel 2 conectarse directamente a Internet para enviar correos o reportes a gerencia?
<details>
<summary>Ver respuesta y ruta de retorno</summary>

- **Respuesta:** **No.** Todo intercambio entre Nivel 2/3 (OT) y Nivel 4/Nube (IT) debe cruzar una **DMZ Industrial (Nivel 3.5)** mediante servidores espejo o pasarelas.
- **Ruta de retorno:** Repasa *Modelo Purdue y DMZ* en el **Módulo 7** de `redes-industriales`.

</details>

---

### Verificación autónoma y rutas de retorno
1. **¿Obtuviste 6/8 o más?** Avanza directamente al **Módulo 1**.
2. **¿Fallaste preguntas de protocolos (2, 4, 5, 8)?** Repasa `redes-industriales` (en especial Módulos 3, 6 y 7).
3. **¿Fallaste preguntas de lazos 4–20 mA o scan (1, 3, 6)?** Repasa `automatizacion-industrial`.

#### Puente al siguiente módulo
Con los prerrequisitos validados, en el **Módulo 1** dimensionarás la comunicación entre PLCs y servidores SCADA comparando *polling* cíclico frente a reporte por excepción.
