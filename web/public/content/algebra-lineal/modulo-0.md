# Módulo 0: Orientación y Puerta de Entrada

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `matematicas-base` (sistemas 2×2, despeje y aritmética de reales/complejos).
> - **Resultado verificable:** Resolver sistemas \(Ax=b\), calcular determinantes/inversas, evaluar independencia lineal y diagonalizar matrices mediante autovalores y autovectores.
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre cálculo diferencial/integral (`calculo`) ni control en espacio de estados (`control-1`), aunque los desbloquea directamente.

**Objetivo:** Módulo 0 de orientación, mapa de dependencias y test diagnóstico de entrada (10 preguntas).

#### Problema de apertura
¿Cómo sabes si estás listo para iniciar Álgebra Lineal sin bloquearte en sistemas de ecuaciones?

#### Marco teórico y modelo mental
Aquí conoces el alcance del curso, sus prerrequisitos y resuelves el diagnóstico de 10 preguntas antes de iniciar el contenido formal en el Módulo 1.

**Ficha conceptual (las 5 preguntas clave para Orientación y Puerta de Entrada):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


### Instalación del entorno desde cero (Windows, macOS y Linux)
- **Windows:** instala Python 3 y ejecuta `pip install numpy` o usa calculadora científica.
- **macOS:** en Terminal `brew install python` y `pip3 install numpy`.
- **Linux:** `sudo apt install python3 python3-numpy`.

### Tema 1: Orientación y Puerta de Entrada · Fundamentos · 0,5 h

Aquí conoces el alcance del curso, sus prerrequisitos y resuelves el diagnóstico de 10 preguntas antes de iniciar el contenido formal en el Módulo 1.

#### Procedimiento y ejemplo resuelto paso a paso

Resuelve el test diagnóstico de 10 preguntas sobre sistemas 2×2, pendientes y complejos antes de avanzar al Módulo 1.

**Respuestas del diagnóstico:** 1) `2x+y=5, x-y=1` -> `x=2, y=1`; 2) pendiente de `y=3x-2` -> `3`; 3) `(-2)^3 = -8`; 4) `√25 = 5`; 5) `j^2 = -1`; 6) `(1+j)(1-j)=2`; 7) `3(x-4)=0 -> x=4`; 8) distancia entre `(0,0)` y `(3,4)` -> `5`; 9) `1/2 + 1/4 = 3/4`; 10) sistema paralelo sin solución: rectas con igual pendiente y distinta ordenada.

#### Práctica guiada (predice antes de desplegar)
Calcula la intersección de `x + 2y = 4` y `2x + 4y = 8` e indica cuántas soluciones tiene.

<details>
<summary>Comprobar predicción</summary>

Tiene infinitas soluciones porque la segunda ecuación es el doble de la primera (rectas coincidentes).

</details>

#### Detecta el error
Un estudiante afirma que dos rectas con la misma pendiente siempre tienen una solución única. Corrige el error.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Aplica directamente el concepto central de **Orientación y Puerta de Entrada** al caso planteado en la práctica guiada y comprueba tus cálculos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Aplica directamente el concepto central de **Orientación y Puerta de Entrada** al caso planteado en la práctica guiada y comprueba tus cálculos. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica los datos del problema y verifica las condiciones del método. **Paso 2:** Ejecuta la operación o transformación sin omitir signos. **Resultado:** Tiene infinitas soluciones porque la segunda ecuación es el doble de la primera (rectas coincidentes).
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un estudiante afirma que dos rectas con la misma pendiente siempre tienen una solución única. Corrige el error.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un estudiante afirma que dos rectas con la misma pendiente siempre tienen una solución única. Corrige el error. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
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
