# Módulo 0: Orientación y Puerta de Entrada

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre física de semiconductores (`circuitos-electronica` M19–M22).

**Objetivo:** Módulo 0 de orientación y test diagnóstico de 10 preguntas.

### Instalación del entorno desde cero (Windows, macOS y Linux)
- **Windows / macOS / Linux:** papel/cuaderno y simulador lógico web (CircuitVerse o Logisim).

#### Problema de apertura
¿Qué diferencia física hay entre un sumador lógico y un contador binario?

### Tema 1: Orientación y Puerta de Entrada · Fundamentos · 0,5 h

Toda CPU, microcontrolador y FPGA se construye apilando millones de interruptores simples en dos bloques: lógica **combinacional** (sin memoria) y **secuencial** (con reloj y memoria).

#### Procedimiento y ejemplo resuelto paso a paso

Completa el diagnóstico de 10 preguntas sobre potencias de 2 y lógica proposicional antes del Módulo 1.

#### Práctica guiada (predice antes de desplegar)
¿Cuántos estados distintos representan 3 bits?

<details>
<summary>Comprobar predicción</summary>

\(2^3 = 8\) estados (`000` a `111`).

</details>

#### Detecta el error
Un estudiante asume que la salida de un flip-flop cambia sin pulso de reloj.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Orientación y Puerta de Entrada** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En un sistema binario posicional de \(n\) bits, cada bit adopta 2 valores (`0` o `1`) de forma independiente, por lo que el número total de combinaciones posibles es \(2^n\).
- **Paso 1 · Planteamiento y cálculo:** Para \(n = 3\) bits: \(2^3 = \mathbf{8}\) estados distintos (`000`, `001`, `010`, `011`, `100`, `101`, `110`, `111`).
- **Comprobación:** Enumera las combinaciones desde `000` (0 en decimal) hasta `111` (7 en decimal): hay \(7 - 0 + 1 = 8\) estados válidos.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un estudiante asume que la salida de un flip-flop cambia sin pulso de reloj.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** A diferencia de la lógica combinacional (que responde de inmediato a las entradas), un **flip-flop síncrono** solo muestrea \(D\) y actualiza su salida \(Q\) en el **flanco activo del reloj** (`posedge clk`), manteniendo el estado estable el resto del periodo siempre que se respeten \(t_{\text{setup}}\) y \(t_{\text{hold}}\).
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** Se confundió un bloque secuencial síncrono (flip-flop disparado por flanco) con lógica combinacional o un latch transparente. **Corrección:** La salida \(Q\) permanece constante tras cambiar \(D\) hasta que llega el siguiente flanco de subida del reloj (`clk`).
- **Comprobación:** Verifica en un diagrama temporal que cualquier cambio en \(D\) entre dos flancos de reloj no altera \(Q\) sino hasta el flanco siguiente.

</details>

