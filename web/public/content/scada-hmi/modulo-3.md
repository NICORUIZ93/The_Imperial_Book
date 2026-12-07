# Módulo 3: Gestión de alarmas industriales sin fatiga (Norma ISA-18.2)

**Objetivo:** Priorización, bandas muertas/retardos para evitar *chattering* y racionalización.

### Tema 1: Gestión de alarmas industriales sin fatiga (Norma ISA-18.2) · Aplicación · 2,0 h

#### Problema de apertura
En un turno de 8 horas, el sistema SCADA registra **480 alarmas** para un solo operador, y durante una perturbación menor de presión llegan **42 alarmas en 10 minutos** debido a un sensor que oscila alrededor de su umbral. El operador termina silenciando la sirena sin leer los mensajes. ¿Cómo cuantificas esta inundación bajo **ISA-18.2** y qué mecanismos la eliminan?

#### Marco teórico y modelo mental

##### 1. ¿Qué es (y qué NO es) una alarma según ISA-18.2?
Una **alarma** es un medio audible y visual para indicar al operador una falla de equipo, desviación de proceso o condición anormal **que requiere una respuesta oportuna del operador**.
- Si no requiere acción del operador, **no es una alarma**: es un *evento*, *aviso* o *alerta informativa*.
- Si ocurre en operación normal (ej. "Bomba encendida"), **no es una alarma**.

##### 2. Métricas de desempeño y umbral de inundación (*Alarm Flood*)
La norma **ANSI/ISA-18.2** (y EEMUA 191) establece límites claros por consola de operador:
- **Tasa promedio aceptable:** \(\le 1\text{–}2\) alarmas por cada \(10\,\text{minutos}\) (\(\approx 6\text{–}12\,\text{alarmas/hora}\)).
- **Umbral de inundación (*Alarm Flood*):** \(\ge 10\) alarmas en cualquier ventana de \(10\,\text{minutos}\) para un operador. A partir de ahí, la capacidad humana de diagnóstico colapsa.

##### 3. Técnicas de mitigación: Banda muerta (*Deadband*), Retardo (*On/Off Delay*) y Supresión por estado
- **Alarma oscilante (*Chattering*):** Ocurre cuando una señal ruidosa cruza repetidamente el umbral (ej. \(79{,}9 \leftrightarrow 80{,}1\,^\circ\text{C}\)).
  - **Solución 1 — Banda muerta (*Deadband / Histéresis*):** Si la alarma alta se activa a \(80{,}0\,^\circ\text{C}\) con un *deadband* de \(2{,}0\,^\circ\text{C}\), solo se desactiva (*clear*) cuando la señal baja de \(78{,}0\,^\circ\text{C}\).
  - **Solución 2 — Retardo a la activación (*On-Delay*):** La condición debe mantenerse durante \(t_{\text{delay}}\) (ej. \(5\,\text{s}\)) antes de disparar la alarma.
- **Supresión dinámica (*State-based suppression*):** Si una bomba está detenida intencionalmente, su alarma de "Bajo Caudal" debe suprimirse automáticamente.

```mermaid
stateDiagram-v2
    [*] --> Normal
    Normal --> NoReconocida: Condición > Umbral (tras On-Delay)
    NoReconocida --> Reconocida: Operador reconoce (ACK)
    NoReconocida --> RetornoSinACK: Valor < Umbral - Deadband
    Reconocida --> Normal: Valor < Umbral - Deadband
    RetornoSinACK --> Normal: Operador reconoce (ACK)
```

#### Ejemplo resuelto paso a paso (verificado en Python)
Analiza los datos del problema de apertura (**480 alarmas en 8 horas**, pico de **42 alarmas en 10 minutos**):
1. **Tasa promedio por hora:**
   $$\frac{480\,\text{alarmas}}{8\,\text{h}} = 60{,}0\,\text{alarmas/h}$$
2. **Tasa promedio por ventana de 10 minutos:**
   $$\frac{480\,\text{alarmas}}{48\,\text{ventanas de 10 min}} = 10{,}0\,\text{alarmas/10 min}$$
   Incluso en promedio, el operador vive en el umbral exacto de inundación (\(10\)/10 min), muy lejos del objetivo ISA-18.2 (\(\le 1\text{–}2\)/10 min).
3. **Factor de inundación en el pico:**
   $$\frac{42}{10} = 4{,}2\times \text{ el umbral de inundación}$$
   Se requiere una **racionalización de alarmas** urgente (eliminar falsas alarmas, aplicar *deadband* y suprimir alarmas redundantes).

#### Práctica guiada (predice antes de desplegar)
Un transmisor de nivel oscila con ruido de \(\pm 1{,}5\,\%\) alrededor de \(85{,}0\,\%\), que es el umbral de alarma alta (`HI`). Si configuras una banda muerta de \(1{,}0\,\%\), ¿se eliminará por completo el *chattering*?

<details>
<summary>Comprobar predicción</summary>

**No.** El pico a pico del ruido es \(2 \times 1{,}5\,\% = 3{,}0\,\%\) (de \(83{,}5\,\%\) a \(86{,}5\,\%\)). Con un *deadband* de \(1{,}0\,\%\), la alarma se desactiva en \(84{,}0\,\%\), valor que el ruido sigue cruzando hacia abajo (\(83{,}5\,\%\)). La banda muerta debe superar la amplitud pico a pico del ruido (ej. \(\ge 3{,}5\,\%\text{–}4{,}0\,\%\)), combinada con un *On-Delay*.

