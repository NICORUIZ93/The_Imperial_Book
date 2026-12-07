# Módulo 0: Orientación y Puerta de Entrada

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `matematicas-base` (proporciones, potencias, exponenciales y sumatorias).
> - **Resultado verificable:** Calcular probabilidades condicionales (Bayes), modelar eventos con Binomial/Poisson/Normal, interpretar percentiles p95/p99 y ejecutar pruebas de hipótesis.
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre teoría de la medida avanzada ni aprendizaje automático profundo; prepara directamente `observabilidad` (SLIs/SLOs) y ciencia de datos.

**Objetivo:** Alcance del curso, conexión con Observabilidad/SLOs y test diagnóstico de 10 preguntas.

#### Problema de apertura
¿Por qué un promedio de latencia de 40 ms puede ocultar que el 5 % de tus usuarios espera 6 segundos?

#### Marco teórico y modelo mental
La probabilidad cuantifica la incertidumbre antes de observar datos; la estadística infiere propiedades de una población a partir de muestras reales.

**Ficha conceptual (las 5 preguntas clave para Orientación y Puerta de Entrada):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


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

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Aplica directamente el concepto central de **Orientación y Puerta de Entrada** al caso planteado en la práctica guiada y comprueba tus cálculos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Aplica directamente el concepto central de **Orientación y Puerta de Entrada** al caso planteado en la práctica guiada y comprueba tus cálculos. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica los datos del problema y verifica las condiciones del método. **Paso 2:** Ejecuta la operación o transformación sin omitir signos. **Resultado:** \(99.9\%\) (tres nueves de disponibilidad).
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un estudiante suma porcentajes de fallo de dos meses como `0.5% + 0.5% = 1%` sin ponderar el total de peticiones.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un estudiante suma porcentajes de fallo de dos meses como `0.5% + 0.5% = 1%` sin ponderar el total de peticiones. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En electrónica de potencia los interruptores operan en conmutación (corte/saturación) para minimizar pérdidas. En régimen periódico estable, el voltaje promedio en el inductor durante un ciclo \(T_s\) es cero (balance volt-segundo) y la corriente promedio en el capacitor es cero (balance de carga).
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** El error proviene de omitir una hipótesis o regla estructural del tema. **Corrección:** Reaplica la definición formal de **Orientación y Puerta de Entrada** verificando dimensiones/tipos/condiciones antes de concluir.
- **Comprobación:** Verifica que el ciclo útil esté en \(D \in (0, 1)\), las pérdidas térmicas sean seguras y el rizado cumpla la cota.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Puedo explicar con mis palabras el porqué de **Orientación y Puerta de Entrada** sin leer fórmulas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Resolví el ejemplo paso a paso y el Ejercicio 1 sin consultar la solución hasta terminar? — Si fallas, repite el *Procedimiento paso a paso*.
3. **Criterio 3:** ¿Detecté y corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Orientación y Puerta de Entrada** consolidado, ya cuentas con el prerrequisito exacto para avanzar al siguiente módulo de la secuencia.
