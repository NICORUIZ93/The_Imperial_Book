# Módulo 0: Orientación y Puerta de Entrada

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre teoría de la medida avanzada ni aprendizaje automático profundo; prepara directamente `observabilidad` (SLIs/SLOs) y ciencia de datos.

**Objetivo:** Alcance del curso, conexión con Observabilidad/SLOs y test diagnóstico de 10 preguntas.

#### Problema de apertura
¿Por qué un promedio de latencia de 40 ms puede ocultar que el 5 % de tus usuarios espera 6 segundos?

#### Marco teórico y modelo mental
La probabilidad cuantifica la incertidumbre antes de observar datos; la estadística infiere propiedades de una población a partir de muestras reales.

### Instalación del entorno desde cero (Windows, macOS y Linux)
- **Windows:** instala Python 3 y `pip install scipy matplotlib` (o usa calculadora científica).
- **macOS:** `brew install python` y `pip3 install scipy matplotlib`.
- **Linux:** `sudo apt install python3 python3-scipy python3-matplotlib`.

### Tema 1: Orientación y Puerta de Entrada · Fundamentos · 0,5 h

La probabilidad cuantifica la incertidumbre antes de observar datos; la estadística infiere propiedades de una población a partir de muestras reales.

#### Procedimiento y ejemplo resuelto paso a paso

Completa el diagnóstico inicial de 10 preguntas sobre porcentajes, fracciones y áreas antes de pasar al Módulo 1.

#### Puerta de entrada (Orientación y Diagnóstico de 10 preguntas)
1) `0.25` en fracción; 2) `3/4` en porcentaje; 3) `0.2 \times 0.5`; 4) suma de probabilidades de todos los eventos posibles; 5) promedio de `2, 4, 6`; 6) mediana de `1, 2, 100`; 7) área de rectángulo base `2` altura `0.5`; 8) `e^0`; 9) `5! / 3!`; 10) si un evento ocurre el 1 % de las veces en 1000 peticiones, ¿cuántas esperas?

<details>
<summary>Ver respuestas del diagnóstico inicial</summary>

1) `1/4`, 2) `75%`, 3) `0.10`, 4) `1`, 5) `4`, 6) `2`, 7) `1`, 8) `1`, 9) `20`, 10) `10`.

</details>

#### Práctica guiada (predice antes de desplegar)
Predice: si un servidor falla 1 de cada 1000 veces, ¿cuál es su disponibilidad porcentual?

<details>
<summary>Comprobar predicción</summary>

\(99.9\%\) (tres nueves de disponibilidad).

</details>

#### Detecta el error
Un estudiante suma porcentajes de fallo de dos meses como `0.5% + 0.5% = 1%` sin ponderar el total de peticiones.

