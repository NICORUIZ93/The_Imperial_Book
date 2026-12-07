# Módulo 0: Orientación y Puerta de Entrada

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre demostraciones formales de lógica discreta (`matematicas-discretas`), aunque las aplica.

**Objetivo:** Módulo 0 de orientación y test diagnóstico de 10 preguntas.

### Instalación del entorno desde cero (Windows, macOS y Linux)
- **Windows / macOS / Linux:** Python 3, Node.js o Java para implementar y medir tiempos.

#### Problema de apertura
Tienes que buscar si un ID existe entre 1 millón de usuarios 1000 veces por segundo. ¿Lista o Hash Set?

### Tema 1: Orientación y Puerta de Entrada · Fundamentos · 0,5 h

Escribir código que funcione con 10 registros es fácil; que siga respondiendo en milisegundos con 10 millones depende de tu elección de estructura de datos y algoritmo.

#### Procedimiento y ejemplo resuelto paso a paso

Completa el diagnóstico inicial sobre bucles, recursión básica y referencias en memoria antes del Módulo 1.

#### Práctica guiada (predice antes de desplegar)
¿Cuántas comparaciones máximas necesita la búsqueda binaria en 1024 elementos ordenados?

<details>
<summary>Comprobar predicción</summary>

Solo \(\log_2(1024) = 10\) comparaciones.

</details>

#### Detecta el error
Un desarrollador anida dos bucles sobre 100 000 elementos (\(10^{10}\) operaciones) esperando que tarde milisegundos.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un desarrollador anida dos bucles sobre 100 000 elementos (\(10^{10}\) operaciones) esperando que tarde milisegundos.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** Se descompone el problema de estructuras datos separando interfaz/entrada, lógica central y validación explícita de casos borde antes de producir la salida.

</details>

