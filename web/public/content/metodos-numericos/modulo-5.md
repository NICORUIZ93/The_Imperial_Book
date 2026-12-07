# Módulo 5: Ajuste de curvas e interpolación por mínimos cuadrados

**Objetivo:** Regresión lineal para calibración de sensores e interpolación polinómica sin sobreajuste.

#### Problema de apertura
Tienes lecturas de un sensor térmico con ruido. ¿Usas un polinomio de grado 10 que pase por todos los puntos o mínimos cuadrados?

#### Marco teórico y modelo mental
Ajustar una recta por mínimos cuadrados minimiza la suma de errores cuadráticos respecto a datos experimentales ruidosos, a diferencia de la interpolación exacta que oscila con ruido (fenómeno de Runge).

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

- **Regla aplicada y por qué (teoría):** Los métodos numéricos aproximan soluciones continuas mediante discretización finita o iteraciones sucesivas. La precisión mejora al reducir el paso \(h\) o aumentar el orden del método (por ejemplo \(O(h^4)\) en RK4 frente a \(O(h)\) en Euler).
- **Paso 1 · Planteamiento y cálculo:** **Resultado:** Diferencia entre el valor medido real y el valor predicho por el modelo.
- **Comprobación:** Evalúa el residuo \(|f(x_k)|\) o compara el resultado con una iteración adicional / paso más fino.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno extrapola un polinomio de grado alto fuera del rango medido.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En álgebra lineal, las transformaciones y sistemas \(Ax = b\) se resuelven mediante eliminación gaussiana manteniendo invariante el conjunto solución. Los autovalores cumplen \(\det(A - \lambda I) = 0\) y determinan las direcciones invariantes del operador.
- **Comprobación:** Sustituye el vector hallado en \(Ax = b\) o verifica directamente \(A v = \lambda v\).

</details>

