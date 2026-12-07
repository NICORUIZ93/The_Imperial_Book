# Módulo 7: Verilog HDL: Modelado Combinacional

**Objetivo:** Módulos, puertos (`input`/`output`), asignación continua `assign` y bloque `always @(*)` sin latches accidentales.

#### Problema de apertura
Escribe un multiplexor 2:1 combinacional en Verilog sin generar latches.

#### Marco teórico y modelo mental
En Verilog describimos **hardware concurrente**: todas las sentencias `assign` ocurren en paralelo físico. Un `if`/`case` incompleto dentro de un bloque combinacional sintetiza un **latch no deseado**.

**Ficha conceptual (las 5 preguntas clave para Verilog HDL: Modelado Combinacional):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de lógica combinacional, secuencial y descripción de hardware (HDL/FPGA) centrada en **Verilog HDL: Modelado Combinacional**. |
| **Para qué sirve** | Para construir circuitos digitales síncronos verificables en silicio/FPGA dentro del flujo de Verilog HDL: Modelado Combinacional. |
| **De dónde sale** | Surge del álgebra de Boole y máquinas de estados finitos (FSM). |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Verilog HDL: Modelado Combinacional** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: valida tabla de verdad, simulación y tiempos setup/hold. |


### Tema 1: Verilog HDL: Modelado Combinacional · Integración · 2,5 h

En Verilog describimos **hardware concurrente**: todas las sentencias `assign` ocurren en paralelo físico. Un `if`/`case` incompleto dentro de un bloque combinacional sintetiza un **latch no deseado**.

#### Procedimiento y ejemplo resuelto paso a paso

```verilog
module mux2(input logic a, b, sel, output logic y);
  assign y = sel ? b : a;
endmodule
```

#### Práctica guiada (predice antes de desplegar)
¿Qué ocurre si olvidas la rama `else` dentro de un `always @(*)` combinacional?

<details>
<summary>Comprobar predicción</summary>

La herramienta sintetiza un latch para recordar el valor previo.

</details>

#### Detecta el error
Un estudiante usa asignación no bloqueante (`<=`) dentro de lógica combinacional.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Integración)
Resuelve el caso planteado en *Práctica guiada* para **Verilog HDL: Modelado Combinacional**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un bloque combinacional `always @(*)` (o `always_comb`) con una sentencia `if (cond)` sin rama `else`. **TE PIDEN:** Explicar qué hardware sintetiza la herramienta y por qué ocurre.
- **Regla aplicada y por qué:** En hardware combinacional la salida debe estar definida para **todas** las combinaciones de entrada. Si una señal no se asigna en alguna rama de un `if` o `case`, la herramienta deduce que debe **retener su valor anterior** cuando esa condición no se cumple.
- **Desarrollo paso a paso:** Al faltar el `else`, el sintetizador infiere un **latch transparente** (memoria no deseada) para conservar el valor previo de la señal de salida.
- **Comprobación:** Asigna un valor por defecto al inicio del bloque (o añade la rama `else` / `default`) y verifica que el reporte de síntesis indique `0 latches` inferidos.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico **Verilog HDL: Modelado Combinacional** sin confundir ejecución secuencial con hardware paralelo? — Si fallas, relee *Marco teórico*.
2. **Criterio 2:** ¿Reproduje el ejemplo sin errores de sintaxis/timing? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Detecté el error típico? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Verilog HDL: Modelado Combinacional** dominado, continúas hacia sistemas embebidos y hardware programable.
