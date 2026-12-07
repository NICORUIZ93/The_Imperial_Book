# Módulo 4: Metodología GRAFCET / SFC para secuencias industriales

**Objetivo:** Modelar secuencias industriales mediante etapas, acciones asociadas, transiciones y receptividades según IEC 60848 / IEC 61131-3 (SFC), diseñar divergencias selectivas (**OR**) y simultáneas (**AND**), y traducir cualquier GRAFCET a Ladder o Texto Estructurado sin estados fantasmas ni bloqueos.

---

#### Problema de apertura
Una estación automática de taladrado tiene dos operaciones tras pulsar `Inicio`: el cilindro **A** sujeta la pieza (`FC_A1`), luego el husillo **B** baja a taladrar (`FC_B1`) y simultáneamente se enciende el refrigerante; cuando sube el husillo (`FC_B0`), el cilindro **A** suelta la pieza (`FC_A0`) y vuelve al reposo. Si se activa `Modo_Inspeccion`, después de sujetar la pieza se salta el taladrado y se suelta directamente. ¿Cómo representas estas dos bifurcaciones (paralela AND y alternativa OR) sin ambigüedades antes de escribir una sola línea de PLC?

---

#### Marco teórico y modelo mental

1. **Elementos de un GRAFCET (IEC 60848):**
   - **Etapa inicial (doble cuadro):** Activa automáticamente al encender el PLC (`E0`).
   - **Etapa normal (cuadro simple):** Estado estable donde se ejecutan **acciones** (`E1`, `E2`...).
   - **Transición (barra horizontal):** Condición booleana (*receptividad*) que separa dos etapas.
   - **Regla de evolución:** Una transición se franquea **solo si** todas las etapas inmediatamente anteriores están activas **Y** su receptividad es `TRUE`. Al franquearse, se desactivan las anteriores y se activan las posteriores en el mismo ciclo.

2. **Estructuras de bifurcación:**
   - **Divergencia/Convergencia OR (Selección de secuencia):** Un trazo horizontal simple se divide en dos o más ramas con receptividades **mutuamente excluyentes** (p. ej. `Modo_Inspeccion` vs. `NOT Modo_Inspeccion`). Solo se ejecuta una rama.
   - **Divergencia/Convergencia AND (Secuencia simultánea):** Se representa con **doble barra horizontal (`===`)**. Una sola transición activa **todas** las ramas en paralelo; la convergencia (`===`) espera a que **todas** las ramas lleguen a su etapa final antes de evaluar la transición de salida.

```mermaid
flowchart TD
    E0(["E0: Reposo (Doble Cuadro)"]) -->|"Inicio AND FC_A0 AND FC_B0"| E1["E1: Sujetar Pieza (A+)"]
    E1 -->|"FC_A1 AND NOT Inspeccion"| E2["E2: Taladrar (B+) + Refrigerante"]
    E1 -->|"FC_A1 AND Inspeccion"| E3["E3: Pausa Inspección (1 s)"]
    E2 -->|"FC_B1"| E4["E4: Retraer Husillo (B-)"]
    E4 -->|"FC_B0"| E5["E5: Soltar Pieza (A-)"]
    E3 -->|"T_Insp.Q"| E5
    E5 -->|"FC_A0"| E0
```

3. **Traducción sistemática de GRAFCET a Ladder / ST:**
   - **Método Set/Reset (general, soporta ramas AND):** Cada etapa es un bit `E[i]`. Para la transición \(T_k\) que va de `E[i]` a `E[j]`:
     $$\text{Si } E[i] \land \text{Receptividad}_k \implies \text{SET } E[j] \text{ y } \text{RESET } E[i]$$
   - **Método de variable entera `Estado` (exclusivo para secuencias lineales o OR):** `CASE Estado OF 0: ... 10: ... 20: ... END_CASE;` garantiza por construcción que **nunca hay dos etapas activas a la vez**.

