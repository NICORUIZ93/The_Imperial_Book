# Módulo 1: Arquitectura hardware de un PLC y el ciclo de Scan

**Objetivo:** Comprender las fases deterministas del ciclo de Scan (lectura de entradas PII, ejecución de programa, actualización de salidas PIQ y tareas de servicio), dimensionar tiempos de respuesta en el peor caso, evitar disparos del *Watchdog* y cablear entradas/salidas digitales en topologías *Sink* (NPN) y *Source* (PNP).

---

![Ciclo de Scan PLC](/content/figures/circuitos/automatizacion-industrial-m1-scan.svg)

#### Problema de apertura
Un PLC ejecuta un programa cuyo tiempo de scan promedio es \(T_{\text{scan}} = 12\,\text{ms}\) (con pico máximo de \(18\,\text{ms}\)). Un sensor inductivo detecta una leva metálica en un eje giratorio que produce un pulso de presencia de \(10\,\text{ms}\) de duración. ¿Puede el PLC garantizar la detección de todos los pulsos en el programa cíclico estándar? ¿Y cuál es la latencia máxima desde que se activa el sensor hasta que se energiza una electroválvula si el filtro de entrada tarda \(3\,\text{ms}\) y el módulo de salida \(2\,\text{ms}\)?

---

#### Marco teórico y modelo mental

1. **El ciclo de Scan determinista:**
   A diferencia de un programa de PC orientado a eventos, un PLC estándar ejecuta un bucle infinito determinista en 4 fases:
   1. **Lectura de entradas físicas \(\to\) PII (*Process Image Input*):** Congela el estado de todas las entradas al inicio del ciclo para que una señal no cambie a mitad del programa.
   2. **Ejecución del programa de usuario:** Evalúa los bloques de arriba hacia abajo y de izquierda a derecha usando la PII y escribiendo en la PIQ.
   3. **Tareas de sistema y comunicación:** Diagnóstico, comunicación HMI/SCADA y actualización del temporizador **Watchdog** (perro guardián).
   4. **Volcado de la PIQ (*Process Image Output*) a las salidas físicas.**

```mermaid
flowchart LR
    A["1. Lectura Entradas -> PII"] --> B["2. Ejecución Programa (OB1)"]
    B --> C["3. Diagnóstico / Comms / Watchdog"]
    C --> D["4. Volcado PIQ -> Salidas Físicas"]
    D --> A
```

2. **Criterio de Nyquist aplicado al PLC y tiempo de respuesta en peor caso:**
   - Para no perder un pulso de entrada en el scan cíclico, la duración mínima del pulso \(t_{\text{pulso}}\) (tanto en `1` como en `0`) debe superar al **tiempo máximo de scan más el filtro de entrada**:
     $$t_{\text{pulso}} > T_{\text{scan,max}} + t_{\text{filtro,in}}$$
     Si el pulso es más corto, se requiere una tarjeta de **contador rápido (HSC)** o una **interrupción por flanco de hardware**.
   - **Tiempo de respuesta en peor caso** (cuando el evento ocurre justo *después* de haber leído la PII):
     $$T_{\text{resp,max}} = 2 \cdot T_{\text{scan,max}} + t_{\text{filtro,in}} + t_{\text{salida}}$$

3. **Watchdog (Perro Guardián):**
   Temporizador de hardware que vigila la duración de cada scan. Si un bucle infinito (`WHILE` mal cerrado) hace que \(T_{\text{scan}} > T_{\text{WD}}\) (típicamente \(100\text{–}150\,\text{ms}\)), el PLC pasa inmediatamente a modo **STOP** y desenergiza todas las salidas (*fail-safe*).

4. **Topología de entradas/salidas digitales: Source (PNP) vs. Sink (NPN):**
   - **Entrada Source (PLC recibe \(+24\,\text{V}\)):** El común de la tarjeta de entradas va a \(0\,\text{V}\) (`M`); el sensor **PNP** conmuta \(+24\,\text{V}\) hacia el borne de entrada. Es el estándar dominante en Europa y América (IEC 61131-2) porque un cortocircuito a chasis/tierra (\(0\,\text{V}\)) no activa falsamente la entrada.
   - **Entrada Sink (PLC recibe \(0\,\text{V}\)):** El común de la tarjeta va a \(+24\,\text{V}\); el sensor **NPN** cierra el circuito hacia \(0\,\text{V}\).

---

#### Ejemplo resuelto paso a paso (Problema de apertura)

**Datos:** \(T_{\text{scan,max}} = 18\,\text{ms}\), \(t_{\text{pulso}} = 10\,\text{ms}\), \(t_{\text{filtro,in}} = 3\,\text{ms}\), \(t_{\text{salida}} = 2\,\text{ms}\).

