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

- **Mapa de la pregunta:** Resuelve el caso de *Práctica guiada* sobre **Ajuste de curvas e interpolación por mínimos cuadrados** justificando cada paso.
- **Regla aplicada y por qué:** Esquema iterativo/discreto (Newton, Simpson, Euler/RK4) con tolerancia de error.
- **Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Diferencia entre el valor medido real y el valor predicho por el modelo.
- **Comprobación:** Compara con un paso h menor o evalúa el residuo |f(x)| < tol.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno extrapola un polinomio de grado alto fuera del rango medido.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Identifica la falla lógica o técnica y corrígela: Un alumno extrapola un polinomio de grado alto fuera del rango medido.
- **Regla aplicada y por qué:** Esquema iterativo/discreto (Newton, Simpson, Euler/RK4) con tolerancia de error.
- **Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Ajuste de curvas e interpolación por mínimos cuadrados** y aplica la regla correcta.
- **Comprobación:** Compara con un paso h menor o evalúa el residuo |f(x)| < tol.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Ajuste de curvas e interpolación por mínimos cuadrados** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Ajuste de curvas e interpolación por mínimos cuadrados** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