---

#### Ejemplo resuelto paso a paso (Problema de apertura)

- **Paso 1 — Divergencia OR en `E1`:**
  Para evitar que ambas ramas se activen si `Inspeccion` cambia, las receptividades se definen excluyentes:
  - Rama izquierda: `FC_A1 AND NOT Inspeccion` \(\to\) `E2` (Taladrar).
  - Rama derecha: `FC_A1 AND Inspeccion` \(\to\) `E3` (Inspección).
- **Paso 2 — Traducción de la transición `E1 -> E2` en Ladder/ST:**
  ```iecst
  IF E1 AND FC_A1 AND NOT Inspeccion THEN
      E2 := TRUE;
      E1 := FALSE;
  END_IF;
  ```
- **Paso 3 — Asignación de salidas (sin doble bobina):**
  Cada actuador se activa por la `OR` de todas las etapas donde debe estar encendido:
  - `Valvula_A_Mas := E1 OR E2 OR E3 OR E4;` (mantiene pieza sujeta hasta `E5`).
  - `Husillo_Bajar := E2;`
  - `Refrigerante  := E2;`

---

#### Práctica guiada (predice antes de desplegar)
En un GRAFCET traducido a Ladder con `SET` y `RESET`, un estudiante escribe dos transiciones seguidas usando el bit `E1` directamente sin considerar el orden de evaluación:
- Red 1: `IF E0 AND Boton THEN E1 := TRUE; E0 := FALSE; END_IF;`
- Red 2: `IF E1 AND TRUE THEN E2 := TRUE; E1 := FALSE; END_IF;` *(donde la receptividad ya era TRUE)*.
¿En qué etapa termina el PLC al final de **ese mismo scan**?

<details>
<summary>Comprobar predicción</summary>

Termina en **`E2`** en un solo scan (*efecto avalancha / salto de etapa*), saltándose por completo las acciones de `E1`. Para evitarlo en traducciones Set/Reset, se evalúan las transiciones en **orden inverso** (de la última etapa a la primera) o se calculan las transiciones primero y se actualizan los bits de etapa al final del bloque.

</details>

---

#### Detecta el error
En una convergencia simultánea (**AND**), dos ramas paralelas terminan en las etapas `E12` y `E22`. El programador escribe la transición de salida hacia `E30` como `IF E12 OR E22 THEN ...`. ¿Qué fallo produce en la máquina?

> **Diagnóstico:** Usó `OR` en lugar de `AND`. En cuanto la rama más rápida llega a `E12`, la máquina salta a `E30` mientras la segunda rama sigue ejecutando `E21` (sin haber llegado a `E22`), provocando una colisión mecánica. En una convergencia simultánea (`===`), la condición debe ser **`E12 AND E22 AND Receptividad`**.

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Lectura y receptividades excluyentes OR)
Un tanque mezclador en `E1` (llenado) debe pasar a `E2` (calentamiento) si `Nivel_Alto = 1` y `Selector_Frio = 0`, o a `E3` (agitación directa) si `Nivel_Alto = 1` y `Selector_Frio = 1`.
a) Escribe las dos receptividades garantizando exclusión mutua.
b) Si el agitador `Q0.2` debe operar en `E2`, `E3` y `E4`, escribe su ecuación booleana sin doble bobina.

<details>
<summary>Ver solución paso a paso</summary>

- **a)** Receptividad `E1 -> E2`: `Nivel_Alto AND NOT Selector_Frio`.
  Receptividad `E1 -> E3`: `Nivel_Alto AND Selector_Frio`.
  Al ser `NOT Selector_Frio` y `Selector_Frio` complementarias, es imposible activar ambas ramas.
- **b)** `Q0_2 := E2 OR E3 OR E4;`

</details>

