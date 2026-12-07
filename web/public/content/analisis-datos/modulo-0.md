# Módulo 0: Orientación y Puerta de Entrada

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre entrenamiento de redes neuronales ni Big Data distribuido en Spark.

**Objetivo:** Módulo 0 de orientación y test diagnóstico de 10 preguntas.

### Instalación del entorno desde cero (Windows, macOS y Linux)
- **Windows / macOS / Linux:** Python 3 con `pandas` y `matplotlib` dentro de `.venv`.

#### Problema de apertura
Un CSV reporta ventas totales negativas o fechas en el año 2099. ¿Qué haces antes de promediar?

### Tema 1: Orientación y Puerta de Entrada · Fundamentos · 0,5 h

El 80 % del trabajo real en datos no es aplicar fórmulas complejas, sino detectar valores faltantes, fechas mal formateadas, unidades mezcladas y duplicados silenciosos.

#### Procedimiento y ejemplo resuelto paso a paso

Completa el diagnóstico de 10 preguntas sobre Python, diccionarios, media/mediana y CSV antes del Módulo 1.

#### Práctica guiada (predice antes de desplegar)
¿Por qué la mediana resiste mejor valores atípicos (*outliers*) que la media?

<details>
<summary>Comprobar predicción</summary>

Porque ordena los datos y toma el centro sin dejarse arrastrar por un extremo gigante.

</details>

#### Detecta el error
Un analista grafica un promedio mensual incluyendo filas duplicadas de prueba.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un analista grafica un promedio mensual incluyendo filas duplicadas de prueba.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** Se descompone el problema de analisis datos separando interfaz/entrada, lógica central y validación explícita de casos borde antes de producir la salida.

</details>