- **Paso 1 — Verificación de pérdida de pulsos:**
  El pulso dura \(10\,\text{ms}\), mientras que \(T_{\text{scan,max}} + t_{\text{filtro,in}} = 18 + 3 = 21\,\text{ms}\). Como \(10\,\text{ms} < 21\,\text{ms}\), **el PLC perderá pulsos** cuando el pulso caiga entre dos lecturas de PII. Solución: usar entrada de **interrupción de hardware** o reducir filtro y scan.
- **Paso 2 — Latencia máxima (peor caso, si el evento se mantiene activo):**
  Si el sensor cambia \(1\,\mu\text{s}\) después de la lectura de PII, debe esperar 1 scan completo para ser leído, otro scan completo para procesarse y actualizar la PIQ al final:
  $$T_{\text{resp,max}} = 2(18\,\text{ms}) + 3\,\text{ms} + 2\,\text{ms} = 41\,\text{ms}$$

---

#### Práctica guiada (predice antes de desplegar)
En un programa de PLC, la línea 1 activa la bobina interna `M0.0 := TRUE`, y la línea 2 inmediatamente debajo la apaga `M0.0 := FALSE`. Si `M0.0` está conectada a una salida física `Q0.0` en la línea 3 (`Q0.0 := M0.0`), ¿la lámpara física conectada a `Q0.0` parpadeará rápidamente o permanecerá siempre apagada?

<details>
<summary>Comprobar predicción</summary>

Permanecerá **siempre apagada**. Las salidas físicas se actualizan desde la PIQ **una sola vez al final del scan** (Fase 4). Al llegar al final del scan, `M0.0` vale `FALSE` y `Q0.0` vale `FALSE`, por lo que la tarjeta física nunca recibe el `TRUE` intermedio (*doble bobina / sobrescritura*).

</details>

---

#### Detecta el error
Un programador conecta un sensor inductivo **NPN** a una tarjeta de entrada digital configurada exclusivamente como **Sink de PLC (es decir, entrada que espera \(+24\,\text{V}\) de un sensor PNP)** y observa que el LED de la entrada nunca enciende al acercar metal. ¿Por qué?

> **Diagnóstico:** Un sensor NPN conmuta su salida a \(0\,\text{V}\) (masa), y una entrada que espera señal PNP también tiene su común conectado a \(0\,\text{V}\). Con \(0\,\text{V}\) en ambos extremos no hay diferencia de potencial ni corriente por el optoacoplador de entrada. Debe usarse un sensor **PNP**, cambiar el común de la tarjeta a \(+24\,\text{V}\) (si la tarjeta es bidireccional) o intercalar una resistencia *pull-up* / relé optoacoplador.

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Tiempo de respuesta en peor caso)
Un PLC tiene un tiempo de ciclo máximo de \(T_{\text{scan,max}} = 15\,\text{ms}\), sus entradas digitales tienen un filtro antirrebote de \(t_{\text{filtro}} = 4\,\text{ms}\) y sus salidas a relé tienen un retardo mecánico de cierre de \(t_{\text{relé}} = 8\,\text{ms}\).
a) Calcula el tiempo de respuesta mínimo (mejor caso) y máximo (peor caso) desde que cambia el sensor hasta que cierra el relé de salida.
b) ¿Cuál es la duración mínima que debe tener un pulso de entrada para ser capturado con seguridad en el scan cíclico?

<details>
<summary>Ver solución paso a paso</summary>

- **a) Mejor caso** (el cambio ocurre justo antes de la lectura PII y se estabiliza tras el filtro):
  $$T_{\text{resp,min}} = T_{\text{scan,min}} + t_{\text{filtro}} + t_{\text{relé}} \approx 15 + 4 + 8 = 27\,\text{ms}$$
  *(Si \(T_{\text{scan}}\) típico es menor, p. ej. \(10\,\text{ms}\), sería \(10 + 4 + 8 = 22\,\text{ms}\); usando \(15\,\text{ms}\) como ciclo constante).*
  **Peor caso** (ocurre justo después de leer PII):
  $$T_{\text{resp,max}} = 2 \cdot 15 + 4 + 8 = 42\,\text{ms}$$
- **b) Duración mínima de pulso:**
  $$t_{\text{pulso}} > T_{\text{scan,max}} + t_{\text{filtro}} = 15 + 4 = 19\,\text{ms}$$

</details>

