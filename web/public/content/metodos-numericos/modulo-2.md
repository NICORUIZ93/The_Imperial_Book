# Módulo 2: Sistemas lineales numéricos y condicionamiento

**Objetivo:** Pivoteo parcial en eliminación gaussiana, métodos iterativos (Gauss-Seidel) y número de condición.

#### Problema de apertura
¿Por qué se intercambia la fila con el mayor pivote absoluto antes de eliminar?

#### Marco teórico y modelo mental
Matrices mal condicionadas amplifican pequeños errores de medición en la entrada por un factor proporcional al número de condición \(\kappa(A)\).

**Ficha conceptual (las 5 preguntas clave para Sistemas lineales numéricos y condicionamiento):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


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

- **Mapa de la pregunta:** Resuelve el caso de *Práctica guiada* sobre **Sistemas lineales numéricos y condicionamiento** justificando cada paso.
- **Regla aplicada y por qué:** Esquema iterativo/discreto (Newton, Simpson, Euler/RK4) con tolerancia de error.
- **Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Aproximadamente 8 dígitos decimales.
- **Comprobación:** Compara con un paso h menor o evalúa el residuo |f(x)| < tol.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un script divide por un pivote \(10^{-15}\) destruyendo toda la solución.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Identifica la falla lógica o técnica y corrígela: Un script divide por un pivote \(10^{-15}\) destruyendo toda la solución.
- **Regla aplicada y por qué:** Esquema iterativo/discreto (Newton, Simpson, Euler/RK4) con tolerancia de error.
- **Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Sistemas lineales numéricos y condicionamiento** y aplica la regla correcta.
- **Comprobación:** Compara con un paso h menor o evalúa el residuo |f(x)| < tol.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Sistemas lineales numéricos y condicionamiento** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Sistemas lineales numéricos y condicionamiento** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
