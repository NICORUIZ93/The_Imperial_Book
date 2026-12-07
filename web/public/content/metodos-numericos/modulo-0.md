# Módulo 0: Orientación, Punto Flotante y Diagnóstico

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre demostraciones de análisis funcional puro; aplica directamente a simulación en ingeniería.

**Objetivo:** Módulo 0 de orientación, aritmética IEEE-754 y test diagnóstico de 10 preguntas.

### Instalación del entorno desde cero (Windows, macOS y Linux)
- **Windows / macOS / Linux:** Python 3 con `numpy` y `matplotlib`.

#### Problema de apertura
¿Por qué `0.1 + 0.2 == 0.3` da `False` en punto flotante binario?

#### Marco teórico y modelo mental
En ingeniería real casi ninguna ecuación no lineal o EDO tiene solución cerrada en papel: la computadora aproxima el resultado controlando el error de truncamiento y redondeo.

### Tema 1: Orientación, Punto Flotante y Diagnóstico · Fundamentos · 0,5 h

En ingeniería real casi ninguna ecuación no lineal o EDO tiene solución cerrada en papel: la computadora aproxima el resultado controlando el error de truncamiento y redondeo.

#### Procedimiento y ejemplo resuelto paso a paso

Completa el diagnóstico inicial sobre derivadas, Python básico y tolerancias numéricas.

#### Práctica guiada (predice antes de desplegar)
¿Cómo comparas correctamente dos flotantes en pruebas numéricas?

<details>
<summary>Comprobar predicción</summary>

Comprobando `abs(a - b) < 1e-9` (tolerancia), nunca con `==`.

</details>

#### Detecta el error
Un estudiante usa `==` para verificar convergencia de un algoritmo iterativo.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Orientación, Punto Flotante y Diagnóstico** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Paso 1 · Planteamiento y cálculo:** **Resultado:** Comprobando `abs(a - b) < 1e-9` (tolerancia), nunca con `==`.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un estudiante usa `==` para verificar convergencia de un algoritmo iterativo.

