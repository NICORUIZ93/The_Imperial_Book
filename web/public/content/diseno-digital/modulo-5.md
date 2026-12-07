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

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Lógica secuencial: Flip-Flops D, Reloj y Máquinas de Estados (FSM)** justificando cada paso. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La conversión electromecánica enlaza el circuito eléctrico del estator/rotor con el flujo magnético (Ley de Faraday) y el par mecánico. En máquinas de inducción, el deslizamiento \(s = (n_s - n)/n_s\) gobierna la frecuencia rotórica y el par desarrollado.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** **3 flip-flops** (\(2^2=4 < 6 \le 2^3=8\)).
- **Comprobación:** Comprueba que el deslizamiento esté en \(s \in (0, 1)\) como motor, la relación de transformación y eficiencia \(\eta \le 100\%\).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un diseño realimenta una salida combinacional directamente a la entrada sin flip-flop de sincronización, creando oscilaciones.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un diseño realimenta una salida combinacional directamente a la entrada sin flip-flop de sincronización, creando oscilaciones. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La conversión electromecánica enlaza el circuito eléctrico del estator/rotor con el flujo magnético (Ley de Faraday) y el par mecánico. En máquinas de inducción, el deslizamiento \(s = (n_s - n)/n_s\) gobierna la frecuencia rotórica y el par desarrollado.
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Lógica secuencial: Flip-Flops D, Reloj y Máquinas de Estados (FSM)** y aplica la regla correcta.
- **Comprobación:** Comprueba que el deslizamiento esté en \(s \in (0, 1)\) como motor, la relación de transformación y eficiencia \(\eta \le 100\%\).

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Lógica secuencial: Flip-Flops D, Reloj y Máquinas de Estados (FSM)** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Lógica secuencial: Flip-Flops D, Reloj y Máquinas de Estados (FSM)** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
