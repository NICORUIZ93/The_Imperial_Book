# Módulo 5: Lógica secuencial: Flip-Flops D, Reloj y Máquinas de Estados (FSM)

**Objetivo:** Latches vs Flip-Flops disparados por flanco, registros, contadores y diagramas Moore vs Mealy.

#### Problema de apertura
Diseña la transición de un semáforo cíclico `Verde -> Amarillo -> Rojo -> Verde`.

#### Marco teórico y modelo mental
En una máquina síncrona, los Flip-Flops D capturan el próximo estado únicamente en el flanco de subida del reloj, evitando carreras combinacionales. En **Moore** la salida depende solo del estado; en **Mealy** también de la entrada.

### Tema 1: Lógica secuencial: Flip-Flops D, Reloj y Máquinas de Estados (FSM) · Integración · 2,5 h

En una máquina síncrona, los Flip-Flops D capturan el próximo estado únicamente en el flanco de subida del reloj, evitando carreras combinacionales. En **Moore** la salida depende solo del estado; en **Mealy** también de la entrada.

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** 3 estados requieren 2 flip-flops (`00`, `01`, `10`). **Paso 2:** Define tabla de estado actual \(\to\) estado siguiente en cada flanco de reloj.

#### Práctica guiada (predice antes de desplegar)
¿Cuántos flip-flops necesitas como mínimo para codificar 6 estados?

<details>
<summary>Comprobar predicción</summary>

**3 flip-flops** (\(2^2=4 < 6 \le 2^3=8\)).

</details>

#### Detecta el error
Un diseño realimenta una salida combinacional directamente a la entrada sin flip-flop de sincronización, creando oscilaciones.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Lógica secuencial: Flip-Flops D, Reloj y Máquinas de Estados (FSM)** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** Con \(m\) flip-flops (1 bit por flip-flop) se pueden codificar hasta \(2^m\) estados binarios distintos; por tanto, se debe cumplir \(2^m \ge N\), es decir, \(m = \lceil \log_2 N \rceil\).
- **Paso 1 · Planteamiento y cálculo:** Probamos potencias de 2: con \(m = 2\), \(2^2 = 4 < 6\) (insuficiente); con \(m = 3\), \(2^3 = 8 \ge 6\). Se necesitan como mínimo **3 flip-flops** (quedan 2 códigos sin usar: `110` y `111`).
- **Comprobación:** Verifica que `000`, `001`, `010`, `011`, `100`, `101` cubren los 6 estados con códigos únicos de 3 bits ✓.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un diseño realimenta una salida combinacional directamente a la entrada sin flip-flop de sincronización, creando oscilaciones.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** Un lazo combinacional sin registro rompe la disciplina síncrona: si la inversión es impar o hay retardos desiguales, el nodo oscila indefinidamente o entra en metaestabilidad/latches impredecibles.
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** La realimentación combinacional directa crea un lazo asíncrono inestable (oscilador en anillo o condición de carrera). **Corrección:** Intercala un **Flip-Flop D disparado por flanco de reloj** (`posedge clk`) en el lazo de realimentación para muestrear el próximo estado de forma síncrona.
- **Comprobación:** Verifica en el esquema/RTL que todo camino cerrado contenga al menos un elemento de memoria síncrono (Flip-Flop) y cumpla \(T_{\text{clk}} \ge t_{cq} + t_{\text{comb}} + t_{su}\).

</details>