#### Ejercicio 2 (Nivel 2 · Presupuesto de corriente en fuente de PLC y salidas)
Una fuente de \(24\,\text{V}_{\text{DC}}\) alimenta la CPU del PLC (\(450\,\text{mA}\)), 2 módulos de entradas digitales con 12 sensores inductivos activos simultáneamente (\(15\,\text{mA}\) cada uno) y un módulo de salidas a transistor que energiza 6 electroválvulas de \(24\,\text{V}_{\text{DC}}\) / \(12\,\text{W}\) cada una.
a) Calcula la corriente total consumida en régimen permanente.
b) Con un factor de seguridad recomendado del \(25\,\%\), ¿basta una fuente de \(24\,\text{V}_{\text{DC}} / 5\,\text{A}\)?

<details>
<summary>Ver solución paso a paso</summary>

- **a) Desglose de corrientes:**
  - CPU: \(0{,}450\,\text{A}\)
  - Sensores: \(12 \times 0{,}015\,\text{A} = 0{,}180\,\text{A}\)
  - Electroválvulas: cada una consume \(I_{\text{ev}} = \frac{12\,\text{W}}{24\,\text{V}} = 0{,}500\,\text{A} \Rightarrow 6 \times 0{,}500 = 3{,}000\,\text{A}\)
  - Total nominal: \(I_{\text{total}} = 0{,}450 + 0{,}180 + 3{,}000 = 3{,}630\,\text{A}\).
- **b) Con \(25\,\%\) de margen:**
  $$I_{\text{diseño}} = 3{,}630 \times 1{,}25 = 4{,}5375\,\text{A} \le 5{,}0\,\text{A}$$
  **Sí**, una fuente de \(24\,\text{V}_{\text{DC}} / 5\,\text{A}\) es suficiente.

</details>

#### Ejercicio 3 (Nivel 3 · Frecuencia máxima de conteo cíclico vs. HSC)
Una rueda dentada con \(N = 12\) dientes gira a \(\omega = 300\,\text{RPM}\) frente a un sensor inductivo (ciclo de trabajo \(50\,\%\)). El PLC tiene \(T_{\text{scan,max}} = 8\,\text{ms}\) y filtro de entrada configurado en \(t_{\text{filtro}} = 2\,\text{ms}\).
a) Calcula la frecuencia de pulsos (\(f_{\text{pulsos}}\)) y la duración de cada pulso en alto (\(t_{\text{on}}\)).
b) ¿Puede leerse en el scan cíclico estándar o requiere un contador rápido (HSC)?

<details>
<summary>Ver solución paso a paso</summary>

- **a)** Revoluciones por segundo: \(\frac{300}{60} = 5\,\text{rev/s}\).
  - Frecuencia de pulsos: \(f_{\text{pulsos}} = 5\,\text{rev/s} \times 12\,\text{dientes/rev} = 60\,\text{Hz}\).
  - Período entre dientes: \(T = \frac{1}{60\,\text{Hz}} = 16{,}67\,\text{ms}\).
  - Duración del pulso en alto (\(50\,\%\)): \(t_{\text{on}} = \frac{16{,}67}{2} = 8{,}33\,\text{ms}\).
- **b)** Requisito mínimo para captura cíclica segura:
  $$T_{\text{scan,max}} + t_{\text{filtro}} = 8 + 2 = 10\,\text{ms}$$
  Como \(t_{\text{on}} = 8{,}33\,\text{ms} < 10\,\text{ms}\), **no es seguro leerlo en el scan cíclico** (perderá cuentas). Se debe usar un **Contador Rápido (HSC)** con filtro reducido (p. ej. \(0{,}1\,\text{ms}\)).

</details>

---

### Resumen de fórmulas
| Concepto | Fórmula | Unidades |
|---|---|---|
| Pulso mínimo en scan cíclico | \(t_{\text{pulso}} > T_{\text{scan,max}} + t_{\text{filtro,in}}\) | \(\text{ms}\) |
| Respuesta en peor caso | \(T_{\text{resp,max}} = 2 T_{\text{scan,max}} + t_{\text{filtro,in}} + t_{\text{salida}}\) | \(\text{ms}\) |
| Frecuencia de pulsos (encoder/leva) | \(f = \frac{\text{RPM}}{60} \cdot N_{\text{dientes}}\) | \(\text{Hz}\) |

---

### Bibliografía
1. Bolton, W. (2015). *Programmable Logic Controllers* (6th ed.). Newnes. Cap. 1 y 2.
2. IEC 61131-3: *Programmable controllers — Part 3: Programming languages*.
3. IEC 61131-2: *Equipment requirements and tests* (Entradas/salidas digitales).

#### Puente al siguiente módulo
Ahora que entiendes cómo el PLC lee y escribe su imagen de proceso en cada ciclo, en el [Módulo 2](/curso/automatizacion-industrial/2) programarás tus primeras secuencias seguras en **Lenguaje Ladder (LD)**.
