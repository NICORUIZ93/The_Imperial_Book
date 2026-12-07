# Módulo 3: Temporizadores (`TON`, `TOF`, `TP`) y Contadores (`CTU`, `CTD`)

**Objetivo:** Distinguir los diagramas de tiempo de los temporizadores IEC 61131-3 (`TON`, `TOF`, `TP`), diseñar contadores ascendentes/descendentes (`CTU`, `CTD`) con flancos limpios y construir secuencias temporizadas sin bloqueos (osciladores y alarmas de atasco).

---

#### Problema de apertura
En una cinta transportadora, un sensor fotoeléctrico `PE_Entrada` (`I0.0`) detecta cada caja que entra a la zona de etiquetado, y un sensor `PE_Salida` (`I0.1`) detecta cuando sale. En condiciones normales, una caja tarda \(3{,}0\,\text{s}\) en cruzar el tramo. ¿Cómo programas una alarma de **atasco** (*jam*) que se dispare si pasa más de \(5{,}0\,\text{s}\) sin que salga la caja, y cómo aseguras que el ventilador de secado siga encendido \(8{,}0\,\text{s}\) después de apagar la línea?

---

#### Marco teórico y modelo mental

1. **Los 3 temporizadores estándar IEC 61131-3:**
   Todos tienen entrada booleana `IN`, preselección `PT` (`TIME`, p. ej. `T#5s`), salida booleana `Q` y tiempo transcurrido `ET`:
   - **`TON` (Retardo a la conexión / *On-Delay*):** Cuando `IN` pasa a `1`, `ET` cuenta hasta `PT`. Solo cuando `ET >= PT` (y `IN` sigue en `1`), `Q` pasa a `1`. Si `IN` cae a `0` antes o después, `Q` y `ET` se resetean a `0` inmediatamente.
   - **`TOF` (Retardo a la desconexión / *Off-Delay*):** Cuando `IN` pasa a `1`, `Q` se activa inmediatamente (`Q = 1`, `ET = 0`). Cuando `IN` cae a `0`, `ET` empieza a contar hasta `PT`; `Q` permanece en `1` durante ese retardo y cae a `0` al cumplirse `PT`.
   - **`TP` (Pulso / *Pulse*):** Ante un flanco de subida en `IN`, `Q` se activa durante exactamente `PT` segundos de forma **no redisparable** (aunque `IN` caiga a `0` antes o siga en `1` más tiempo).

```mermaid
flowchart LR
    IN["Entrada IN = 1"] --> TON["TON: Espera PT -> Q = 1 mientras IN = 1"]
    IN --> TOF["TOF: Q = 1 al instante -> espera PT tras IN = 0"]
    IN --> TP["TP: Pulso fijo Q = 1 por PT (no redisparable)"]
```

2. **Contadores IEC 61131-3:**
   - **`CTU` (Contador Ascendente):** Cada flanco \(0 \to 1\) en `CU` incrementa `CV` en \(1\). Cuando `CV >= PV`, `Q` pasa a `1`. `RESET = 1` pone `CV := 0`.
   - **`CTD` (Contador Descendente):** `LOAD = 1` carga `CV := PV`. Cada flanco \(0 \to 1\) en `CD` decrementa `CV` en \(1\). Cuando `CV <= 0`, `Q` pasa a `1`.
   - **`CTUD`:** Combina `CU`, `CD`, `QU` (`CV >= PV`) y `QD` (`CV <= 0`).

---

#### Ejemplo resuelto paso a paso (Problema de apertura)

- **Parte 1 — Ventilador de secado post-parada (`TOF`):**
  Conectamos la señal de marcha de línea `Linea_Run` a la entrada `IN` de un **`TOF`** con `PT := T#8s`. Mientras la línea corre (`Linea_Run = 1`), `TOF.Q = 1` (ventilador encendido). Al detener la línea (`Linea_Run = 0`), `TOF.Q` mantiene el ventilador encendido exactamente \(8{,}0\,\text{s}\) y luego lo apaga.
