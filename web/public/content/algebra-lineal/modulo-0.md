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
| **Qué es** | Aplicación de espacios vectoriales, matrices y transformaciones lineales centrada en **Orientación y Puerta de Entrada**. |
| **Para qué sirve** | Para resolver sistemas de ecuaciones, descomponer datos y analizar estabilidad dentro del flujo de Orientación y Puerta de Entrada. |
| **De dónde sale** | Surge de la linealidad y conservación de combinaciones lineales. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Orientación y Puerta de Entrada** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: verifica dimensiones, rango y Ax = b. |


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
- **Regla aplicada y por qué (teoría):** En álgebra lineal, los sistemas \(Ax = b\), bases y transformaciones se resuelven mediante reducción gaussiana, determinantes o ecuación característica \(\det(A - \lambda I) = 0\) conservando la independencia lineal.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica los datos del problema y verifica las condiciones del método. **Paso 2:** Ejecuta la operación o transformación sin omitir signos. **Resultado:** Tiene infinitas soluciones porque la segunda ecuación es el doble de la primera (rectas coincidentes).
- **Comprobación:** Sustituye la solución en \(Ax = b\) o verifica \(A v = \lambda v\) e independencia lineal.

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
