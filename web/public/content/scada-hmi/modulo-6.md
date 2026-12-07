# Módulo 6: Proyecto integrador: pantalla SCADA completa con alarmas y OEE

**Objetivo:** Panel Nivel 1–2 conectado vía OPC-UA/Modbus a simulación de proceso industrial.

### Tema 1: Proyecto integrador: pantalla SCADA completa con alarmas y OEE · Experto · 2,5 h

#### Problema de apertura
Debes entregar la arquitectura completa de supervisión para una línea de pasteurización simulada en Python/Orange Pi: el PLC simulado expone variables por **Modbus TCP** (o **OPC-UA**), la pantalla HMI sigue **ISA-101** (Nivel 1 y Nivel 2), el motor de alarmas aplica **ISA-18.2** sin *chattering*, el historiador comprime con banda muerta y el tablero superior calcula **OEE** en vivo. ¿Cómo se conectan todas las piezas sin acoplar la lógica de interfaz con el driver de comunicaciones?

#### Marco teórico y modelo mental

##### Arquitectura desacoplada de un SCADA moderno
Un proyecto SCADA profesional separa claramente cuatro capas:
1. **Capa de Adquisición (Driver):** Lee bloques contiguos por Modbus TCP (puerto `502`, cuidando *endianness* `ABCD`/`CDAB`) o se suscribe por OPC-UA (puerto `4840`, `SignAndEncrypt`) y entrega `(valor, timestamp, calidad)`.
2. **Motor de Tags y Alarmas (ISA-18.2):** Aplica escalamiento, detección de falla de sensor (`StatusCode = Bad`), *deadband* y *On-Delay* antes de emitir alarmas.
3. **Motor de Historiador y KPIs:** Filtra por excepción, archiva series temporales y acumula contadores de tiempo operativo, piezas totales y piezas buenas para calcular \(D \times R \times C\).
4. **Capa de Presentación (HMI ISA-101):** Consume los tags ya procesados. Fondo gris neutro, indicadores analógicos móviles y navegación Nivel 1 \(\rightarrow\) Nivel 2 \(\rightarrow\) *Faceplate* Nivel 3.

```mermaid
flowchart LR
    PLC["PLC Simulado (OPC-UA :4840 / Modbus :502)"] --> DRV["1. Driver Adquisición"]
    DRV --> TAG["2. Motor Tags + Alarmas ISA-18.2"]
    TAG --> HIS["3a. Historiador (Deadband)"]
    TAG --> OEE["3b. Calculador OEE"]
    TAG --> HMI["4. HMI ISA-101 (Nivel 1-2-3)"]
    OEE --> HMI
```

#### Ejemplo resuelto paso a paso (núcleo verificable en Python)
Este script integra lectura de proceso simulado (temperatura `float32` con conversión `ABCD`, alarma ISA-18.2 con histéresis y cálculo de OEE):

```python
import struct

# 1. Decodificación Modbus TCP float32 (ej. 75.25 °C -> 0x4296, 0x8000)
reg_hi, reg_lo = 0x4296, 0x8000
temp_c = struct.unpack(">f", struct.pack(">HH", reg_hi, reg_lo))[0]

# 2. Evaluación de alarma ISA-18.2 (HI = 80.0 °C, deadband = 2.0 °C)
alarma_activa = False
if temp_c >= 80.0:
    alarma_activa = True
elif temp_c <= 78.0:
    alarma_activa = False

# 3. Cálculo OEE del lote actual
t_plan, t_op = 450.0, 405.0
piezas_tot, piezas_malas, t_ciclo_ideal = 20250, 405, 1.0 / 60.0
disp = t_op / t_plan
rend = (piezas_tot * t_ciclo_ideal) / t_op
cal = (piezas_tot - piezas_malas) / piezas_tot
oee = disp * rend * cal

print(f"Temp: {temp_c:.2f} °C | Alarma: {alarma_activa} | OEE: {oee*100:.2f}%")
# Salida: Temp: 75.25 °C | Alarma: False | OEE: 73.50%
```

#### Práctica guiada (predice antes de desplegar)
Si el PLC deja de responder por red (`ConnectionTimeout` en Modbus TCP o `BadCommunicationError` en OPC-UA), ¿qué debe mostrar el indicador de `Temp` en la pantalla HMI Nivel 2?

<details>
<summary>Comprobar predicción</summary>

Debe congelar o tachar el último valor con un indicador visual de **calidad `Bad` / comunicación perdida** (por ejemplo, borde discontinuo o símbolo `?` sobre fondo neutro) y disparar una única alarma de diagnóstico de comunicaciones. Nunca debe mostrar `0.0 °C` como si fuera una lectura real del sensor.

</details>