- **Parte 2 — Alarma de atasco (*Jam*) en la cinta (`TON`):**
  1. Al entrar una caja (`R_TRIG(PE_Entrada)`), hacemos `SET` de una marca `Caja_En_Zona`.
  2. Al salir la caja (`R_TRIG(PE_Salida)`), hacemos `RESET` de `Caja_En_Zona`.
  3. Conectamos `Caja_En_Zona` a un **`TON`** con `PT := T#5s`. Si la caja sale a los \(3\,\text{s}\), `Caja_En_Zona` cae a `0` y resetea el `TON` sin disparar alarma. Si supera \(5\,\text{s}\), `TON.Q = 1` dispara `Alarma_Atasco` (enclavada hasta que el operador presione `Reset_Alarma`).

---

#### Práctica guiada (predice antes de desplegar)
Un temporizador `TP` con `PT = T#4s` recibe un pulso de entrada `IN` que dura `1 s` en `1`, luego `2 s` en `0`, y vuelve a subir a `1` en el instante \(t = 3\,\text{s}\) durante `2 s`. ¿Qué hace la salida `Q` entre \(t = 0\) y \(t = 6\,\text{s}\)?

<details>
<summary>Comprobar predicción</summary>

En \(t = 0\,\text{s}\), `TP` inicia su pulso fijo de \(4\,\text{s}\) (`Q = 1` desde \(t=0\) hasta \(t=4\,\text{s}\)). Como `TP` es **no redisparable**, el segundo flanco en \(t = 3\,\text{s}\) es **ignorado** porque el pulso anterior aún no ha terminado. Por tanto, `Q = 1` en \([0, 4]\,\text{s}\) y `Q = 0` en \([4, 6]\,\text{s}\).

</details>

---

#### Detecta el error
Un programador conecta directamente un sensor analógico convertido por umbral (`Nivel > 50`) a `CTU.CU` para contar botellas, pero observa que algunas botellas suman 2 o 3 cuentas en lugar de 1. ¿Cuál es la causa y cómo se corrige?

> **Diagnóstico:** El sensor tiene **rebote eléctrico o ruido** en el borde de detección (`0 -> 1 -> 0 -> 1` en pocos milisegundos). Aunque `CTU` detecta flancos internamente, cada rebote que dure más de 1 scan genera un nuevo flanco ascendente. Solución: aplicar un **filtro antirrebote (`TON` de \(20\text{–}50\,\text{ms}\))** a la señal del sensor antes de conectarla a `CTU.CU`.

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Traza temporal de `TON`, `TOF` y `TP`)
La entrada `IN` vale `1` en los intervalos \([1, 4]\,\text{s}\) y \([6, 7]\,\text{s}\) (siendo `0` en el resto de \([0, 10]\,\text{s}\)). Todos los temporizadores tienen `PT = T#2s`. Determina en qué intervalos vale `Q = 1` para:
a) `TON`
b) `TOF`
c) `TP`

<details>
<summary>Ver solución paso a paso</summary>

- **a) `TON` (`PT = 2 s`):**
  - En \([1, 4]\,\text{s}\) (`IN = 1` durante \(3\,\text{s} \ge 2\,\text{s}\)): `Q = 1` en **\([3, 4]\,\text{s}\)**.
  - En \([6, 7]\,\text{s}\) (`IN = 1` durante \(1\,\text{s} < 2\,\text{s}\)): `ET` solo llega a \(1\,\text{s}\) y se resetea \(\Rightarrow\) `Q = 0`.
- **b) `TOF` (`PT = 2 s`):**
  - Sube con `IN` en \(t=1\), cae \(2\,\text{s}\) después de \(t=4 \Rightarrow\) `Q = 1` en **\([1, 6]\,\text{s}\)**.
  - Vuelve a subir en \(t=6\) y cae \(2\,\text{s}\) después de \(t=7 \Rightarrow\) `Q = 1` en **\([6, 9]\,\text{s}\)**.
  *(Unido: \([1, 9]\,\text{s}\), con flanco breve en \(t=6\)).*
- **c) `TP` (`PT = 2 s`):**
  - Primer flanco en \(t=1 \Rightarrow\) `Q = 1` en **\([1, 3]\,\text{s}\)**.
  - Segundo flanco en \(t=6 \Rightarrow\) `Q = 1` en **\([6, 8]\,\text{s}\)**.

</details>

