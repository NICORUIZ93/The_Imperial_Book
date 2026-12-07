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

**Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** **3 flip-flops** (\(2^2=4 < 6 \le 2^3=8\)).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un diseño realimenta una salida combinacional directamente a la entrada sin flip-flop de sincronización, creando oscilaciones.

<details>
<summary>Ver solución paso a paso</summary>

**Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Lógica secuencial: Flip-Flops D, Reloj y Máquinas de Estados (FSM)** y aplica la regla correcta.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Lógica secuencial: Flip-Flops D, Reloj y Máquinas de Estados (FSM)** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Lógica secuencial: Flip-Flops D, Reloj y Máquinas de Estados (FSM)** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
