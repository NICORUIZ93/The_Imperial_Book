# Módulo 2: Lenguaje Ladder (LD): contactos, bobinas, enclavamiento y flancos

**Objetivo:** Diseñar circuitos de arranque/paro con auto-enclavamiento seguro en Ladder (IEC 61131-3), aplicar la regla de contacto NO en software para pulsadores NC cableados en campo, gestionar prioridad al paro vs. arranque y utilizar detectores de flanco ascendente (`R_TRIG` / `P`) y descendente (`F_TRIG` / `N`).

---

#### Problema de apertura
Un operario presiona el botón de **Paro** (`I0.1`, cableado físicamente como Normalmente Cerrado NC por seguridad) para detener una cinta transportadora (`Q0.0`), pero el programador puso un contacto **cerrado** (`--|/|---`) en Ladder para `I0.1`. ¿Qué ocurre cuando nadie presiona el paro y qué pasa cuando el operario lo presiona o se corta el cable del botón?

---

#### Marco teórico y modelo mental

1. **La regla de oro del contacto NC en campo vs. Ladder:**
   Un contacto físico **NC** deja pasar \(24\,\text{V}_{\text{DC}}\) hacia la entrada del PLC mientras **no** se presiona, por lo que la entrada vale `1` lógico en reposo y `0` al presionarlo (o al romperse el cable).
   - En Ladder, un contacto **Normalmente Abierto (`--| |--`)** conduce cuando el bit en memoria vale `1`.
   - Por tanto, un botón de **Paro NC en campo** debe programarse como contacto **NO (`--| |--`) en serie** dentro de la rama de la bobina: en reposo conduce (`1`), y si se presiona o se corta el cable cae a `0` y detiene el motor (*fail-safe*).

2. **Enclavamiento (*Latch / Seal-in*) y Prioridad al Paro:**
   - **Prioridad al Paro (estándar seguro):**
     ```
     |   Marcha (I0.0)       Paro_NC (I0.1)      Motor (Q0.0)   |
     |----| |--------+----------| |-----------------( )---------|
     |   Motor (Q0.0)|                                          |
     |----| |--------+                                          |
     ```
     Ecuación booleana: \(Q_{0.0} = (I_{0.0} + Q_{0.0}) \cdot I_{0.1}\). Si Marcha y Paro se pulsan a la vez (\(I_{0.0}=1, I_{0.1}=0\)), \(Q_{0.0} = 0\).
   - **Bloques `SR` vs. `RS`:** En IEC 61131-3, el bloque **`SR`** tiene **prioridad al Reset**? ¡Cuidado con la norma! En IEC 61131-3, el bloque cuyo nombre termina en la letra dominante tiene prioridad sobre ella en algunos fabricantes, pero la convención IEC 61131-3 oficial es: **`SR` = Set dominante** (\(S_1, R\)) y **`RS` = Reset dominante** (\(S, R_1\)). Para seguridad industrial, usa siempre **`RS` (Reset dominante)**.

3. **Flancos (`R_TRIG` / `P` y `F_TRIG` / `N`):**
   - **Flanco ascendente (`R_TRIG`):** Devuelve `TRUE` durante **exactamente 1 ciclo de scan** cuando la entrada pasa de `0` a `1`.
   - **Flanco descendente (`F_TRIG`):** Devuelve `TRUE` durante **1 ciclo de scan** cuando la entrada pasa de `1` a `0`.
   - Uso típico: conmutador *toggle* (un solo pulsador enciende y apaga), incremento único de contadores o captura de eventos sin disparos repetidos mientras el botón sigue presionado.

---

#### Ejemplo resuelto paso a paso (Problema de apertura)

- **Paso 1 — Estado eléctrico real:** `I0.1` es NC en campo \(\Rightarrow\) en reposo `I0.1 = 1`; al pulsar Paro (o cortar cable) `I0.1 = 0`.
- **Paso 2 — Qué hace el contacto cerrado `--|/|--` erróneo:** Conduce cuando `I0.1 = 0` y abre cuando `I0.1 = 1`.
- **Paso 3 — Consecuencia:** En reposo (`I0.1 = 1`), el contacto `--|/|--` está abierto y la cinta **no arranca**. Peor aún, si alguien presiona el Paro (`I0.1 = 0`) o se corta el cable, el contacto se **cierra** y permite arrancar la cinta.
- **Corrección:** Reemplazar `--|/|---` por `--| |---` para `I0.1`.