#### Detecta el error
En un proyecto integrador, el alumno mete el bucle de lectura `client.read_holding_registers()` directamente dentro del evento de redibujado de la pantalla gráfica (`on_paint()`). Cuando el PLC tarda \(500\,\text{ms}\) en responder, toda la interfaz se congela y no responde al botón de Paro. ¿Por qué ocurre y cómo se corrige?

<details>
<summary>Ver diagnóstico del error</summary>

La comunicación de red es bloqueante (I/O) y nunca debe ejecutarse en el hilo principal de la interfaz gráfica (UI thread). Debe ejecutarse en un **hilo o tarea asíncrona separada** (`asyncio` con `asyncua`/`pymodbus`), actualizando una memoria compartida de tags que la UI lee sin bloquearse.

</details>

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Enumera los 4 elementos mínimos que debe incluir la pantalla **Nivel 1 (*Overview*)** de tu proyecto integrador bajo ISA-101 para que un jefe de turno evalúe la planta en menos de 5 segundos.

<details>
<summary>Ver solución paso a paso</summary>

1. Banner global de alarmas activas ordenadas por prioridad.
2. Indicador de estado global de la línea y **OEE en vivo** (\(D, R, C\)).
3. Tendencia de las últimas horas de la variable crítica del proceso (ej. temperatura de pasteurización con banda normal sombreada).
4. Botones de navegación directa hacia las unidades de **Nivel 2**.

</details>

#### Ejercicio 2 (Nivel 2 · Aplicación)
En tu proyecto, el PLC envía la temperatura por OPC-UA (`ns=2;s=Pasteurizador.Temp`) con `PercentDeadband = 0.5 %` sobre un rango de \(0\text{–}150\,^\circ\text{C}\), y la alarma `HI` está en \(85{,}0\,^\circ\text{C}\) con `deadband = 2.5 °C`. Si la temperatura sube a \(86{,}0\,^\circ\text{C}\) y luego baja a \(83{,}0\,^\circ\text{C}\), ¿qué estado tiene la alarma y con qué valor se notifica el cambio por OPC-UA?

<details>
<summary>Ver solución paso a paso</summary>

1. **Banda muerta de reporte OPC-UA:** \(0{,}5\,\% \times 150 = 0{,}75\,^\circ\text{C}\). Como la caída de \(86{,}0\) a \(83{,}0\,^\circ\text{C}\) es de \(3{,}0\,^\circ\text{C} > 0{,}75\,^\circ\text{C}\), OPC-UA sí notifica `83.0 °C`.
2. **Estado de alarma ISA-18.2:** El umbral de limpieza es \(85{,}0 - 2{,}5 = 82{,}5\,^\circ\text{C}\). Como \(83{,}0\,^\circ\text{C} > 82{,}5\,^\circ\text{C}\), la alarma **permanece activa** hasta que baje de \(82{,}5\,^\circ\text{C}\).

</details>

#### Ejercicio 3 (Nivel 3 · Diseño completo)
Define la lista de verificación de aceptación en fábrica (*FAT — Factory Acceptance Test*) de tu SCADA antes de pasarlo a producción en planta (cubre comunicaciones, HMI, alarmas, historiador y ciberseguridad).

<details>
<summary>Ver solución paso a paso</summary>

1. **Comunicaciones:** Verificar lectura/escritura en bloques contiguos, *endianness* correcto en `float32` y comportamiento ante desconexión de cable (`StatusCode = Bad`).
2. **HMI (ISA-101):** Confirmar fondo gris neutro, ausencia de verde chillón para marcha normal y redundancia color+forma en alarmas.
3. **Alarmas (ISA-18.2):** Probar inyección de ruido alrededor del umbral validando que *deadband* + *On-Delay* evitan *chattering*.
4. **Historiador y OEE:** Verificar compresión de variables analógicas, modo escalón en booleanos y cuadre exacto de \(D \times R \times C\) frente a cálculo manual.
5. **Seguridad:** Confirmar que OPC-UA opera en `SignAndEncrypt` y que ningún puerto del PLC queda expuesto hacia Nivel 4/IT sin DMZ.

</details>

---

### Resumen de fórmulas y criterios
- **Integración limpia:** Driver asíncrono \(\rightarrow\) Motor de Tags/Alarmas \(\rightarrow\) Historiador/OEE \(\rightarrow\) HMI ISA-101.
- **Validación obligatoria:** Nunca bloquear el hilo de UI con *polling* síncrono y nunca ocultar fallas de comunicación como valores `0`.

### Bibliografía
- ANSI/ISA-101.01-2015 (*HMI*), ANSI/ISA-18.2-2016 (*Alarmas*), IEC 62541 (*OPC-UA*), ISO 22400-2 (*OEE*).
