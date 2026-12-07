# Módulo 2: Sistemas lineales numéricos y condicionamiento

**Objetivo:** Pivoteo parcial en eliminación gaussiana, métodos iterativos (Gauss-Seidel) y número de condición.

#### Problema de apertura
¿Por qué se intercambia la fila con el mayor pivote absoluto antes de eliminar?

#### Marco teórico y modelo mental
Matrices mal condicionadas amplifican pequeños errores de medición en la entrada por un factor proporcional al número de condición \(\kappa(A)\).

**Ficha conceptual (las 5 preguntas clave para Sistemas lineales numéricos y condicionamiento):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de algoritmos iterativos y discretos de aproximación matemática centrada en **Sistemas lineales numéricos y condicionamiento**. |
| **Para qué sirve** | Para resolver ecuaciones, integrales y EDOs sin solución analítica cerrada dentro del flujo de Sistemas lineales numéricos y condicionamiento. |
| **De dónde sale** | Surge del desarrollo de Taylor y discretización en diferencias finitas. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Sistemas lineales numéricos y condicionamiento** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: evalúa residuo |f(x)| y convergencia al refinar el paso h. |


### Tema 1: Sistemas lineales numéricos y condicionamiento · Aplicación · 2 h

Matrices mal condicionadas amplifican pequeños errores de medición en la entrada por un factor proporcional al número de condición \(\kappa(A)\).

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Evita dividir entre números cercanos a cero. **Paso 2:** Reduce drásticamente el error de redondeo acumulado.

#### Práctica guiada (predice antes de desplegar)
Si una matriz tiene \(\kappa(A) = 10^8\), ¿cuántos dígitos de precisión puedes perder?

<details>
<summary>Comprobar predicción</summary>

Aproximadamente 8 dígitos decimales.

</details>

#### Detecta el error
Un script divide por un pivote \(10^{-15}\) destruyendo toda la solución.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Sistemas lineales numéricos y condicionamiento** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Sistemas lineales numéricos y condicionamiento** justificando cada paso. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La manipulación algebraica y trigonométrica exige respetar la prioridad de operaciones, las leyes de exponentes/logaritmos y las identidades en el círculo unitario (\(\operatorname{sen}^2\theta + \cos^2\theta = 1\)), cuidando el cuadrante al pasar a forma polar.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Aproximadamente 8 dígitos decimales.
- **Comprobación:** Sustituye el valor obtenido en la expresión o ecuación original para confirmar la igualdad numérica.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un script divide por un pivote \(10^{-15}\) destruyendo toda la solución.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un script divide por un pivote \(10^{-15}\) destruyendo toda la solución. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En electrónica de potencia los interruptores operan en conmutación (corte/saturación) para minimizar pérdidas. En régimen periódico estable, el voltaje promedio en el inductor durante un ciclo \(T_s\) es cero (balance volt-segundo) y la corriente promedio en el capacitor es cero (balance de carga).
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Sistemas lineales numéricos y condicionamiento** y aplica la regla correcta.
- **Comprobación:** Verifica que el ciclo útil esté en \(D \in (0, 1)\), las pérdidas térmicas sean seguras y el rizado cumpla la cota.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Sistemas lineales numéricos y condicionamiento** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Sistemas lineales numéricos y condicionamiento** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
