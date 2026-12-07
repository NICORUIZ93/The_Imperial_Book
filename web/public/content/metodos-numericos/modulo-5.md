# Módulo 5: Ajuste de curvas e interpolación por mínimos cuadrados

**Objetivo:** Regresión lineal para calibración de sensores e interpolación polinómica sin sobreajuste.

#### Problema de apertura
Tienes lecturas de un sensor térmico con ruido. ¿Usas un polinomio de grado 10 que pase por todos los puntos o mínimos cuadrados?

#### Marco teórico y modelo mental
Ajustar una recta por mínimos cuadrados minimiza la suma de errores cuadráticos respecto a datos experimentales ruidosos, a diferencia de la interpolación exacta que oscila con ruido (fenómeno de Runge).

**Ficha conceptual (las 5 preguntas clave para Ajuste de curvas e interpolación por mínimos cuadrados):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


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
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Diferencia entre el valor medido real y el valor predicho por el modelo.
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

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
