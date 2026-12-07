# Módulo 0: Orientación y Puerta de Entrada

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `matematicas-base` y `matematicas-discretas`.
> - **Resultado verificable:** Simplificar circuitos lógicos con Boole/Karnaugh y diseñar máquinas de estados finitos (FSM) síncronas.
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre física de semiconductores (`circuitos-electronica` M19–M22).

**Objetivo:** Módulo 0 de orientación y test diagnóstico de 10 preguntas.

### Instalación del entorno desde cero (Windows, macOS y Linux)
- **Windows / macOS / Linux:** papel/cuaderno y simulador lógico web (CircuitVerse o Logisim).

#### Problema de apertura
¿Qué diferencia física hay entre un sumador lógico y un contador binario?

#### Marco teórico y modelo mental
Toda CPU, microcontrolador y FPGA se construye apilando millones de interruptores simples en dos bloques: lógica **combinacional** (sin memoria) y **secuencial** (con reloj y memoria).

**Ficha conceptual (las 5 preguntas clave para Orientación y Puerta de Entrada):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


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

- **Mapa de la pregunta:** Resuelve el caso de *Práctica guiada* sobre **Orientación y Puerta de Entrada** justificando cada paso.
- **Regla aplicada y por qué:** Álgebra de Boole, Mapa de Karnaugh, Verilog concurrente/secuencial o timing.
- **Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** \(2^3 = 8\) estados (`000` a `111`).
- **Comprobación:** Prueba las combinaciones de la tabla de verdad y verifica ausencia de latches.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un estudiante asume que la salida de un flip-flop cambia sin pulso de reloj.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Identifica la falla lógica o técnica y corrígela: Un estudiante asume que la salida de un flip-flop cambia sin pulso de reloj.
- **Regla aplicada y por qué:** Álgebra de Boole, Mapa de Karnaugh, Verilog concurrente/secuencial o timing.
- **Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Orientación y Puerta de Entrada** y aplica la regla correcta.
- **Comprobación:** Prueba las combinaciones de la tabla de verdad y verifica ausencia de latches.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Orientación y Puerta de Entrada** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Orientación y Puerta de Entrada** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
