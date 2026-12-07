# Módulo 3: Integración numérica: Trapecios y Regla de Simpson

**Objetivo:** Aproximación de integrales definidas con \(O(h^2)\) (Trapecios) y \(O(h^4)\) (Simpson 1/3).

#### Problema de apertura
Aproxima \(\int_0^2 x^2\,dx\) con 2 subintervalos (\(h=1\)) usando Trapecios.

#### Marco teórico y modelo mental
Cuando solo tienes muestras discretas de un sensor o una integral sin primitiva elemental, el método de Trapecios une puntos con rectas y Simpson usa parábolas.

**Ficha conceptual (las 5 preguntas clave para Integración numérica: Trapecios y Regla de Simpson):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de algoritmos iterativos y discretos de aproximación matemática centrada en **Integración numérica: Trapecios y Regla de Simpson**. |
| **Para qué sirve** | Para resolver ecuaciones, integrales y EDOs sin solución analítica cerrada dentro del flujo de Integración numérica: Trapecios y Regla de Simpson. |
| **De dónde sale** | Surge del desarrollo de Taylor y discretización en diferencias finitas. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Integración numérica: Trapecios y Regla de Simpson** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: evalúa residuo |f(x)| y convergencia al refinar el paso h. |


### Tema 1: Integración numérica: Trapecios y Regla de Simpson · Aplicación · 2 h

Cuando solo tienes muestras discretas de un sensor o una integral sin primitiva elemental, el método de Trapecios une puntos con rectas y Simpson usa parábolas.

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Evalúa \(f(0)=0, f(1)=1, f(2)=4\). **Paso 2:** \(I \approx \frac{1}{2}[0 + 2(1) + 4] = \mathbf{3}\) (valor exacto: \(8/3 \approx 2.67\)).

#### Práctica guiada (predice antes de desplegar)
¿Qué ventaja tiene Simpson frente a Trapecios con el mismo paso \(h\)?

<details>
<summary>Comprobar predicción</summary>

Error de orden \(O(h^4)\) en vez de \(O(h^2)\): es exacto para polinomios hasta grado 3.

</details>

#### Detecta el error
Un alumno aplica Simpson 1/3 con un número impar de subintervalos.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Integración numérica: Trapecios y Regla de Simpson** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Integración numérica: Trapecios y Regla de Simpson** justificando cada paso. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La conversión electromecánica enlaza el circuito eléctrico del estator/rotor con el flujo magnético (Ley de Faraday) y el par mecánico. En máquinas de inducción, el deslizamiento \(s = (n_s - n)/n_s\) gobierna la frecuencia rotórica y el par desarrollado.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Error de orden \(O(h^4)\) en vez de \(O(h^2)\): es exacto para polinomios hasta grado 3.
- **Comprobación:** Comprueba que el deslizamiento esté en \(s \in (0, 1)\) como motor, la relación de transformación y eficiencia \(\eta \le 100\%\).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un alumno aplica Simpson 1/3 con un número impar de subintervalos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un alumno aplica Simpson 1/3 con un número impar de subintervalos. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La conversión electromecánica enlaza el circuito eléctrico del estator/rotor con el flujo magnético (Ley de Faraday) y el par mecánico. En máquinas de inducción, el deslizamiento \(s = (n_s - n)/n_s\) gobierna la frecuencia rotórica y el par desarrollado.
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Integración numérica: Trapecios y Regla de Simpson** y aplica la regla correcta.
- **Comprobación:** Comprueba que el deslizamiento esté en \(s \in (0, 1)\) como motor, la relación de transformación y eficiencia \(\eta \le 100\%\).

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Integración numérica: Trapecios y Regla de Simpson** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Integración numérica: Trapecios y Regla de Simpson** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
