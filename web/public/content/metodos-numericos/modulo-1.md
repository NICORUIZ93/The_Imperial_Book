# Módulo 1: Búsqueda de raíces: Bisección y Newton-Raphson

**Objetivo:** Convergencia lineal garantizada (bisección) vs convergencia cuadrática usando derivadas (Newton-Raphson).

#### Problema de apertura
Aplica una iteración de Newton-Raphson a \(f(x) = x^2 - 5\) partiendo de \(x_0 = 2\).

#### Marco teórico y modelo mental
La bisección encierra una raíz donde hay cambio de signo y parte el intervalo a la mitad (lento pero infalible). Newton-Raphson sigue la recta tangente \(x_{n+1} = x_n - f(x_n)/f'(x_n)\) (ultrarrápido si empieza cerca).

**Ficha conceptual (las 5 preguntas clave para Búsqueda de raíces: Bisección y Newton-Raphson):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


### Tema 1: Búsqueda de raíces: Bisección y Newton-Raphson · Fundamentos · 2 h

La bisección encierra una raíz donde hay cambio de signo y parte el intervalo a la mitad (lento pero infalible). Newton-Raphson sigue la recta tangente \(x_{n+1} = x_n - f(x_n)/f'(x_n)\) (ultrarrápido si empieza cerca).

![Diagrama conceptual de metodos-numericos](/content/figures/fundamentos/gap-numericos.svg)

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** \(f'(x) = 2x\). **Paso 2:** \(x_1 = 2 - \frac{2^2 - 5}{2(2)} = 2 - (-0.25) = \mathbf{2.25}\) (el valor real es \(\sqrt{5} \approx 2.236\)).

#### Práctica guiada (predice antes de desplegar)
¿Cuándo falla Newton-Raphson?

<details>
<summary>Comprobar predicción</summary>

Cuando \(f'(x_n) = 0\) (tangente horizontal) o el punto inicial cae en un ciclo divergente.

</details>

#### Detecta el error
Un alumno ejecuta bisección en \([a, b]\) donde \(f(a)\cdot f(b) > 0\).

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Búsqueda de raíces: Bisección y Newton-Raphson** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Resuelve el caso de *Práctica guiada* sobre **Búsqueda de raíces: Bisección y Newton-Raphson** justificando cada paso.
- **Regla aplicada y por qué:** Esquema iterativo/discreto (Newton, Simpson, Euler/RK4) con tolerancia de error.
- **Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Cuando \(f'(x_n) = 0\) (tangente horizontal) o el punto inicial cae en un ciclo divergente.
- **Comprobación:** Compara con un paso h menor o evalúa el residuo |f(x)| < tol.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno ejecuta bisección en \([a, b]\) donde \(f(a)\cdot f(b) > 0\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Identifica la falla lógica o técnica y corrígela: Un alumno ejecuta bisección en \([a, b]\) donde \(f(a)\cdot f(b) > 0\).
- **Regla aplicada y por qué:** Esquema iterativo/discreto (Newton, Simpson, Euler/RK4) con tolerancia de error.
- **Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Búsqueda de raíces: Bisección y Newton-Raphson** y aplica la regla correcta.
- **Comprobación:** Compara con un paso h menor o evalúa el residuo |f(x)| < tol.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Búsqueda de raíces: Bisección y Newton-Raphson** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Búsqueda de raíces: Bisección y Newton-Raphson** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
