# Módulo 9: Proyecto integrador: estación de bombeo automatizada (ISA-88 / Ladder + ST)

**Objetivo:** Integrar todos los módulos del curso diseñando el programa completo de una **estación de bombeo de presión constante con dos bombas alternadas**, estructurado bajo el modelo de estados **ISA-88 / PackML**, con escalado `NORM_X/SCALE_X`, lazo PID *bumpless* hacia un variador de frecuencia (VFD), alternancia por horas de uso, manejo de fallas (nivel bajo, rotura de lazo, sobrecarga) y seguridad cableada.

---

#### Problema de apertura
Debes automatizar una estación de bombeo con cisterna de succión (`LT-101`, \(0\text{–}5\,\text{m}\)), colector de descarga (`PT-102`, \(0\text{–}10\,\text{bar}\)), dos bombas centrífugas `P-101` y `P-102` (una principal con VFD y una de respaldo/alternancia) y un botón de Paro de Emergencia cableado a relé de seguridad. ¿Cómo organizas los modos de operación (Manual/Auto/Falla), la secuencia de arranque y el lazo PID para que nunca arranque una bomba en seco ni salte la presión al cambiar de modo?

---

#### Marco teórico y arquitectura ISA-88 simplificada

1. **Modelo de estados de máquina (ISA-88 / PackML simplificado):**
   Separar la lógica de **seguridad/fallas**, el **selector de modo** (`Manual` / `Auto`), la **secuencia de estado** (`IDLE`, `STARTING`, `EXECUTE`, `HOLDING/FAULT`, `STOPPED`) y el **control analógico (PID)** evita conflictos de doble bobina y facilita la depuración en planta.

```mermaid
stateDiagram-v2
    [*] --> STOPPED: Arranque PLC / E-Stop
    STOPPED --> IDLE: Seguridad_OK AND Reset_Fallas
    IDLE --> STARTING: Modo_Auto AND Cmd_Start AND Nivel_OK
    STARTING --> EXECUTE: Bomba_Activa_Confirmada
    EXECUTE --> IDLE: Cmd_Stop
    EXECUTE --> FAULT: Nivel_Bajo OR Falla_Sensor OR Termico
    STARTING --> FAULT: Timeout_Arranque
    FAULT --> STOPPED: Reset_Fallas AND Seguridad_OK
```

2. **Criterios de diseño integrados:**
   - **Seguridad hardware primero:** Si el relé de seguridad abre (`I_EStop_OK = FALSE`), corta los contactores físicamente y fuerza el estado `STOPPED` en el PLC.
   - **Protección contra marcha en seco:** Enclavamiento `Nivel_Cisterna >= 0.6 m` (histéresis de rearme a `1.0 m`) para impedir cavitación.
   - **Alternancia equilibrada:** Al iniciar un nuevo ciclo en `STARTING`, se selecciona la bomba con menor tiempo acumulado de operación (`Horas_P1 <= Horas_P2`), salvo que esté en falla térmica.
   - **Control PID *bumpless*:** Regula `PT-102` al *setpoint* (`SP_Presion`, p. ej. `4.5 bar`) enviando `0..27648` al VFD. En `IDLE`/`STOPPED`, mantiene `u_man = 0.0` (o velocidad mínima segura) y precarga el integrador.

---

#### Implementación de referencia en Texto Estructurado (ST)

