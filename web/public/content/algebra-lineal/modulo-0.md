# Módulo 0: Orientación y Puerta de Entrada

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre cálculo diferencial/integral (`calculo`) ni control en espacio de estados (`control-1`), aunque los desbloquea directamente.

**Objetivo:** Módulo 0 de orientación, mapa de dependencias y test diagnóstico de entrada (10 preguntas).

#### Problema de apertura
¿Cómo sabes si estás listo para iniciar Álgebra Lineal sin bloquearte en sistemas de ecuaciones?

#### Marco teórico y modelo mental
Aquí conoces el alcance del curso, sus prerrequisitos y resuelves el diagnóstico de 10 preguntas antes de iniciar el contenido formal en el Módulo 1.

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

- **Regla aplicada y por qué (teoría):** En álgebra lineal, los sistemas \(Ax = b\), bases y transformaciones se resuelven mediante reducción gaussiana, determinantes o ecuación característica \(\det(A - \lambda I) = 0\) conservando la independencia lineal.
- **Paso 1 · Planteamiento y cálculo:** **Resultado:** Tiene infinitas soluciones porque la segunda ecuación es el doble de la primera (rectas coincidentes).
- **Comprobación:** Sustituye la solución en \(Ax = b\) o verifica \(A v = \lambda v\) e independencia lineal.

</details>

