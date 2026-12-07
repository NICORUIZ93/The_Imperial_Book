# Módulo 0: Orientación y Puerta de Entrada

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `python` y `probabilidad-estadistica`.
> - **Resultado verificable:** Ingerir CSV/JSON reales, limpiar nulos y duplicados, agrupar métricas clave y generar gráficos legibles sin sesgos.
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre entrenamiento de redes neuronales ni Big Data distribuido en Spark.

**Objetivo:** Módulo 0 de orientación y test diagnóstico de 10 preguntas.

### Instalación del entorno desde cero (Windows, macOS y Linux)
- **Windows / macOS / Linux:** Python 3 con `pandas` y `matplotlib` dentro de `.venv`.

#### Problema de apertura
Un CSV reporta ventas totales negativas o fechas en el año 2099. ¿Qué haces antes de promediar?

#### Marco teórico y modelo mental
El 80 % del trabajo real en datos no es aplicar fórmulas complejas, sino detectar valores faltantes, fechas mal formateadas, unidades mezcladas y duplicados silenciosos.

**Ficha conceptual (las 5 preguntas clave para Orientación y Puerta de Entrada):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Orientación y Puerta de Entrada** dentro de `analisis-datos`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Orientación y Puerta de Entrada** en proyectos de analisis datos. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `analisis-datos`. |
| **Por qué se aplica aquí** | Porque dominar **Orientación y Puerta de Entrada** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Orientación y Puerta de Entrada**. |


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

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Orientación y Puerta de Entrada** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Orientación y Puerta de Entrada** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Se descompone el problema de analisis datos separando interfaz/entrada, lógica central y validación explícita de casos borde antes de producir la salida.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Porque ordena los datos y toma el centro sin dejarse arrastrar por un extremo gigante.
- **Comprobación:** Ejecuta la solución sobre el caso nominal y al menos un caso borde verificando la salida y ausencia de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un analista grafica un promedio mensual incluyendo filas duplicadas de prueba.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un analista grafica un promedio mensual incluyendo filas duplicadas de prueba. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Se descompone el problema de analisis datos separando interfaz/entrada, lógica central y validación explícita de casos borde antes de producir la salida.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Orientación y Puerta de Entrada** y aplica la regla correcta.
- **Comprobación:** Ejecuta la solución sobre el caso nominal y al menos un caso borde verificando la salida y ausencia de errores.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Orientación y Puerta de Entrada** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Orientación y Puerta de Entrada** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