```iecst
(* === 1. ESCALADO Y DETECCIÓN DE FALLA DE LAZO (Módulo 6) === *)
Falla_LT := (Raw_LT < -691) OR (Raw_LT > 29376);
Falla_PT := (Raw_PT < -691) OR (Raw_PT > 29376);

Nivel_m   := (INT_TO_REAL(Raw_LT) / 27648.0) * 5.0;   (* 0..5 m *)
Presion_b := (INT_TO_REAL(Raw_PT) / 27648.0) * 10.0;  (* 0..10 bar *)

(* Histéresis de nivel bajo *)
IF Nivel_m < 0.6 THEN
    Nivel_Bajo := TRUE;
ELSIF Nivel_m > 1.0 THEN
    Nivel_Bajo := FALSE;
END_IF;

(* === 2. SUPERVISIÓN DE FALLAS GLOBALES (Módulo 8) === *)
Falla_Critica := (NOT I_EStop_OK) OR Falla_LT OR Falla_PT OR Nivel_Bajo OR (Falla_P1 AND Falla_P2);

IF NOT I_EStop_OK THEN
    Estado := 0; (* STOPPED *)
ELSIF Falla_Critica AND (Estado <> 0) THEN
    Estado := 99; (* FAULT *)
END_IF;

(* === 3. MÁQUINA DE ESTADOS ISA-88 (Módulo 4 y 5) === *)
CASE Estado OF
    0: (* STOPPED *)
        Bomba1_Run := FALSE;
        Bomba2_Run := FALSE;
        IF I_EStop_OK AND Cmd_Reset AND NOT Falla_Critica THEN
            Estado := 10; (* IDLE *)
        END_IF;

    10: (* IDLE *)
        Bomba1_Run := FALSE;
        Bomba2_Run := FALSE;
        IF Modo_Auto AND Cmd_Start THEN
            (* Selección por menor desgaste *)
            IF (NOT Falla_P1) AND (Falla_P2 OR (Seg_P1 <= Seg_P2)) THEN
                Bomba_Sel := 1;
            ELSE
                Bomba_Sel := 2;
            END_IF;
            Estado := 20; (* STARTING *)
        END_IF;

    20: (* STARTING *)
        Bomba1_Run := (Bomba_Sel = 1);
        Bomba2_Run := (Bomba_Sel = 2);
        IF (Bomba1_Run AND FB_Confirm_P1) OR (Bomba2_Run AND FB_Confirm_P2) THEN
            Estado := 30; (* EXECUTE *)
        ELSIF T_Timeout_Start.Q THEN
            Estado := 99; (* FAULT *)
        END_IF;

    30: (* EXECUTE *)
        IF (NOT Modo_Auto) OR Cmd_Stop THEN
            Estado := 10; (* IDLE *)
        END_IF;

    99: (* FAULT *)
        Bomba1_Run := FALSE;
        Bomba2_Run := FALSE;
        IF I_EStop_OK AND Cmd_Reset AND NOT Falla_Critica THEN
            Estado := 0;
        END_IF;
END_CASE;
```

---

#### Práctica guiada (predice antes de desplegar)
En el código anterior, supón que la estación está en `EXECUTE` (`Estado = 30`) con la bomba 1 corriendo (`Nivel_m = 2.5 m`). De repente se corta el cable del transmisor de presión `PT-102` (`Raw_PT = -32768`). ¿Qué ocurre con `Bomba1_Run` y con el `Estado` en ese mismo ciclo de scan?

<details>
<summary>Comprobar predicción</summary>

`Raw_PT = -32768 < -691` activa `Falla_PT := TRUE`, lo que activa `Falla_Critica := TRUE`. En la sección 2, `Estado` salta inmediatamente a `99` (`FAULT`), y en el `CASE`, la rama `99` apaga `Bomba1_Run := FALSE` y `Bomba2_Run := FALSE` dentro del mismo scan, protegiendo la tubería de sobrepresión por pérdida de realimentación.

</details>

---

#### Detecta el error
Un estudiante agrega un botón de **Modo Manual** que activa directamente `Bomba1_Run := TRUE;` fuera del `CASE` sin verificar `Nivel_Bajo` ni `I_EStop_OK`. ¿Qué dos riesgos introduce?

> **Diagnóstico:**
> 1. **Doble escritura:** Al escribir `Bomba1_Run` fuera del `CASE`, entra en conflicto con las asignaciones dentro del `CASE`.
> 2. **Bypass de seguridad de proceso:** En modo Manual se debe permitir operar sin la secuencia automática, **pero nunca saltándose los enclavamientos de protección** (`I_EStop_OK`, térmico de bomba y `Nivel_Bajo` contra marcha en seco).

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Integración de cuentas crudas y rango de alarma)
Para la estación del proyecto (`LT-101`: \(0\text{–}5\,\text{m}\), `PT-102`: \(0\text{–}10\,\text{bar}\), ambos \(4\text{–}20\,\text{mA} \to 0..27648\)):
a) Calcula las cuentas `Raw_LT` exactas a las que se dispara `Nivel_Bajo` (\(0{,}6\,\text{m}\)) y a las que se repone (\(1{,}0\,\text{m}\)).
b) Si `Raw_PT = 12442`, calcula la presión actual en `bar` y la corriente del lazo `PT-102`.

<details>
<summary>Ver solución paso a paso</summary>

- **a)**
  - Disparo (\(0{,}6\,\text{m}\)): \(\text{Raw} = 27648 \times \frac{0{,}6}{5{,}0} = 27648 \times 0{,}12 = 3317{,}76 \approx 3318\) cuentas.
  - Rearme (\(1{,}0\,\text{m}\)): \(\text{Raw} = 27648 \times \frac{1{,}0}{5{,}0} = 27648 \times 0{,}20 = 5529{,}6 \approx 5530\) cuentas.
- **b)**
  - Fracción: \(u = \frac{12442}{27648} = 0{,}450014 \approx 0{,}450\).
  - Presión: \(P = 0{,}450 \times 10{,}0 = 4{,}50\,\text{bar}\).
  - Corriente: \(I = 4 + 16 \times 0{,}450 = 11{,}20\,\text{mA}\).