#### Ejercicio 2 (Nivel 2 · Divergencia y convergencia simultánea AND en ST)
Traduce a Texto Estructurado (ST) una bifurcación paralela **AND**: desde `E10`, al cumplirse `Inicio_Ciclo`, se activan simultáneamente la Rama A (`E11 -> E12` con `Sensor_A`) y la Rama B (`E21 -> E22` con `Sensor_B`). Al terminar ambas (`E12` y `E22`) y cumplirse `Sensor_OK`, pasan a `E30`. Evita el salto de etapa en el mismo scan usando variables de transición `T1, T2, T3, T4`.

<details>
<summary>Ver solución paso a paso</summary>

```iecst
(* 1. Evaluar todas las transiciones primero *)
T1 := E10 AND Inicio_Ciclo;
T2 := E11 AND Sensor_A;
T3 := E21 AND Sensor_B;
T4 := E12 AND E22 AND Sensor_OK;

(* 2. Actualizar etapas *)
IF T1 THEN E10 := FALSE; E11 := TRUE; E21 := TRUE; END_IF;
IF T2 THEN E11 := FALSE; E12 := TRUE; END_IF;
IF T3 THEN E21 := FALSE; E22 := TRUE; END_IF;
IF T4 THEN E12 := FALSE; E22 := FALSE; E30 := TRUE; END_IF;
```
- Al evaluar `T1..T4` antes de modificar `E10..E30`, ninguna etapa nueva puede franquear su propia salida dentro del mismo scan.

</details>

#### Ejercicio 3 (Nivel 3 · Máquina de estados `CASE` con timeout de seguridad)
Diseña una secuencia lineal de 3 pasos en ST usando una variable entera `Estado` (`0 = Reposo`, `10 = Avance`, `20 = Espera_2s`, `30 = Retorno`, `99 = Falla_Atasco`). Si `Estado = 10` (Avance) dura más de `4 s` sin que llegue `FC_Avance`, debe saltar a `99 = Falla_Atasco`.

<details>
<summary>Ver solución paso a paso</summary>

```iecst
T_Espera(IN := (Estado = 20), PT := T#2s);
T_Atasco(IN := (Estado = 10), PT := T#4s);

CASE Estado OF
    0: (* Reposo *)
        IF Inicio AND FC_Origen THEN
            Estado := 10;
        END_IF;
    10: (* Avance *)
        IF FC_Avance THEN
            Estado := 20;
        ELSIF T_Atasco.Q THEN
            Estado := 99;
        END_IF;
    20: (* Espera 2 s *)
        IF T_Espera.Q THEN
            Estado := 30;
        END_IF;
    30: (* Retorno *)
        IF FC_Origen THEN
            Estado := 0;
        END_IF;
    99: (* Falla *)
        IF Reset_Falla THEN
            Estado := 0;
        END_IF;
END_CASE;

Cilindro_Avance := (Estado = 10) OR (Estado = 20);
Alarma_Atasco   := (Estado = 99);
```

</details>

---

### Resumen de reglas GRAFCET / SFC
| Regla | Descripción |
|---|---|
| Inicialización | Una única etapa inicial activa al arranque (`FirstScan`) |
| Divergencia OR | Línea horizontal simple + receptividades mutuamente excluyentes |
| Divergencia / Convergencia AND | Doble línea horizontal (`===`); espera a todas las ramas |
| Prevención de avalancha | Evaluar transiciones antes de actualizar etapas (o orden inverso) |

---

### Bibliografía
1. IEC 60848: *GRAFCET specification language for sequential function charts*.
2. Bolton, W. (2015). *Programmable Logic Controllers* (6th ed.). Newnes. Cap. 9 (SFC).

#### Puente al siguiente módulo
Ya viste cómo el Texto Estructurado (ST) simplifica las máquinas de estados `CASE`. En el [Módulo 5](/curso/automatizacion-industrial/5) profundizarás en **Texto Estructurado (ST): bucles acotados, arrays, funciones (`FC`) y bloques de función (`FB`)**.
