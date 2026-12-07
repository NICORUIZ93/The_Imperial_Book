# Módulo 5: Texto Estructurado (ST): estructuras, bucles y funciones

**Objetivo:** Programar algoritmos numéricos, máquinas de estados (`CASE`) y procesamiento de arreglos (`ARRAY`) en Texto Estructurado (IEC 61131-3 ST), distinguiendo cuándo usar funciones sin estado (`FUNCTION`) vs. bloques de función con memoria (`FUNCTION_BLOCK`), y acotando bucles para proteger el *Watchdog*.

---

#### Problema de apertura
Un sensor ultrasónico de nivel en un tanque con agitador entrega lecturas ruidosas. Necesitas almacenar las últimas \(N = 8\) muestras en un arreglo circular (*buffer*), calcular el promedio móvil y disparar una alarma si 3 muestras consecutivas superan \(95\,\%\). Hacer esto en Ladder requiere decenas de bloques `MOVE`, `ADD` y `DIV`. ¿Cómo se escribe en Texto Estructurado (ST) de forma limpia, determinista y sin riesgo de desbordar el tiempo de scan?

---

#### Marco teórico y modelo mental

1. **Sintaxis esencial IEC 61131-3 ST:**
   - Asignación: `:=` (distinta de comparación `=`).
   - Condicionales: `IF ... THEN ... ELSIF ... ELSE ... END_IF;`.
   - Selector múltiple: `CASE expr OF 0: ... 10..20: ... ELSE ... END_CASE;`.
   - Bucles: `FOR i := 0 TO N - 1 DO ... END_FOR;` (preferido en PLC porque el número de iteraciones es conocido en compilación). Evita `WHILE` salvo que tenga un contador límite de escape garantizado.

2. **`FUNCTION` (`FC`) vs. `FUNCTION_BLOCK` (`FB`):**
   - **`FUNCTION` (`FC`):** **Sin memoria interna** (*stateless*). Para las mismas entradas, siempre devuelve exactamente la misma salida (p. ej., escalado lineal, cálculo de \(C_v\), promedio de un array).
   - **`FUNCTION_BLOCK` (`FB`):** **Con memoria persistente** entre ciclos de scan mediante su instancia/DB (p. ej., `TON`, `CTU`, `R_TRIG`, controlador PID, filtro con estado previo o buffer circular).

```mermaid
flowchart LR
    FC["FUNCTION (Sin memoria)"] -->|"Mismas entradas -> Misma salida"| Out1["Escalar / Calcular"]
    FB["FUNCTION_BLOCK (Con memoria DB)"] -->|"Recuerda scans previos"| Out2["TON / Buffer / PID"]
```

3. **Protección contra Watchdog y división por cero:**
   - En ST, cualquier división `x / denom` debe verificar `IF ABS(denom) > 1.0E-6 THEN ...` para evitar excepciones de CPU o `NaN`.
   - Todo índice de arreglo `arr[idx]` debe validarse dentro de `[0..MAX_IDX]` antes de indexar para evitar fallo de memoria (*Area Length Error*).

---

#### Ejemplo resuelto paso a paso (Problema de apertura)

Implementamos un `FUNCTION_BLOCK` `FB_PromedioMovil8` con memoria para el buffer de 8 muestras:

```iecst
FUNCTION_BLOCK FB_PromedioMovil8
VAR_INPUT
    Muestra : REAL;
    Reset   : BOOL;
END_VAR
VAR_OUTPUT
    Promedio    : REAL;
    Alarma_Alto : BOOL;
END_VAR
VAR
    Buf       : ARRAY[0..7] OF REAL;
    Idx       : INT := 0;
    Suma      : REAL := 0.0;
    Cont_Alto : INT := 0;
    i         : INT;
END_VAR

IF Reset THEN
    FOR i := 0 TO 7 DO
        Buf[i] := 0.0;
    END_FOR;
    Idx := 0;
    Suma := 0.0;
    Cont_Alto := 0;
    Promedio := 0.0;
    Alarma_Alto := FALSE;
ELSE
    (* Buffer circular O(1): resta muestra saliente y suma entrante *)
    Suma := Suma - Buf[Idx] + Muestra;
    Buf[Idx] := Muestra;
    Idx := (Idx + 1) MOD 8;
    Promedio := Suma / 8.0;

    (* Histéresis de 3 muestras consecutivas > 95.0 *)
    IF Muestra > 95.0 THEN
        IF Cont_Alto < 3 THEN
            Cont_Alto := Cont_Alto + 1;
        END_IF;
    ELSE
        Cont_Alto := 0;
    END_IF;
    Alarma_Alto := (Cont_Alto >= 3);
END_IF;
END_FUNCTION_BLOCK
```
- **Ventaja:** Complejidad \(O(1)\) por scan (sin sumar los 8 elementos cada ciclo) y cero riesgo de *Watchdog*.

---

#### Práctica guiada (predice antes de desplegar)
En el código `FB_PromedioMovil8`, un estudiante cambia la línea `Suma := Suma - Buf[Idx] + Muestra;` por un bucle `FOR i := 0 TO 7 DO Suma := Suma + Buf[i]; END_FOR;` olvidando inicializar `Suma := 0.0;` antes del `FOR`. ¿Qué ocurre con `Promedio` tras 100 ciclos con `Muestra = 50.0` constante?

<details>
<summary>Comprobar predicción</summary>

Como `Suma` es una variable `VAR` persistente del `FB` y no se puso a cero antes del `FOR`, en cada ciclo se le suman otros \(8 \times 50 = 400\) acumulados. Tras 100 ciclos, `Suma` valdría \(40\,000\) y `Promedio` marcaría \(5000{,}0\) en lugar de \(50{,}0\) (*acumulación descontrolada*).

</details>

---

#### Detecta el error
Un programador escribe en ST el siguiente bucle para esperar a que un cilindro llegue a su sensor:
```iecst
WHILE NOT Sensor_Fin DO
    Valvula_Avance := TRUE;
END_WHILE;
```
¿Qué sucede en el PLC real cuando entra a ese bucle?

> **Diagnóstico:** Es un error fatal de tiempo real. Dentro del `WHILE`, el PLC **no vuelve a leer la imagen de entradas (PII)** ni escribe la **PIQ** hacia la electroválvula física (`Valvula_Avance` nunca se energiza en campo y `Sensor_Fin` nunca se actualiza en la PII). El programa queda congelado en un bucle infinito hasta que el **Watchdog** detiene la CPU en modo **STOP**. En PLC, los bucles `WHILE` de espera de E/S están prohibidos; se usa `IF` o `CASE` evaluado una vez por scan.

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Función `FC_LimitarRango` sin estado)
Escribe una `FUNCTION FC_Clamp : REAL` en ST que reciba `Valor : REAL`, `MinVal : REAL` y `MaxVal : REAL`, y devuelva el valor acotado en `[MinVal, MaxVal]`. Si `MinVal > MaxVal`, debe devolver `MinVal` por seguridad. Evalúa `FC_Clamp(105.4, 0.0, 100.0)` y `FC_Clamp(-3.2, 0.0, 100.0)`.

<details>
<summary>Ver solución paso a paso</summary>

```iecst
FUNCTION FC_Clamp : REAL
VAR_INPUT
    Valor  : REAL;
    MinVal : REAL;
    MaxVal : REAL;
END_VAR
IF MinVal > MaxVal THEN
    FC_Clamp := MinVal;
ELSIF Valor < MinVal THEN
    FC_Clamp := MinVal;
ELSIF Valor > MaxVal THEN
    FC_Clamp := MaxVal;
ELSE
    FC_Clamp := Valor;
END_IF;
END_FUNCTION
```
- `FC_Clamp(105.4, 0.0, 100.0)` devuelve `100.0`.
- `FC_Clamp(-3.2, 0.0, 100.0)` devuelve `0.0`.

</details>

