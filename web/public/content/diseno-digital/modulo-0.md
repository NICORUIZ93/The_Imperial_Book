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
| **Qué es** | Aplicación de lógica combinacional, secuencial y descripción de hardware (HDL/FPGA) centrada en **Orientación y Puerta de Entrada**. |
| **Para qué sirve** | Para construir circuitos digitales síncronos verificables en silicio/FPGA dentro del flujo de Orientación y Puerta de Entrada. |
| **De dónde sale** | Surge del álgebra de Boole y máquinas de estados finitos (FSM). |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Orientación y Puerta de Entrada** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: valida tabla de verdad, simulación y tiempos setup/hold. |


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

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Orientación y Puerta de Entrada** justificando cada paso. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Se plantean las ecuaciones físicas o matemáticas propias de diseno digital a partir de los datos dados, despejando la incógnita paso a paso en unidades consistentes.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** \(2^3 = 8\) estados (`000` a `111`).
- **Comprobación:** Sustituye el valor obtenido en la ecuación original y verifica coherencia de unidades y signo.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un estudiante asume que la salida de un flip-flop cambia sin pulso de reloj.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un estudiante asume que la salida de un flip-flop cambia sin pulso de reloj. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En diseño digital, la lógica combinacional minimiza compuertas mediante leyes booleanas y mapas de Karnaugh; la lógica secuencial sincroniza transiciones de estado con flancos de reloj respetando los tiempos de establecimiento (\(t_{\text{setup}}\)) y retención (\(t_{\text{hold}}\)).
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Orientación y Puerta de Entrada** y aplica la regla correcta.
- **Comprobación:** Comprueba las filas clave de la tabla de verdad / mapa K y verifica que no queden latches no deseados ni violaciones de timing.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Orientación y Puerta de Entrada** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Orientación y Puerta de Entrada** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