---

#### Práctica guiada (predice antes de desplegar)
Quieres implementar un botón único `I0.2` (*toggle*) que encienda la lámpara `Q0.1` en la primera pulsación y la apague en la segunda, usando el siguiente código en dos líneas:
- Línea 1: Si `I0.2` (sin flanco) y `NOT Q0.1` \(\to\) `SET Q0.1`
- Línea 2: Si `I0.2` (sin flanco) y `Q0.1` \(\to\) `RESET Q0.1`
¿Qué hará la lámpara mientras mantienes presionado `I0.2` durante \(1\,\text{segundo}\)?

<details>
<summary>Comprobar predicción</summary>

En el scan 1 (`Q0.1 = 0`), la Línea 1 hace `SET Q0.1`, y acto seguido en el mismo scan la Línea 2 ve `Q0.1 = 1` y hace `RESET Q0.1`. En el scan 2 ocurre lo mismo. La lámpara **oscilará a la frecuencia del scan (o quedará apagada al final de cada scan)** y el estado al soltar el botón será impredecible. Solución: capturar `I0.2` con un **flanco ascendente (`R_TRIG`)** en una marca `M_pulso` y usar `Q0.1 := M_pulso XOR Q0.1`.

</details>

---

#### Detecta el error
Un estudiante programa dos bobinas simples `---( Q0.2 )---` en dos redes distintas del mismo programa Ladder: una en la Red 1 para modo Manual y otra en la Red 5 para modo Automático. En modo Manual activa la condición de la Red 1, pero `Q0.2` nunca se energiza. ¿Por qué?

> **Diagnóstico:** Es el error clásico de **doble bobina**. La Red 1 escribe `Q0.2 = 1` en la PIQ, pero luego la Red 5 evalúa el modo Automático (que es `0`) y sobrescribe `Q0.2 = 0` en la PIQ antes de que termine el scan. Cada salida física `Q` debe aparecer como **una única bobina** en todo el proyecto, combinando las condiciones de Manual y Automático en paralelo (`OR`) mediante marcas internas.

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Enclavamiento con dos estaciones de Paro y sobrecarga)
Diseña la ecuación lógica y el esquema Ladder para un motor trifásico `KM1` (`Q0.0`) que cumpla:
- Dos pulsadores de Marcha en paralelo (`M1` = `I0.0` NO, `M2` = `I0.1` NO).
- Dos pulsadores de Paro en campo NC (`P1` = `I0.2`, `P2` = `I0.3`).
- Contacto de relé térmico de sobrecarga NC en campo (`RT` = `I0.4`).
Evalúa el estado de `Q0.0` si `M1=1, P1=1, P2=0, RT=1`.

<details>
<summary>Ver solución paso a paso</summary>

- **Ecuación booleana:**
  $$Q_{0.0} = (I_{0.0} + I_{0.1} + Q_{0.0}) \cdot I_{0.2} \cdot I_{0.3} \cdot I_{0.4}$$
- **Diagrama Ladder:**
  ```
  |  I0.0 (M1)     I0.2 (P1_NC)   I0.3 (P2_NC)   I0.4 (RT_NC)     Q0.0    |
  |----| |----+--------| |------------| |------------| |-----------( )----|
  |  I0.1 (M2)|                                                           |
  |----| |----+                                                           |
  |  Q0.0     |                                                           |
  |----| |----+                                                           |
  ```
- **Evaluación:** Con `P2 = 0` (pulsado o cable roto), la serie se abre \(\Rightarrow Q_{0.0} = 0\) (motor detenido aunque `M1 = 1`).

</details>

#### Ejercicio 2 (Nivel 2 · Enclavamiento cruzado de inversión de giro)
Un polipasto tiene dos contactores: Subir (`Q0.0`) y Bajar (`Q0.1`), comandados por `I0.0` (Subir), `I0.1` (Bajar) y `I0.2` (Paro NC), más finales de carrera superiores/inferiores NC (`FC_SUP` = `I0.3`, `FC_INF` = `I0.4`). Escribe las ecuaciones de `Q0.0` y `Q0.1` con **enclavamiento eléctrico cruzado** para evitar un cortocircuito trifásico si se pulsan ambos botones a la vez.

