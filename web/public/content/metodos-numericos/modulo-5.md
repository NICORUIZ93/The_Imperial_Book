# Módulo 5: Ajuste de curvas e interpolación por mínimos cuadrados

**Objetivo:** Regresión lineal para calibración de sensores e interpolación polinómica sin sobreajuste.

#### Problema de apertura
Tienes lecturas de un sensor térmico con ruido. ¿Usas un polinomio de grado 10 que pase por todos los puntos o mínimos cuadrados?

#### Marco teórico y modelo mental
Ajustar una recta por mínimos cuadrados minimiza la suma de errores cuadráticos respecto a datos experimentales ruidosos, a diferencia de la interpolación exacta que oscila con ruido (fenómeno de Runge).

**Ficha conceptual (las 5 preguntas clave para Ajuste de curvas e interpolación por mínimos cuadrados):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de algoritmos iterativos y discretos de aproximación matemática centrada en **Ajuste de curvas e interpolación por mínimos cuadrados**. |
| **Para qué sirve** | Para resolver ecuaciones, integrales y EDOs sin solución analítica cerrada dentro del flujo de Ajuste de curvas e interpolación por mínimos cuadrados. |
| **De dónde sale** | Surge del desarrollo de Taylor y discretización en diferencias finitas. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Ajuste de curvas e interpolación por mínimos cuadrados** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: evalúa residuo |f(x)| y convergencia al refinar el paso h. |


### Tema 1: Ajuste de curvas e interpolación por mínimos cuadrados · Integración · 1,5 h

Ajustar una recta por mínimos cuadrados minimiza la suma de errores cuadráticos respecto a datos experimentales ruidosos, a diferencia de la interpolación exacta que oscila con ruido (fenómeno de Runge).

#### Procedimiento y ejemplo resuelto paso a paso

**Mínimos cuadrados**, porque filtra el ruido experimental en lugar de memorizar cada oscilación.

#### Práctica guiada (predice antes de desplegar)
¿Cómo se calcula el residuo en regresión lineal?

<details>
<summary>Comprobar predicción</summary>

Diferencia entre el valor medido real y el valor predicho por el modelo.

</details>

#### Detecta el error
Un alumno extrapola un polinomio de grado alto fuera del rango medido.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Ajuste de curvas e interpolación por mínimos cuadrados** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Ajuste de curvas e interpolación por mínimos cuadrados** justificando cada paso. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Los métodos numéricos aproximan soluciones continuas mediante discretización finita o iteraciones sucesivas. La precisión mejora al reducir el paso \(h\) o aumentar el orden del método (por ejemplo \(O(h^4)\) en RK4 frente a \(O(h)\) en Euler).
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Diferencia entre el valor medido real y el valor predicho por el modelo.
- **Comprobación:** Evalúa el residuo \(|f(x_k)|\) o compara el resultado con una iteración adicional / paso más fino.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno extrapola un polinomio de grado alto fuera del rango medido.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un alumno extrapola un polinomio de grado alto fuera del rango medido. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En álgebra lineal, las transformaciones y sistemas \(Ax = b\) se resuelven mediante eliminación gaussiana manteniendo invariante el conjunto solución. Los autovalores cumplen \(\det(A - \lambda I) = 0\) y determinan las direcciones invariantes del operador.
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Ajuste de curvas e interpolación por mínimos cuadrados** y aplica la regla correcta.
- **Comprobación:** Sustituye el vector hallado en \(Ax = b\) o verifica directamente \(A v = \lambda v\).

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Ajuste de curvas e interpolación por mínimos cuadrados** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Ajuste de curvas e interpolación por mínimos cuadrados** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
