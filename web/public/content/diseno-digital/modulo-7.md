# Módulo 7: Verilog HDL: Modelado Combinacional

**Objetivo:** Módulos, puertos (`input`/`output`), asignación continua `assign` y bloque `always @(*)` sin latches accidentales.

#### Problema de apertura
Escribe un multiplexor 2:1 combinacional en Verilog sin generar latches.

#### Marco teórico y modelo mental
En Verilog describimos **hardware concurrente**: todas las sentencias `assign` ocurren en paralelo físico. Un `if`/`case` incompleto dentro de un bloque combinacional sintetiza un **latch no deseado**.

**Ficha conceptual (las 5 preguntas clave para Verilog HDL: Modelado Combinacional):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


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

- **Regla aplicada y por qué:** Principio físico o teorema del módulo respetando unidades del SI.
- **Desarrollo paso a paso:** La herramienta sintetiza un latch para recordar el valor previo.
- **Comprobación:** Comprueba signos, unidades y orden de magnitud del resultado.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico **Verilog HDL: Modelado Combinacional** sin confundir ejecución secuencial con hardware paralelo? — Si fallas, relee *Marco teórico*.
2. **Criterio 2:** ¿Reproduje el ejemplo sin errores de sintaxis/timing? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Detecté el error típico? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Verilog HDL: Modelado Combinacional** dominado, continúas hacia sistemas embebidos y hardware programable.