<details>
<summary>Ver solución paso a paso</summary>

- **Subir (`Q0.0`):** Requiere que NO esté activo `Q0.1` ni `I0.1`, que el paro `I0.2 = 1` y que no haya llegado al tope superior `I0.3 = 1`:
  $$Q_{0.0} = (I_{0.0} + Q_{0.0}) \cdot I_{0.2} \cdot I_{0.3} \cdot \overline{Q_{0.1}} \cdot \overline{I_{0.1}}$$
- **Bajar (`Q0.1`):** Simétrico con `I0.4` y bloqueo de `Q0.0` / `I0.0`:
  $$Q_{0.1} = (I_{0.1} + Q_{0.1}) \cdot I_{0.2} \cdot I_{0.4} \cdot \overline{Q_{0.0}} \cdot \overline{I_{0.0}}$$
*(Nota: En campo, además del enclavamiento por software, se exige enclavamiento mecánico y eléctrico entre las bobinas físicas de `KM_SUBIR` y `KM_BAJAR`.)*

</details>

#### Ejercicio 3 (Nivel 3 · Traza scan a scan con flancos `R_TRIG` y `F_TRIG`)
Un bloque `R_TRIG` lee `I0.0` y entrega `P_Subida`; un bloque `F_TRIG` lee `I0.0` y entrega `P_Bajada`. Completa la tabla de salida durante 6 ciclos de scan consecutivos si `I0.0` sigue la secuencia `[0, 1, 1, 1, 0, 0]` y una marca `M_Toggle` conmuta (`M_Toggle := M_Toggle XOR P_Subida`) partiendo de `M_Toggle = 0`:

| Scan | `I0.0` | `P_Subida` | `P_Bajada` | `M_Toggle` |
|---|---|---|---|---|
| 1 | `0` | ? | ? | ? |
| 2 | `1` | ? | ? | ? |
| 3 | `1` | ? | ? | ? |
| 4 | `1` | ? | ? | ? |
| 5 | `0` | ? | ? | ? |
| 6 | `0` | ? | ? | ? |

<details>
<summary>Ver solución paso a paso</summary>

| Scan | `I0.0` | `P_Subida` | `P_Bajada` | `M_Toggle` | Explicación |
|---|---|---|---|---|---|
| 1 | `0` | `0` | `0` | `0` | Estado inicial estable en `0` |
| 2 | `1` | **`1`** | `0` | **`1`** | Transición \(0 \to 1\): `R_TRIG` dispara 1 scan |
| 3 | `1` | `0` | `0` | `1` | Se mantiene en `1`, sin flanco |
| 4 | `1` | `0` | `0` | `1` | Se mantiene en `1`, sin flanco |
| 5 | `0` | `0` | **`1`** | `1` | Transición \(1 \to 0\): `F_TRIG` dispara 1 scan |
| 6 | `0` | `0` | `0` | `1` | Estable en `0` |

</details>

---

### Resumen de reglas Ladder
- **Paro / Seguridad / Térmico NC en campo:** Contacto **NO** (`--| |--`) en serie en Ladder.
- **Prioridad al Paro:** Bloque **`RS`** (Reset dominante) o contacto de paro en serie fuera del paralelo de enclavamiento.
- **Una bobina por salida:** Nunca repitas `--( Qx.y )--` en múltiples redes.
- **Flancos:** Usa `R_TRIG` / `F_TRIG` para acciones de un solo ciclo de scan.

---

### Bibliografía
1. Bolton, W. (2015). *Programmable Logic Controllers* (6th ed.). Newnes. Cap. 5 y 6.
2. IEC 61131-3: *Ladder Diagram (LD) and Standard Function Blocks (`RS`, `SR`, `R_TRIG`, `F_TRIG`)*.

#### Puente al siguiente módulo
Con los contactos, enclavamientos y flancos dominados, en el [Módulo 3](/curso/automatizacion-industrial/3) incorporarás el tiempo y el conteo mediante **temporizadores (`TON`, `TOF`, `TP`) y contadores (`CTU`, `CTD`)**.