</details>

#### Ejercicio 2 (Nivel 2 · Lógica de alternancia y respaldo automático)
Supón que `Seg_P1 = 1200 s` y `Seg_P2 = 1500 s`.
a) En un arranque normal sin fallas, ¿qué bomba selecciona el código?
b) Si durante `EXECUTE` (`Estado = 30`) con `Bomba_Sel = 1` se dispara el relé térmico de la bomba 1 (`Falla_P1 := TRUE`), pero `Falla_P2 = FALSE`, modifica el flujo para que el sistema **conmute automáticamente** a la bomba 2 sin detener la estación.

<details>
<summary>Ver solución paso a paso</summary>

- **a)** Como `Seg_P1 <= Seg_P2` (\(1200 \le 1500\)) y `NOT Falla_P1`, selecciona **`Bomba_Sel := 1`**.
- **b)** Dentro de `30: (* EXECUTE *)`:
  ```iecst
  IF (Bomba_Sel = 1) AND Falla_P1 AND (NOT Falla_P2) THEN
      Bomba_Sel := 2;
      Estado    := 20; (* Re-arranque supervisado de Bomba 2 *)
  ELSIF (Bomba_Sel = 2) AND Falla_P2 AND (NOT Falla_P1) THEN
      Bomba_Sel := 1;
      Estado    := 20;
  END_IF;
  ```
  Como `Falla_Critica` solo se activa si `(Falla_P1 AND Falla_P2)` fallan a la vez, la estación conmuta a la bomba de respaldo sin caer en paro total.

</details>

#### Ejercicio 3 (Nivel 3 · Lazo PID completo de presión hacia VFD)
El lazo de presión `PT-102` tiene `SP = 4.5 bar`, `PV = 4.0 bar` (error \(e = +0{,}5\,\text{bar}\)), \(K_p = 8{,}0\,\%/\text{bar}\), \(T_i = 10{,}0\,\text{s}\), \(T_s = 0{,}5\,\text{s}\), `I_acc = 45.0 %` y \(T_d = 0\). La salida del PID (\(0\text{–}100\,\%\)) comanda la frecuencia del VFD (\(0\text{–}50\,\text{Hz}\)) mediante una salida analógica (`0..27648`).
Calcula:
a) El nuevo valor de `I_acc` y la salida porcentual `u_out`.
b) La frecuencia comandada al VFD en \(\text{Hz}\) y el valor entero `AQW_VFD` escrito en la tarjeta analógica.

<details>
<summary>Ver solución paso a paso</summary>

- **a) Cómputo PID (\(k=1\)):**
  - \(P = 8{,}0 \times 0{,}5 = 4{,}0\,\%\)
  - \(I_{\text{acc}} = 45{,}0 + \frac{8{,}0 \times 0{,}5}{10{,}0} \times 0{,}5 = 45{,}0 + 0{,}4 \times 0{,}5 = 45{,}2\,\%\)
  - \(u_{\text{out}} = 4{,}0 + 45{,}2 = 49{,}2\,\%\) (dentro de \([0, 100]\,\%\), sin saturación).
- **b) Conversión a VFD y cuentas analógicas:**
  - Frecuencia: \(f = 0{,}492 \times 50\,\text{Hz} = 24{,}60\,\text{Hz}\).
  - Cuentas `AQW_VFD`: \(\text{AQW} = \text{ROUND}(0{,}492 \times 27648) = \text{ROUND}(13602{,}816) = 13\,603\).

</details>

---

### Resumen de arquitectura del proyecto
| Capa | Responsabilidad | Módulos aplicados |
|---|---|---|
| Hardware y Seguridad | Relé de seguridad, E-Stop doble canal, EDM | M1, M8 |
| Adquisición Analógica | `NORM_X`/`SCALE_X`, NAMUR NE 43, EMA | M6 |
| Control Secuencial | Estados ISA-88 (`CASE`), alternancia, timeouts | M3, M4, M5 |
| Control Continuo | PID discreto, *anti-windup*, *bumpless* | M7 |

---

### Bibliografía
1. ISA-88 (ANSI/ISA-88.01): *Batch Control — Models and Terminology* (Máquina de estados).
2. Bolton, W. (2015). *Programmable Logic Controllers* (6th ed.). Newnes.
3. Creus Solé, A. (2011). *Instrumentación Industrial* (8.ª ed.). Marcombo.
4. Åström, K. J., & Hägglund, T. (2006). *Advanced PID Control*. ISA.

#### Cierre del curso
Has completado **Automatización Industrial**. Estás listo para conectar tu PLC a buses de campo deterministas en [Redes Industriales](/curso/redes-industriales/0) y diseñar interfaces de operación de alto rendimiento en [SCADA y HMI](/curso/scada-hmi/0).
