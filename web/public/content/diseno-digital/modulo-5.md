# Módulo 5: Lógica secuencial: Flip-Flops D, Reloj y Máquinas de Estados (FSM)

**Objetivo:** Latches vs Flip-Flops disparados por flanco, registros, contadores y diagramas Moore vs Mealy.

#### Problema de apertura
Diseña la transición de un semáforo cíclico `Verde -> Amarillo -> Rojo -> Verde`.

#### Marco teórico y modelo mental
En una máquina síncrona, los Flip-Flops D capturan el próximo estado únicamente en el flanco de subida del reloj, evitando carreras combinacionales. En **Moore** la salida depende solo del estado; en **Mealy** también de la entrada.

**Ficha conceptual (las 5 preguntas clave para Lógica secuencial: Flip-Flops D, Reloj y Máquinas de Estados (FSM)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de lógica combinacional, secuencial y descripción de hardware (HDL/FPGA) centrada en **Lógica secuencial: Flip-Flops D, Reloj y Máquinas de Estados (FSM)**. |
| **Para qué sirve** | Para construir circuitos digitales síncronos verificables en silicio/FPGA dentro del flujo de Lógica secuencial: Flip-Flops D, Reloj y Máquinas de Estados (FSM). |
| **De dónde sale** | Surge del álgebra de Boole y máquinas de estados finitos (FSM). |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Lógica secuencial: Flip-Flops D, Reloj y Máquinas de Estados (FSM)** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: valida tabla de verdad, simulación y tiempos setup/hold. |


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

- **Mapa de la pregunta:** **TE DAN:** Una máquina de estados finitos (FSM) con \(N = 6\) estados distintos. **TE PIDEN:** Calcular el número mínimo \(m\) de flip-flops D necesarios para codificarlos en binario.
- **Regla aplicada y por qué (teoría):** Con \(m\) flip-flops (1 bit por flip-flop) se pueden codificar hasta \(2^m\) estados binarios distintos; por tanto, se debe cumplir \(2^m \ge N\), es decir, \(m = \lceil \log_2 N \rceil\).
- **Paso 1 · Planteamiento y cálculo:** Probamos potencias de 2: con \(m = 2\), \(2^2 = 4 < 6\) (insuficiente); con \(m = 3\), \(2^3 = 8 \ge 6\). Se necesitan como mínimo **3 flip-flops** (quedan 2 códigos sin usar: `110` y `111`).
- **Comprobación:** Verifica que `000`, `001`, `010`, `011`, `100`, `101` cubren los 6 estados con códigos únicos de 3 bits ✓.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un diseño realimenta una salida combinacional directamente a la entrada sin flip-flop de sincronización, creando oscilaciones.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un circuito donde una salida combinacional se realimenta directamente hacia su propia entrada sin pasar por un flip-flop. **TE PIDEN:** Identificar el problema físico y corregirlo.
- **Regla aplicada y por qué (teoría):** Un lazo combinacional sin registro rompe la disciplina síncrona: si la inversión es impar o hay retardos desiguales, el nodo oscila indefinidamente o entra en metaestabilidad/latches impredecibles.
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** La realimentación combinacional directa crea un lazo asíncrono inestable (oscilador en anillo o condición de carrera). **Corrección:** Intercala un **Flip-Flop D disparado por flanco de reloj** (`posedge clk`) en el lazo de realimentación para muestrear el próximo estado de forma síncrona.
- **Comprobación:** Verifica en el esquema/RTL que todo camino cerrado contenga al menos un elemento de memoria síncrono (Flip-Flop) y cumpla \(T_{\text{clk}} \ge t_{cq} + t_{\text{comb}} + t_{su}\).

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Lógica secuencial: Flip-Flops D, Reloj y Máquinas de Estados (FSM)** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Lógica secuencial: Flip-Flops D, Reloj y Máquinas de Estados (FSM)** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