#### Ejercicio 2 (Nivel 2 · Búsqueda de máximo y promedio en array de temperaturas)
Dado un arreglo `Temp : ARRAY[0..5] OF REAL := [42.0, 45.5, 41.0, 48.0, 44.5, 43.0]`, escribe un fragmento en ST con `FOR` que calcule la temperatura máxima `T_Max`, el índice del sensor más caliente `Idx_Max` y el promedio `T_Prom`. Calcula los valores numéricos exactos.

<details>
<summary>Ver solución paso a paso</summary>

```iecst
T_Max   := Temp[0];
Idx_Max := 0;
Suma    := 0.0;

FOR i := 0 TO 5 DO
    Suma := Suma + Temp[i];
    IF Temp[i] > T_Max THEN
        T_Max   := Temp[i];
        Idx_Max := i;
    END_IF;
END_FOR;
T_Prom := Suma / 6.0;
```
- **Resultado numérico:**
  - `T_Max = 48.0`, `Idx_Max = 3`.
  - `Suma = 42.0 + 45.5 + 41.0 + 48.0 + 44.5 + 43.0 = 264.0`.
  - `T_Prom = 264.0 / 6.0 = 44.0`.

</details>

#### Ejercicio 3 (Nivel 3 · Interpolación por tramos en ST para tanque horizontal)
Un tanque cilíndrico horizontal tiene una tabla de calibración de volumen \(V(h)\) en 4 puntos:
`H = [0.0, 0.5, 1.0, 2.0]` (m) y `Vol = [0.0, 350.0, 1000.0, 2000.0]` (L).
Escribe una función en ST que reciba `Nivel : REAL` y calcule `Volumen : REAL` por interpolación lineal por tramos (acotando extremos). Calcula manualmente el resultado para `Nivel = 0.75 m`.

<details>
<summary>Ver solución paso a paso</summary>

```iecst
FUNCTION FC_VolTanque : REAL
VAR_INPUT
    Nivel : REAL;
END_VAR
VAR
    H   : ARRAY[0..3] OF REAL := [0.0, 0.5, 1.0, 2.0];
    Vol : ARRAY[0..3] OF REAL := [0.0, 350.0, 1000.0, 2000.0];
    i   : INT;
END_VAR
IF Nivel <= H[0] THEN
    FC_VolTanque := Vol[0];
    RETURN;
ELSIF Nivel >= H[3] THEN
    FC_VolTanque := Vol[3];
    RETURN;
END_IF;

FOR i := 0 TO 2 DO
    IF (Nivel >= H[i]) AND (Nivel <= H[i+1]) THEN
        FC_VolTanque := Vol[i] + (Vol[i+1] - Vol[i]) * (Nivel - H[i]) / (H[i+1] - H[i]);
        RETURN;
    END_IF;
END_FOR;
END_FUNCTION
```
- **Para `Nivel = 0.75 m`:** Cae en el tramo `i = 1` (\([0{,}5,\, 1{,}0]\)):
  $$V = 350{,}0 + (1000{,}0 - 350{,}0) \cdot \frac{0{,}75 - 0{,}5}{1{,}0 - 0{,}5} = 350{,}0 + 650{,}0 \cdot 0{,}5 = 675{,}0\,\text{L}$$

</details>

---

### Resumen de ST (IEC 61131-3)
- Usa `FUNCTION` para cálculos puros sin memoria; `FUNCTION_BLOCK` para lógica con estado entre scans.
- Usa `CASE` para máquinas de estados y `FOR` con límites fijos para arrays.
- Nunca uses `WHILE` esperando entradas físicas (bloquea el scan y dispara el *Watchdog*).

---

### Bibliografía
1. IEC 61131-3: *Structured Text (ST) Language Specification*.
2. Tiegelkamp, M., & John, K.-H. (2010). *IEC 61131-3: Programming Industrial Automation Systems* (2nd ed.). Springer.

#### Puente al siguiente módulo
Con el Texto Estructurado listo para cálculos reales, en el [Módulo 6](/curso/automatizacion-industrial/6) lo aplicarás al **procesamiento de señales analógicas (`NORM_X` / `SCALE_X`), cuentas crudas y detección de fallos de lazo**.