#### Ejercicio 2 (Nivel 2 · Oscilador asimétrico de baliza con dos `TON`)
Diseña en Texto Estructurado (ST) o Ladder un parpadeo de alarma donde la baliza `Q0.0` esté **\(0{,}7\,\text{s}\) encendida** y **\(1{,}3\,\text{s}\) apagada** de forma continua mientras `Alarma = TRUE`.

<details>
<summary>Ver solución paso a paso</summary>

Usamos dos `TON` encadenados (`T_OFF` cuenta el tiempo apagado y `T_ON` cuenta el tiempo encendido):
```iecst
T_OFF(IN := Alarma AND NOT T_ON.Q, PT := T#1300ms);
T_ON(IN  := Alarma AND T_OFF.Q,    PT := T#700ms);
Q0_0 := T_OFF.Q;
```
- **Traza:** Cuando `Alarma` pasa a `1`, `T_OFF` cuenta \(1{,}3\,\text{s}\) (baliza apagada). Al cumplirse, `T_OFF.Q` pasa a `1` (enciende `Q0_0`) y arranca `T_ON`. A los \(0{,}7\,\text{s}\), `T_ON.Q` pasa a `1` durante 1 scan, cortando `T_OFF.IN` y reiniciando el ciclo completo (\(T_{\text{total}} = 2{,}0\,\text{s}\)).

</details>

#### Ejercicio 3 (Nivel 3 · Paletizado con `CTU` + `TON` y reset automático)
Una empacadora agrupa **12 botellas** por caja usando un sensor `PE_Botella` (`I0.0`) con antirrebote de \(30\,\text{ms}\). Al llegar a 12 botellas, se detiene la banda `Banda_Run` (`Q0.0`), se activa un empujador `Empujador` (`Q0.1`) durante \(1{,}5\,\text{s}\), y al terminar ese tiempo se resetea el contador y arranca de nuevo la banda. Escribe la lógica en ST verificable.

<details>
<summary>Ver solución paso a paso</summary>

```iecst
(* 1. Antirrebote del sensor *)
T_Debounce(IN := I0_0, PT := T#30ms);

(* 2. Conteo de botellas *)
CTU_Botellas(
    CU    := T_Debounce.Q,
    RESET := T_Empuje.Q,
    PV    := 12
);

(* 3. Temporizador del empujador al completar 12 *)
T_Empuje(IN := CTU_Botellas.Q, PT := T#1500ms);

(* 4. Salidas *)
Q0_1 := CTU_Botellas.Q AND NOT T_Empuje.Q; (* Empujador activo 1.5 s *)
Q0_0 := Marcha_Auto AND NOT CTU_Botellas.Q; (* Banda corre mientras CV < 12 *)
```
- Al contar la botella 12, `CTU_Botellas.Q` pasa a `1`, detiene `Q0_0` y activa `Q0_1` y `T_Empuje`. Pasados \(1{,}5\,\text{s}\), `T_Empuje.Q` resetea `CTU_Botellas` (`CV := 0`, `Q := 0`) en el mismo ciclo, reanudando la banda automáticamente.

</details>

---

### Resumen de bloques IEC 61131-3
| Bloque | Comportamiento de `Q` | Reset de `ET` / `CV` |
|---|---|---|
| `TON` | `1` cuando `IN=1` durante `PT` | Inmediato al pasar `IN` a `0` |
| `TOF` | `1` con `IN=1` y hasta `PT` tras `IN=0` | Cuando `IN` vuelve a `1` |
| `TP` | Pulso fijo `PT` en flanco \(0\to 1\) | Al terminar `PT` |
| `CTU` | `1` cuando `CV >= PV` | Cuando `RESET = 1` |
| `CTD` | `1` cuando `CV <= 0` | `CV := PV` cuando `LOAD = 1` |

---

### Bibliografía
1. Bolton, W. (2015). *Programmable Logic Controllers* (6th ed.). Newnes. Cap. 7 y 8.
2. IEC 61131-3: *Standard Timer and Counter Function Blocks*.

#### Puente al siguiente módulo
Cuando una máquina tiene 10 o más pasos con ramas paralelas y alternativas, encadenar temporizadores y marcas en Ladder se vuelve difícil de mantener. En el [Módulo 4](/curso/automatizacion-industrial/4) aprenderás **GRAFCET / SFC**, el estándar gráfico para diseñar secuencias industriales sin errores.
