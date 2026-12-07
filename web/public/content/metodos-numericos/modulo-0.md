# Módulo 0: Orientación, Punto Flotante y Diagnóstico

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `calculo`, `algebra-lineal` y `python`.
> - **Resultado verificable:** Implementar algoritmos numéricos para hallar raíces, integrar áreas y simular EDOs sin solución analítica.
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre demostraciones de análisis funcional puro; aplica directamente a simulación en ingeniería.

**Objetivo:** Módulo 0 de orientación, aritmética IEEE-754 y test diagnóstico de 10 preguntas.

### Instalación del entorno desde cero (Windows, macOS y Linux)
- **Windows / macOS / Linux:** Python 3 con `numpy` y `matplotlib`.

#### Problema de apertura
¿Por qué `0.1 + 0.2 == 0.3` da `False` en punto flotante binario?

#### Marco teórico y modelo mental
En ingeniería real casi ninguna ecuación no lineal o EDO tiene solución cerrada en papel: la computadora aproxima el resultado controlando el error de truncamiento y redondeo.

**Ficha conceptual (las 5 preguntas clave para Orientación, Punto Flotante y Diagnóstico):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de algoritmos iterativos y discretos de aproximación matemática centrada en **Orientación, Punto Flotante y Diagnóstico**. |
| **Para qué sirve** | Para resolver ecuaciones, integrales y EDOs sin solución analítica cerrada dentro del flujo de Orientación, Punto Flotante y Diagnóstico. |
| **De dónde sale** | Surge del desarrollo de Taylor y discretización en diferencias finitas. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Orientación, Punto Flotante y Diagnóstico** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: evalúa residuo |f(x)| y convergencia al refinar el paso h. |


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

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Orientación, Punto Flotante y Diagnóstico** justificando cada paso. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La manipulación algebraica y trigonométrica exige respetar la prioridad de operaciones, las leyes de exponentes/logaritmos y las identidades en el círculo unitario (\(\operatorname{sen}^2\theta + \cos^2\theta = 1\)), cuidando el cuadrante al pasar a forma polar.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Comprobando `abs(a - b) < 1e-9` (tolerancia), nunca con `==`.
- **Comprobación:** Sustituye el valor obtenido en la expresión o ecuación original para confirmar la igualdad numérica.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un estudiante usa `==` para verificar convergencia de un algoritmo iterativo.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un estudiante usa `==` para verificar convergencia de un algoritmo iterativo. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La conversión electromecánica enlaza el circuito eléctrico del estator/rotor con el flujo magnético (Ley de Faraday) y el par mecánico. En máquinas de inducción, el deslizamiento \(s = (n_s - n)/n_s\) gobierna la frecuencia rotórica y el par desarrollado.
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Orientación, Punto Flotante y Diagnóstico** y aplica la regla correcta.
- **Comprobación:** Comprueba que el deslizamiento esté en \(s \in (0, 1)\) como motor, la relación de transformación y eficiencia \(\eta \le 100\%\).

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Orientación, Punto Flotante y Diagnóstico** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Orientación, Punto Flotante y Diagnóstico** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
