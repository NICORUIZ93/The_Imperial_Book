# Módulo 6: Arquitectura de FPGAs: LUTs, Flip-Flops y BRAM

**Objetivo:** Estructura interna de una FPGA (CLBs, LUTs de 4/6 entradas, bloques DSP/BRAM) frente a microcontroladores.

#### Problema de apertura
¿Por qué una FPGA procesa 100 canales de PWM o vídeo en paralelo en 1 ciclo de reloj mientras una MCU los atiende por turnos?

#### Marco teórico y modelo mental
Un microcontrolador ejecuta instrucciones secuencialmente sobre una CPU fija; una **FPGA** configura hardware paralelo real conectando tablas de verdad programables (LUTs) y flip-flops mediante matrices de ruteo.

**Ficha conceptual (las 5 preguntas clave para Arquitectura de FPGAs: LUTs, Flip-Flops y BRAM):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de lógica combinacional, secuencial y descripción de hardware (HDL/FPGA) centrada en **Arquitectura de FPGAs: LUTs, Flip-Flops y BRAM**. |
| **Para qué sirve** | Para construir circuitos digitales síncronos verificables en silicio/FPGA dentro del flujo de Arquitectura de FPGAs: LUTs, Flip-Flops y BRAM. |
| **De dónde sale** | Surge del álgebra de Boole y máquinas de estados finitos (FSM). |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Arquitectura de FPGAs: LUTs, Flip-Flops y BRAM** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: valida tabla de verdad, simulación y tiempos setup/hold. |


### Tema 1: Arquitectura de FPGAs: LUTs, Flip-Flops y BRAM · Integración · 2 h

Un microcontrolador ejecuta instrucciones secuencialmente sobre una CPU fija; una **FPGA** configura hardware paralelo real conectando tablas de verdad programables (LUTs) y flip-flops mediante matrices de ruteo.

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Cada LUT implementa cualquier función booleana de \(k\) bits. **Paso 2:** Al replicar módulos en el silicio, todos ejecutan en el mismo flanco de reloj.

#### Práctica guiada (predice antes de desplegar)
¿Una LUT de 4 entradas equivale a cuántas filas de tabla de verdad en memoria?

<details>
<summary>Comprobar predicción</summary>

\(2^4 = 16\) bits configurables.

</details>

#### Detecta el error
Un alumno piensa que el código Verilog se «ejecuta» línea por línea como un programa en C.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Integración)
Resuelve el caso planteado en *Práctica guiada* para **Arquitectura de FPGAs: LUTs, Flip-Flops y BRAM**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Una *Look-Up Table* (LUT) de \(k = 4\) entradas dentro de un CLB de FPGA. **TE PIDEN:** Determinar cuántos bits de memoria de configuración (filas de tabla de verdad) requiere.
- **Regla aplicada y por qué:** Una LUT de \(k\) entradas implementa cualquier función booleana de \(k\) variables almacenando la columna de salida completa de su tabla de verdad en una pequeña memoria SRAM de \(2^k\) bits.
- **Desarrollo paso a paso:** Para \(k = 4\) entradas existen \(2^4 = \mathbf{16}\) combinaciones de entrada, por lo que la LUT almacena **16 bits** configurables.
- **Comprobación:** Una LUT de 4 entradas puede implementar \(2^{16} = 65\,536\) funciones booleanas distintas de 4 variables, usando las 4 entradas como selector de un MUX 16:1 sobre esos 16 bits.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico **Arquitectura de FPGAs: LUTs, Flip-Flops y BRAM** sin confundir ejecución secuencial con hardware paralelo? — Si fallas, relee *Marco teórico*.
2. **Criterio 2:** ¿Reproduje el ejemplo sin errores de sintaxis/timing? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Detecté el error típico? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Arquitectura de FPGAs: LUTs, Flip-Flops y BRAM** dominado, continúas hacia sistemas embebidos y hardware programable.