</details>

#### Detecta el error
Para bajar la tasa de alarmas de 60/hora a 10/hora en un día, un jefe de planta decide ocultar todas las alarmas de prioridad baja y media en la pantalla del operador sin revisar cuáles corresponden a fallas reales. ¿Qué peligro introduce?

<details>
<summary>Ver diagnóstico del error</summary>

Ocultar alarmas sin **racionalización** (análisis de causa, consecuencia, tiempo de respuesta y acción del operador) elimina la visibilidad de anomalías tempranas que luego escalan a paros de emergencia. El método ISA-18.2 exige documentar cada alarma en una *Master Alarm Database* antes de modificarla o eliminarla.

</details>

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Clasifica los siguientes mensajes del SCADA en **Alarma real** o **Evento/Aviso informativo** según ISA-18.2:
a) `"Motor M-101 arrancado por secuencia automática"`
b) `"Presión alta en caldera PT-201 (9.2 bar): abrir válvula de alivio manual si no abre PCV-201"`
c) `"Operador Juan Pérez inició sesión"`

<details>
<summary>Ver solución paso a paso</summary>

- **a)** **Evento informativo.** Es operación normal y no requiere acción del operador.
- **b)** **Alarma real.** Es una condición anormal con consecuencia de seguridad y acción clara del operador.
- **c)** **Evento de auditoría.** Registro de seguridad, no es una alarma de proceso.

</details>

#### Ejercicio 2 (Nivel 2 · Aplicación)
Un sensor de temperatura (\(0\text{–}200\,^\circ\text{C}\)) tiene alarma `HI` en \(120{,}0\,^\circ\text{C}\) con un *deadband* del \(2\,\%\) del rango y un `On-Delay` de \(4\,\text{s}\). La señal evoluciona así:
- \(t=0\,\text{s}\): \(119\,^\circ\text{C}\)
- \(t=2\,\text{s}\): \(121\,^\circ\text{C}\)
- \(t=4\,\text{s}\): \(122\,^\circ\text{C}\)
- \(t=7\,\text{s}\): \(118\,^\circ\text{C}\)
- \(t=10\,\text{s}\): \(115\,^\circ\text{C}\)
¿En qué instante exacto se activa la alarma y en cuál se limpia (*clear*)?

<details>
<summary>Ver solución paso a paso</summary>

1. **Umbral de limpieza (*Clear*):**
   $$\text{Deadband} = 2\,\% \times (200 - 0) = 4{,}0\,^\circ\text{C} \implies T_{\text{clear}} = 120{,}0 - 4{,}0 = 116{,}0\,^\circ\text{C}$$
2. **Activación:** Supera \(120{,}0\,^\circ\text{C}\) en \(t=2\,\text{s}\). Con `On-Delay` de \(4\,\text{s}\), la alarma se activa en **\(t = 2 + 4 = 6\,\text{s}\)** (pues a \(t=4\,\text{s}\) y \(t=6\,\text{s}\) sigue por encima de \(120\,^\circ\text{C}\)).
3. **Limpieza:** En \(t=7\,\text{s}\) (\(118\,^\circ\text{C}\)) aún está por encima de \(116{,}0\,^\circ\text{C}\) (sigue activa). En **\(t = 10\,\text{s}\)** (\(115\,^\circ\text{C} < 116{,}0\,^\circ\text{C}\)), la alarma se limpia.

</details>

#### Ejercicio 3 (Nivel 3 · Integración)
Escribe la lógica en Python para un bloque de alarma con `umbral=80.0`, `deadband=3.0` y `on_delay_s=5.0` que procese una serie de muestras `(t, valor)` y evite el *chattering*.

<details>
<summary>Ver solución paso a paso</summary>

```python
class AlarmaISA18:
    def __init__(self, umbral: float, deadband: float, on_delay_s: float):
        self.umbral = umbral
        self.clear_level = umbral - deadband
        self.on_delay = on_delay_s
        self.activa = False
        self.t_inicio_sobre = None

    def actualizar(self, t: float, valor: float) -> bool:
        if not self.activa:
            if valor >= self.umbral:
                if self.t_inicio_sobre is None:
                    self.t_inicio_sobre = t
                elif (t - self.t_inicio_sobre) >= self.on_delay:
                    self.activa = True
            else:
                self.t_inicio_sobre = None
        else:
            if valor <= self.clear_level:
                self.activa = False
                self.t_inicio_sobre = None
        return self.activa
```

</details>

---

### Resumen de fórmulas y criterios
- **Tasa objetivo ISA-18.2:** \(\le 1\text{–}2\) alarmas / 10 min (\(6\text{–}12\) / hora); **inundación (*flood*):** \(\ge 10\) alarmas / 10 min.
- **Umbral de limpieza con histéresis:** \(T_{\text{clear}} = T_{\text{alarma}} - \text{Deadband}\).

### Bibliografía
- ANSI/ISA-18.2-2016: *Management of Alarm Systems for the Process Industries*.
- EEMUA Publication 191: *Alarm Systems — A Guide to Design, Management and Procurement*.
