# Módulo 9: Síntesis, Análisis de Timing (Setup/Hold) y Testbench

**Objetivo:** Restricciones de reloj, tiempos de establecimiento (*setup*) y retención (*hold*), metaestabilidad y simulación.

#### Problema de apertura
Si \(t_{cq}=2\,\text{ns}\), ruta combinacional \(t_{\text{comb}}=6\,\text{ns}\) y \(t_{su}=1\,\text{ns}\), ¿cuál es la frecuencia máxima \(f_{\max}\)?

#### Marco teórico y modelo mental
Para que un flip-flop capture datos sin metaestabilidad, la señal debe permanecer estable antes del flanco (**setup time** \(t_{su}\)) y después del flanco (**hold time** \(t_h\)). El periodo mínimo de reloj satisface \(T_{\text{clk}} \ge t_{cq} + t_{\text{comb}} + t_{su}\).

**Ficha conceptual (las 5 preguntas clave para Síntesis, Análisis de Timing (Setup/Hold) y Testbench):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de lógica combinacional, secuencial y descripción de hardware (HDL/FPGA) centrada en **Síntesis, Análisis de Timing (Setup/Hold) y Testbench**. |
| **Para qué sirve** | Para construir circuitos digitales síncronos verificables en silicio/FPGA dentro del flujo de Síntesis, Análisis de Timing (Setup/Hold) y Testbench. |
| **De dónde sale** | Surge del álgebra de Boole y máquinas de estados finitos (FSM). |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Síntesis, Análisis de Timing (Setup/Hold) y Testbench** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: valida tabla de verdad, simulación y tiempos setup/hold. |


### Tema 1: Síntesis, Análisis de Timing (Setup/Hold) y Testbench · Experto · 2,5 h

Para que un flip-flop capture datos sin metaestabilidad, la señal debe permanecer estable antes del flanco (**setup time** \(t_{su}\)) y después del flanco (**hold time** \(t_h\)). El periodo mínimo de reloj satisface \(T_{\text{clk}} \ge t_{cq} + t_{\text{comb}} + t_{su}\).

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** \(T_{\min} = 2 + 6 + 1 = 9\,\text{ns}\). **Paso 2:** \(f_{\max} = 1 / 9\,\text{ns} \approx \mathbf{111.1\,\text{MHz}}\).

#### Práctica guiada (predice antes de desplegar)
¿Qué hace un *testbench* en Verilog/SystemVerilog?

<details>
<summary>Comprobar predicción</summary>

Genera estímulos (`clk`, `rst`, entradas) y verifica salidas en simulación antes de programar la FPGA real.

</details>

#### Detecta el error
Un ingeniero ignora violaciones de *setup time* en síntesis y el circuito falla aleatoriamente al calentarse el chip.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Integración)
Resuelve el caso planteado en *Práctica guiada* para **Síntesis, Análisis de Timing (Setup/Hold) y Testbench**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un diseño RTL en Verilog/SystemVerilog listo para simular antes de sintetizarlo en FPGA. **TE PIDEN:** Explicar la función exacta de un *testbench*.
- **Regla aplicada y por qué:** Un *testbench* es un módulo no sintetizable que instancia el diseño bajo prueba (DUT), genera señales de estímulo (`clk`, `rst`, vectores de entrada) y compara las salidas obtenidas frente a un modelo de referencia (*self-checking*).
- **Desarrollo paso a paso:** El *testbench* genera el reloj periódico, aplica el reset inicial, recorre los casos normales y de esquina en simulación temporal y reporta discrepancias (`$display` / `assert`) antes de programar la FPGA real.
- **Comprobación:** Verifica en el visor de ondas (GTKWave/ModelSim) que todas las transiciones ocurran en el flanco esperado de `clk` y sin señales indeterminadas (`X` o `Z`).

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico **Síntesis, Análisis de Timing (Setup/Hold) y Testbench** sin confundir ejecución secuencial con hardware paralelo? — Si fallas, relee *Marco teórico*.
2. **Criterio 2:** ¿Reproduje el ejemplo sin errores de sintaxis/timing? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Detecté el error típico? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Síntesis, Análisis de Timing (Setup/Hold) y Testbench** dominado, continúas hacia sistemas embebidos y hardware programable.
