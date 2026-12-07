# Módulo 8: Verilog HDL: Lógica Secuencial y Máquinas de Estados

**Objetivo:** Bloques `always @(posedge clk)` con asignación no bloqueante `<=`, reset síncrono/asíncrono y FSM en 2–3 bloques.

#### Problema de apertura
Describe un contador binario de 4 bits con reset síncrono en Verilog.

#### Marco teórico y modelo mental
En lógica secuencial síncrona se usa siempre `<=` (no bloqueante) para que todos los flip-flops actualicen su salida simultáneamente en el flanco de reloj.

**Ficha conceptual (las 5 preguntas clave para Verilog HDL: Lógica Secuencial y Máquinas de Estados):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de lógica combinacional, secuencial y descripción de hardware (HDL/FPGA) centrada en **Verilog HDL: Lógica Secuencial y Máquinas de Estados**. |
| **Para qué sirve** | Para construir circuitos digitales síncronos verificables en silicio/FPGA dentro del flujo de Verilog HDL: Lógica Secuencial y Máquinas de Estados. |
| **De dónde sale** | Surge del álgebra de Boole y máquinas de estados finitos (FSM). |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Verilog HDL: Lógica Secuencial y Máquinas de Estados** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: valida tabla de verdad, simulación y tiempos setup/hold. |


### Tema 1: Verilog HDL: Lógica Secuencial y Máquinas de Estados · Experto · 2,5 h

En lógica secuencial síncrona se usa siempre `<=` (no bloqueante) para que todos los flip-flops actualicen su salida simultáneamente en el flanco de reloj.

#### Procedimiento y ejemplo resuelto paso a paso

```verilog
always_ff @(posedge clk) begin
  if (rst) q <= 4'b0000;
  else q <= q + 1'b1;
end
```

#### Práctica guiada (predice antes de desplegar)
¿Por qué no debes usar `=` (bloqueante) para modelar registros encadenados en `posedge clk`?

<details>
<summary>Comprobar predicción</summary>

Porque genera condiciones de carrera entre simulación y hardware sintetizado.

</details>

#### Detecta el error
Un diseñador conecta la salida de un botón externo asíncrono directo al estado de la FSM sin sincronizador de 2 flip-flops.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Integración)
Resuelve el caso planteado en *Práctica guiada* para **Verilog HDL: Lógica Secuencial y Máquinas de Estados**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso planteado en *Práctica guiada* para **Verilog HDL: Lógica Secuencial y Máquinas de Estados**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Principio físico o teorema del módulo respetando unidades del SI.
- **Desarrollo paso a paso:** Porque genera condiciones de carrera entre simulación y hardware sintetizado.
- **Comprobación:** Comprueba signos, unidades y orden de magnitud del resultado.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico **Verilog HDL: Lógica Secuencial y Máquinas de Estados** sin confundir ejecución secuencial con hardware paralelo? — Si fallas, relee *Marco teórico*.
2. **Criterio 2:** ¿Reproduje el ejemplo sin errores de sintaxis/timing? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Detecté el error típico? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Verilog HDL: Lógica Secuencial y Máquinas de Estados** dominado, continúas hacia sistemas embebidos y hardware programable.
